import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    hookTimeout: 120_000,
    env: {
      NODE_ENV: 'test',
      MONGODB_URI: 'mongodb://127.0.0.1:27017/unused',
      JWT_SECRET: 'test-secret-that-is-at-least-32-characters-long',
      APP_URL: 'http://localhost:5173',
      UPLOAD_DIR: 'tmp/test-uploads',
    },
  },
});
