import { db, pool } from '../server/db';
import { users, calendarEntries, sessions } from '../shared/schema';
import { eq } from 'drizzle-orm';

/**
 * Clear all test data from the database
 * Use this in beforeEach/afterEach to ensure clean state
 */
export async function clearDatabase() {
  await db.delete(calendarEntries);
  await db.delete(users);
  await db.delete(sessions);
}

/**
 * Create a test user in the database
 */
export async function createTestUser(userData: {
  username: string;
  passwordHash: string;
  firstName?: string;
  lastName?: string;
}) {
  const [user] = await db
    .insert(users)
    .values({
      username: userData.username,
      passwordHash: userData.passwordHash,
      firstName: userData.firstName || 'Test',
      lastName: userData.lastName || 'User',
    })
    .returning();
  return user;
}

/**
 * Create a test calendar entry
 */
export async function createTestEntry(entryData: {
  userId: string;
  title: string;
  date: string;
  body?: string;
}) {
  const [entry] = await db
    .insert(calendarEntries)
    .values({
      userId: entryData.userId,
      title: entryData.title,
      date: entryData.date,
      body: entryData.body || '',
    })
    .returning();
  return entry;
}

/**
 * Find a user by username
 */
export async function findUserByUsername(username: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.username, username));
  return user;
}

/**
 * Close database connection
 * Use this in afterAll to clean up
 */
export async function closeDatabaseConnection() {
  await pool.end();
}
