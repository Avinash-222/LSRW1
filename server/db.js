import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pkg from 'pg';
import dotenv from 'dotenv';

const { Pool } = pkg;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Load Neon env vars from root (.env.local / .env) first, then server/.env if readable
for (const envPath of [
  path.join(rootDir, '.env.local'),
  path.join(rootDir, '.env'),
  path.join(__dirname, '.env'),
]) {
  try {
    if (fs.existsSync(envPath)) {
      dotenv.config({ path: envPath });
    }
  } catch {
    // Ignore unreadable cloud placeholder files (e.g., OneDrive offline .env)
  }
}

const pooledUrl = process.env.DATABASE_URL;
const directUrl = process.env.DATABASE_URL_UNPOOLED || pooledUrl;

if (!pooledUrl) {
  console.warn('⚠️ DATABASE_URL is not set. Run `neon deploy` or set DATABASE_URL in .env.');
}

// Pooled connection (-pooler) for application query traffic
const pool = new Pool({
  connectionString: pooledUrl,
});

// Direct (unpooled) connection for schema DDL / migrations
export const directPool = new Pool({
  connectionString: directUrl,
});

export default pool;
