import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcrypt';
import { createTestApp } from '../tests/test-app';
import {
  clearDatabase,
  createTestUser,
  createTestEntry,
  closeDatabaseConnection,
} from '../tests/test-helpers';

describe('Calendar Entries API', () => {
  let app: any;
  let user1Cookies: string[];
  let user2Cookies: string[];
  let user1Id: string;
  let user2Id: string;

  beforeEach(async () => {
    app = await createTestApp();
    await clearDatabase();

    // Create two test users and get their sessions
    const passwordHash = await bcrypt.hash('password123', 10);

    const user1 = await createTestUser({
      username: 'user1',
      passwordHash,
      firstName: 'User',
      lastName: 'One',
    });
    user1Id = user1.id;

    const user2 = await createTestUser({
      username: 'user2',
      passwordHash,
      firstName: 'User',
      lastName: 'Two',
    });
    user2Id = user2.id;

    // Login both users to get session cookies
    const login1 = await request(app)
      .post('/api/auth/login')
      .send({ username: 'user1', password: 'password123' });
    user1Cookies = login1.headers['set-cookie'];

    const login2 = await request(app)
      .post('/api/auth/login')
      .send({ username: 'user2', password: 'password123' });
    user2Cookies = login2.headers['set-cookie'];
  });

  afterAll(async () => {
    await closeDatabaseConnection();
  });

  describe('GET /api/entries', () => {
    it('should return all entries when authenticated', async () => {
      // Create entries for both users
      await createTestEntry({
        userId: user1Id,
        title: 'User 1 Entry',
        date: '2025-01-15',
        body: 'Test body',
      });

      await createTestEntry({
        userId: user2Id,
        title: 'User 2 Entry',
        date: '2025-01-16',
        body: 'Another body',
      });

      const response = await request(app)
        .get('/api/entries')
        .set('Cookie', user1Cookies)
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body[0]).toHaveProperty('title');
      expect(response.body[0]).toHaveProperty('user');
      expect(response.body[0].user).toHaveProperty('username');
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .get('/api/entries')
        .expect(401);

      expect(response.body.message).toBe('Unauthorized');
    });

    it('should return entries ordered by date descending', async () => {
      await createTestEntry({
        userId: user1Id,
        title: 'Older Entry',
        date: '2025-01-10',
      });

      await createTestEntry({
        userId: user1Id,
        title: 'Newer Entry',
        date: '2025-01-20',
      });

      const response = await request(app)
        .get('/api/entries')
        .set('Cookie', user1Cookies)
        .expect(200);

      expect(response.body[0].title).toBe('Newer Entry');
      expect(response.body[1].title).toBe('Older Entry');
    });

    it('should return empty array when no entries exist', async () => {
      const response = await request(app)
        .get('/api/entries')
        .set('Cookie', user1Cookies)
        .expect(200);

      expect(response.body).toEqual([]);
    });
  });

  describe('GET /api/entries/:id', () => {
    it('should return a single entry by ID', async () => {
      const entry = await createTestEntry({
        userId: user1Id,
        title: 'Test Entry',
        date: '2025-01-15',
        body: 'Test body',
      });

      const response = await request(app)
        .get(`/api/entries/${entry.id}`)
        .set('Cookie', user1Cookies)
        .expect(200);

      expect(response.body.id).toBe(entry.id);
      expect(response.body.title).toBe('Test Entry');
      expect(response.body.body).toBe('Test body');
    });

    it('should return 404 for non-existent entry', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .get(`/api/entries/${fakeId}`)
        .set('Cookie', user1Cookies)
        .expect(404);

      expect(response.body.message).toContain('not found');
    });

    it('should require authentication', async () => {
      const entry = await createTestEntry({
        userId: user1Id,
        title: 'Test Entry',
        date: '2025-01-15',
      });

      await request(app)
        .get(`/api/entries/${entry.id}`)
        .expect(401);
    });
  });

  describe('POST /api/entries', () => {
    it('should create a new entry', async () => {
      const response = await request(app)
        .post('/api/entries')
        .set('Cookie', user1Cookies)
        .send({
          title: 'New Entry',
          date: '2025-01-15',
          body: 'Entry body',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe('New Entry');
      expect(response.body.date).toBe('2025-01-15');
      expect(response.body.body).toBe('Entry body');
      expect(response.body.userId).toBe(user1Id);
    });

    it('should create entry with empty body', async () => {
      const response = await request(app)
        .post('/api/entries')
        .set('Cookie', user1Cookies)
        .send({
          title: 'New Entry',
          date: '2025-01-15',
          body: '',
        })
        .expect(201);

      expect(response.body.body).toBe('');
    });

    it('should require authentication', async () => {
      await request(app)
        .post('/api/entries')
        .send({
          title: 'New Entry',
          date: '2025-01-15',
          body: 'Entry body',
        })
        .expect(401);
    });

    it('should validate required title', async () => {
      const response = await request(app)
        .post('/api/entries')
        .set('Cookie', user1Cookies)
        .send({
          date: '2025-01-15',
          body: 'Entry body',
        })
        .expect(400);

      expect(response.body.message).toContain('title');
    });

    it('should validate required date', async () => {
      const response = await request(app)
        .post('/api/entries')
        .set('Cookie', user1Cookies)
        .send({
          title: 'New Entry',
          body: 'Entry body',
        })
        .expect(400);

      expect(response.body.message).toContain('date');
    });

    it('should validate title max length (200 chars)', async () => {
      const longTitle = 'a'.repeat(201);
      const response = await request(app)
        .post('/api/entries')
        .set('Cookie', user1Cookies)
        .send({
          title: longTitle,
          date: '2025-01-15',
        })
        .expect(400);

      expect(response.body.message).toContain('title');
    });

    it('should validate body max length (5000 chars)', async () => {
      const longBody = 'a'.repeat(5001);
      const response = await request(app)
        .post('/api/entries')
        .set('Cookie', user1Cookies)
        .send({
          title: 'Test',
          date: '2025-01-15',
          body: longBody,
        })
        .expect(400);

      expect(response.body.message).toContain('body');
    });

    it('should validate date format (YYYY-MM-DD)', async () => {
      const response = await request(app)
        .post('/api/entries')
        .set('Cookie', user1Cookies)
        .send({
          title: 'Test',
          date: '01/15/2025', // Wrong format
        })
        .expect(400);

      expect(response.body.message).toBeDefined();
    });
  });

  describe('PATCH /api/entries/:id', () => {
    it('should update own entry', async () => {
      const entry = await createTestEntry({
        userId: user1Id,
        title: 'Original Title',
        date: '2025-01-15',
        body: 'Original body',
      });

      const response = await request(app)
        .patch(`/api/entries/${entry.id}`)
        .set('Cookie', user1Cookies)
        .send({
          title: 'Updated Title',
          date: '2025-01-16',
          body: 'Updated body',
        })
        .expect(200);

      expect(response.body.title).toBe('Updated Title');
      expect(response.body.date).toBe('2025-01-16');
      expect(response.body.body).toBe('Updated body');
    });

    it('should prevent updating another user\'s entry', async () => {
      const entry = await createTestEntry({
        userId: user1Id,
        title: 'User 1 Entry',
        date: '2025-01-15',
      });

      const response = await request(app)
        .patch(`/api/entries/${entry.id}`)
        .set('Cookie', user2Cookies) // User 2 trying to update User 1's entry
        .send({
          title: 'Hacked Title',
          date: '2025-01-16',
        })
        .expect(404);

      expect(response.body.message).toContain('not found');
    });

    it('should return 404 for non-existent entry', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      await request(app)
        .patch(`/api/entries/${fakeId}`)
        .set('Cookie', user1Cookies)
        .send({
          title: 'Updated Title',
          date: '2025-01-16',
        })
        .expect(404);
    });

    it('should require authentication', async () => {
      const entry = await createTestEntry({
        userId: user1Id,
        title: 'Test Entry',
        date: '2025-01-15',
      });

      await request(app)
        .patch(`/api/entries/${entry.id}`)
        .send({
          title: 'Updated Title',
          date: '2025-01-16',
        })
        .expect(401);
    });

    it('should validate update data', async () => {
      const entry = await createTestEntry({
        userId: user1Id,
        title: 'Test Entry',
        date: '2025-01-15',
      });

      const response = await request(app)
        .patch(`/api/entries/${entry.id}`)
        .set('Cookie', user1Cookies)
        .send({
          title: '', // Empty title
          date: '2025-01-16',
        })
        .expect(400);

      expect(response.body.message).toBeDefined();
    });
  });

  describe('DELETE /api/entries/:id', () => {
    it('should delete own entry', async () => {
      const entry = await createTestEntry({
        userId: user1Id,
        title: 'To Be Deleted',
        date: '2025-01-15',
      });

      await request(app)
        .delete(`/api/entries/${entry.id}`)
        .set('Cookie', user1Cookies)
        .expect(200);

      // Verify entry is deleted
      await request(app)
        .get(`/api/entries/${entry.id}`)
        .set('Cookie', user1Cookies)
        .expect(404);
    });

    it('should prevent deleting another user\'s entry', async () => {
      const entry = await createTestEntry({
        userId: user1Id,
        title: 'User 1 Entry',
        date: '2025-01-15',
      });

      const response = await request(app)
        .delete(`/api/entries/${entry.id}`)
        .set('Cookie', user2Cookies) // User 2 trying to delete User 1's entry
        .expect(404);

      expect(response.body.message).toContain('not found');

      // Verify entry still exists
      await request(app)
        .get(`/api/entries/${entry.id}`)
        .set('Cookie', user1Cookies)
        .expect(200);
    });

    it('should return 404 for non-existent entry', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      await request(app)
        .delete(`/api/entries/${fakeId}`)
        .set('Cookie', user1Cookies)
        .expect(404);
    });

    it('should require authentication', async () => {
      const entry = await createTestEntry({
        userId: user1Id,
        title: 'Test Entry',
        date: '2025-01-15',
      });

      await request(app)
        .delete(`/api/entries/${entry.id}`)
        .expect(401);
    });
  });
});
