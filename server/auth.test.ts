import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcrypt';
import { createTestApp } from '../tests/test-app';
import {
  clearDatabase,
  createTestUser,
  findUserByUsername,
  closeDatabaseConnection,
} from '../tests/test-helpers';

describe('Authentication API', () => {
  let app: any;

  beforeEach(async () => {
    app = await createTestApp();
    await clearDatabase();
  });

  afterAll(async () => {
    await closeDatabaseConnection();
  });

  describe('POST /api/auth/signup', () => {
    it('should create a new user successfully', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          username: 'testuser',
          password: 'password123',
          firstName: 'Test',
          lastName: 'User',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.username).toBe('testuser');
      expect(response.body.firstName).toBe('Test');
      expect(response.body.lastName).toBe('User');
      expect(response.body).not.toHaveProperty('passwordHash');

      // Verify user was created in database
      const user = await findUserByUsername('testuser');
      expect(user).toBeDefined();
      expect(user?.username).toBe('testuser');
    });

    it('should create a session automatically on signup', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          username: 'testuser',
          password: 'password123',
          firstName: 'Test',
          lastName: 'User',
        })
        .expect(201);

      // Check for session cookie
      const cookies = response.headers['set-cookie'];
      expect(cookies).toBeDefined();
      expect(cookies[0]).toContain('connect.sid');
    });

    it('should reject duplicate usernames', async () => {
      // Create first user
      await request(app)
        .post('/api/auth/signup')
        .send({
          username: 'testuser',
          password: 'password123',
          firstName: 'Test',
          lastName: 'User',
        })
        .expect(201);

      // Try to create second user with same username
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          username: 'testuser',
          password: 'different123',
          firstName: 'Another',
          lastName: 'User',
        })
        .expect(400);

      expect(response.body.message).toContain('Username already exists');
    });

    it('should validate username length (too short)', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          username: 'ab', // Less than 3 characters
          password: 'password123',
          firstName: 'Test',
          lastName: 'User',
        })
        .expect(400);

      expect(response.body.message).toContain('username');
    });

    it('should validate password length', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          username: 'testuser',
          password: '12345', // Less than 6 characters
          firstName: 'Test',
          lastName: 'User',
        })
        .expect(400);

      expect(response.body.message).toContain('password');
    });

    it('should require firstName and lastName', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          username: 'testuser',
          password: 'password123',
          // Missing firstName and lastName
        })
        .expect(400);

      expect(response.body.message).toBeDefined();
    });

    it('should hash the password', async () => {
      const password = 'password123';
      await request(app)
        .post('/api/auth/signup')
        .send({
          username: 'testuser',
          password,
          firstName: 'Test',
          lastName: 'User',
        })
        .expect(201);

      const user = await findUserByUsername('testuser');
      expect(user).toBeDefined();
      expect(user?.passwordHash).not.toBe(password);

      // Verify it's a valid bcrypt hash
      const isValid = await bcrypt.compare(password, user!.passwordHash);
      expect(isValid).toBe(true);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Create a test user before each login test
      const passwordHash = await bcrypt.hash('password123', 10);
      await createTestUser({
        username: 'testuser',
        passwordHash,
        firstName: 'Test',
        lastName: 'User',
      });
    });

    it('should login successfully with correct credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
          password: 'password123',
        })
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body.username).toBe('testuser');
      expect(response.body.firstName).toBe('Test');
      expect(response.body.lastName).toBe('User');
      expect(response.body).not.toHaveProperty('passwordHash');
    });

    it('should create a session on successful login', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
          password: 'password123',
        })
        .expect(200);

      // Check for session cookie
      const cookies = response.headers['set-cookie'];
      expect(cookies).toBeDefined();
      expect(cookies[0]).toContain('connect.sid');
    });

    it('should show helpful error for non-existent user', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'nonexistent',
          password: 'password123',
        })
        .expect(401);

      expect(response.body.message).toBe(
        'No account found with this username. Please sign up first.'
      );
    });

    it('should show helpful error for wrong password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
          password: 'wrongpassword',
        })
        .expect(401);

      expect(response.body.message).toBe(
        'Incorrect password. Please try again.'
      );
    });

    it('should require username', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          password: 'password123',
        })
        .expect(400);

      expect(response.body.message).toBeDefined();
    });

    it('should require password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
        })
        .expect(400);

      expect(response.body.message).toBeDefined();
    });
  });

  describe('GET /api/auth/user', () => {
    it('should return current user when authenticated', async () => {
      // First, signup to get a session
      const signupResponse = await request(app)
        .post('/api/auth/signup')
        .send({
          username: 'testuser',
          password: 'password123',
          firstName: 'Test',
          lastName: 'User',
        });

      const cookies = signupResponse.headers['set-cookie'];

      // Now check the user endpoint with the session
      const response = await request(app)
        .get('/api/auth/user')
        .set('Cookie', cookies)
        .expect(200);

      expect(response.body.username).toBe('testuser');
      expect(response.body.firstName).toBe('Test');
      expect(response.body).not.toHaveProperty('passwordHash');
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .get('/api/auth/user')
        .expect(401);

      expect(response.body.message).toBe('Unauthorized');
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should destroy session on logout', async () => {
      // First, login to get a session
      const passwordHash = await bcrypt.hash('password123', 10);
      await createTestUser({
        username: 'testuser',
        passwordHash,
        firstName: 'Test',
        lastName: 'User',
      });

      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
          password: 'password123',
        });

      const cookies = loginResponse.headers['set-cookie'];

      // Logout
      await request(app)
        .post('/api/auth/logout')
        .set('Cookie', cookies)
        .expect(200);

      // Try to access protected endpoint with old session
      const response = await request(app)
        .get('/api/auth/user')
        .set('Cookie', cookies)
        .expect(401);

      expect(response.body.message).toBe('Unauthorized');
    });

    it('should clear session cookie', async () => {
      // Login first
      const passwordHash = await bcrypt.hash('password123', 10);
      await createTestUser({
        username: 'testuser',
        passwordHash,
        firstName: 'Test',
        lastName: 'User',
      });

      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
          password: 'password123',
        });

      const cookies = loginResponse.headers['set-cookie'];

      // Logout
      const logoutResponse = await request(app)
        .post('/api/auth/logout')
        .set('Cookie', cookies)
        .expect(200);

      expect(logoutResponse.body.message).toBe('Logged out successfully');
    });
  });
});
