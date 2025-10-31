import '@testing-library/jest-dom';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { config } from 'dotenv';

// Load environment variables from .env file
config();

// Cleanup after each test
afterEach(() => {
  cleanup();
});
