import { neon } from '@neondatabase/serverless';
import { hashPassword } from '../api/_lib/auth.js';
import { ensureAdminUsersTable } from '../api/_lib/db.js';

const dbUrl = process.env.DATABASE_URL;
const username = process.argv[2] || process.env.ADMIN_USERNAME;
const newPassword = process.argv[3] || process.env.ADMIN_PASSWORD;

if (!username || !newPassword) {
  console.error(
    'Usage:\n' +
      '  Update DB directly:\n' +
      '    DATABASE_URL="postgresql://..." npm run admin:reset -- <username> <new-password>\n\n' +
      '  Or just print an scrypt hash to paste into Neon SQL Editor:\n' +
      '    node scripts/reset-admin-password.mjs <username> <new-password>'
  );
  process.exit(1);
}

if (newPassword.length < 6) {
  console.error('❌ Password must be at least 6 characters.');
  process.exit(1);
}

const hash = hashPassword(newPassword);

if (!dbUrl) {
  console.log('\nGenerated scrypt password hash (paste this into Neon SQL Editor):');
  console.log('------------------------------------------------------------------');
  console.log(`INSERT INTO admin_users (username, display_name, password_hash, role)`);
  console.log(`VALUES ('${username.replace(/'/g, "''")}', 'Store Owner', '${hash}', 'admin')`);
  console.log(`ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash, updated_at = NOW();`);
  console.log('------------------------------------------------------------------\n');
  process.exit(0);
}

const sql = neon(dbUrl);
await ensureAdminUsersTable(sql);

const rows = await sql`
  INSERT INTO admin_users (username, display_name, password_hash, role)
  VALUES (${username.trim()}, 'Store Owner', ${hash}, 'admin')
  ON CONFLICT (username) DO UPDATE
    SET password_hash = EXCLUDED.password_hash,
        updated_at = NOW()
  RETURNING id, username, display_name, role
`;

console.log(`✅ Admin password updated in Neon DB for "${rows[0].username}" (id=${rows[0].id}).`);
