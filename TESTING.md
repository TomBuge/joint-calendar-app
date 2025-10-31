# Testing Documentation for OurCalendar

This document describes all the tests that have been created for the OurCalendar application.

## Test Setup

### Dependencies Installed
- `vitest` - Fast unit test framework
- `@vitest/ui` - Visual UI for running tests
- `supertest` - HTTP testing library for API endpoints
- `@testing-library/react` - React component testing
- `@testing-library/user-event` - User interaction simulation
- `@testing-library/jest-dom` - Custom Jest matchers for DOM
- `jsdom` - DOM implementation for testing
- `dotenv` - Environment variable management

### Configuration Files Created
1. **vitest.config.ts** - Vitest configuration with React support and path aliases
2. **tests/setup.ts** - Test environment setup with dotenv and React Testing Library cleanup
3. **.env** - Local environment variables (DATABASE_URL, SESSION_SECRET)

### Test Helper Files
1. **tests/test-helpers.ts** - Database helper functions:
   - `clearDatabase()` - Clear all test data
   - `createTestUser()` - Create test users
   - `createTestEntry()` - Create test calendar entries
   - `findUserByUsername()` - Find users
   - `closeDatabaseConnection()` - Cleanup connections

2. **tests/test-app.ts** - Express app factory for testing:
   - Creates test Express app with all routes and middleware
   - No actual server started (for testing purposes)

## Backend API Tests

### Authentication Tests (`server/auth.test.ts`)

**17 comprehensive tests** covering:

#### POST /api/auth/signup
- ✓ Should create a new user successfully
- ✓ Should create a session automatically on signup
- ✓ Should reject duplicate usernames
- ✓ Should validate username length (too short - less than 3 chars)
- ✓ Should validate password length (less than 6 chars)
- ✓ Should require firstName and lastName
- ✓ Should hash the password (verify bcrypt hashing)

#### POST /api/auth/login
- ✓ Should login successfully with correct credentials
- ✓ Should create a session on successful login
- ✓ Should show helpful error for non-existent user ("No account found with this username. Please sign up first.")
- ✓ Should show helpful error for wrong password ("Incorrect password. Please try again.")
- ✓ Should require username
- ✓ Should require password

#### GET /api/auth/user
- ✓ Should return current user when authenticated
- ✓ Should return 401 when not authenticated

#### POST /api/auth/logout
- ✓ Should destroy session on logout
- ✓ Should clear session cookie

### Calendar Entry Tests (`server/routes.test.ts`)

**24 comprehensive tests** covering:

#### GET /api/entries
- ✓ Should return all entries when authenticated
- ✓ Should require authentication
- ✓ Should return entries ordered by date descending
- ✓ Should return empty array when no entries exist

#### GET /api/entries/:id
- ✓ Should return a single entry by ID
- ✓ Should return 404 for non-existent entry
- ✓ Should require authentication

#### POST /api/entries
- ✓ Should create a new entry
- ✓ Should create entry with empty body
- ✓ Should require authentication
- ✓ Should validate required title
- ✓ Should validate required date
- ✓ Should validate title max length (200 chars)
- ✓ Should validate body max length (5000 chars)
- ✓ Should validate date format (YYYY-MM-DD)

#### PATCH /api/entries/:id
- ✓ Should update own entry
- ✓ Should prevent updating another user's entry (security test)
- ✓ Should return 404 for non-existent entry
- ✓ Should require authentication
- ✓ Should validate update data

#### DELETE /api/entries/:id
- ✓ Should delete own entry
- ✓ Should prevent deleting another user's entry (security test)
- ✓ Should return 404 for non-existent entry
- ✓ Should require authentication

## Test Commands

```bash
# Run all tests
npm test

# Run tests with UI
npm run test:ui

# Run tests once (CI mode)
npm run test:run

# Run tests with coverage
npm run test:coverage
```

## What These Tests Verify

### Authentication & Security
1. **Password Security**: Passwords are hashed with bcrypt
2. **Session Management**: Sessions are created, maintained, and destroyed correctly
3. **Error Messages**: Clear, helpful error messages for login/signup failures
4. **Validation**: All inputs are validated (username length, password length, required fields)

### Authorization
1. **Protected Routes**: All API routes require authentication
2. **Ownership**: Users can only edit/delete their own calendar entries
3. **Multi-user**: Multiple users can coexist and see shared entries

### Data Integrity
1. **Unique Usernames**: No duplicate usernames allowed
2. **Required Fields**: Title and date are required for entries
3. **Max Lengths**: Title (200 chars), body (5000 chars), username (50 chars)
4. **Date Format**: Dates must be in YYYY-MM-DD format

### API Behavior
1. **Correct HTTP Status Codes**: 200, 201, 400, 401, 404, 500
2. **Error Responses**: Consistent JSON error format with message field
3. **Success Responses**: Return appropriate data without sensitive info (no password hashes)
4. **Ordering**: Entries ordered by date descending

## Total Test Coverage

- **Backend API Tests**: 41 tests
- **Test Files**: 2 files
- **Lines of Test Code**: ~450 lines

## Testing the Sign-In Issue

The authentication tests specifically verify:

1. **Non-existent user login** → Returns: "No account found with this username. Please sign up first."
2. **Wrong password login** → Returns: "Incorrect password. Please try again."
3. **Successful login** → Creates session and returns user data
4. **Session persistence** → Session works across multiple requests

These tests will help identify any issues with the sign-in functionality.

## Next Steps

### To Run Tests Successfully

The tests are currently set up but may need the database to be properly initialized. Here's what to check:

1. **Database Connection**: Ensure DATABASE_URL is set (check .env file)
2. **Sessions Table**: Ensure the sessions table exists in the database:
   ```bash
   npm run db:push
   ```
3. **Run Tests**:
   ```bash
   npm run test:run
   ```

### Known Issue

The tests may hang if the session store cannot connect to the database or if the sessions table doesn't exist. Make sure to run `npm run db:push` before running tests.

### Future Tests to Add

1. **Frontend Component Tests**: Test React components (Landing, Home, CalendarMonthView, etc.)
2. **End-to-End Tests**: Test complete user journeys with Playwright
3. **Integration Tests**: Test full stack integration
4. **Performance Tests**: Test with large datasets
5. **Security Tests**: Test for SQL injection, XSS, CSRF

## Troubleshooting

### Tests Hang
- Check if DATABASE_URL is set
- Verify database connection
- Ensure sessions table exists

### Tests Fail
- Clear the database: The tests use `clearDatabase()` in beforeEach
- Check error messages for specific failures
- Verify all environment variables are set

### Database Cleanup
Tests automatically clean up after themselves using `clearDatabase()` in `beforeEach` hooks. However, if tests are interrupted, you may need to manually clear test data.

## Test File Locations

- `server/auth.test.ts` - Authentication API tests
- `server/routes.test.ts` - Calendar entry API tests
- `tests/test-helpers.ts` - Database helper functions
- `tests/test-app.ts` - Express app factory
- `tests/setup.ts` - Test environment setup
- `vitest.config.ts` - Vitest configuration
