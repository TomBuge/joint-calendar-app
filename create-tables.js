import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

async function createTables() {
  try {
    console.log('Creating tables...');

    // Create sessions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        sid varchar NOT NULL PRIMARY KEY,
        sess jsonb NOT NULL,
        expire timestamp NOT NULL
      );
    `);
    console.log('✓ Sessions table created');

    await pool.query(`
      CREATE INDEX IF NOT EXISTS IDX_session_expire ON sessions (expire);
    `);
    console.log('✓ Sessions index created');

    // Create users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        username varchar(50) NOT NULL UNIQUE,
        password_hash text NOT NULL,
        first_name varchar(100),
        last_name varchar(100),
        created_at timestamp DEFAULT NOW(),
        updated_at timestamp DEFAULT NOW()
      );
    `);
    console.log('✓ Users table created');

    // Create calendar_entries table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS calendar_entries (
        id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id varchar NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title varchar(200) NOT NULL,
        body text,
        date date NOT NULL,
        created_at timestamp DEFAULT NOW(),
        updated_at timestamp DEFAULT NOW()
      );
    `);
    console.log('✓ Calendar entries table created');

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_calendar_entries_user_id ON calendar_entries (user_id);
    `);
    console.log('✓ Calendar entries user_id index created');

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_calendar_entries_date ON calendar_entries (date);
    `);
    console.log('✓ Calendar entries date index created');

    console.log('\n✅ All tables created successfully!');
  } catch (error) {
    console.error('Error creating tables:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

createTables();
