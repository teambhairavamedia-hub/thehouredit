import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = process.cwd();

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

test('all admin layouts and pages enforce requireAdmin()', () => {
  const adminRoutes = [
    'src/app/admin/layout.jsx',
    'src/app/admin/page.jsx',
    'src/app/admin/bookings/page.jsx',
    'src/app/admin/events/page.jsx',
    'src/app/admin/events/[id]/reservations/page.jsx',
    'src/app/admin/messages/page.jsx',
  ];

  for (const file of adminRoutes) {
    const content = readRepoFile(file);
    assert.match(
      content,
      /await\s+requireAdmin\(/,
      `${file} must enforce await requireAdmin(...)`,
    );
  }

  const layout = readRepoFile('src/app/admin/layout.jsx');
  assert.match(layout, /export\s+const\s+dynamic\s*=\s*['"]force-dynamic['"]/);
});

test('all /api/admin route handlers enforce requireAdminApi()', () => {
  const apiRoutes = [
    'src/app/api/admin/bookings/route.js',
    'src/app/api/admin/events/route.js',
    'src/app/api/admin/events/image/route.js',
    'src/app/api/admin/messages/route.js',
  ];

  for (const file of apiRoutes) {
    const content = readRepoFile(file);
    assert.match(
      content,
      /requireAdminApi\(/,
      `${file} must enforce requireAdminApi()`,
    );
  }
});

test('server auth module never bypasses pending sessions (treatPendingAsSignedOut: false)', () => {
  const authSource = readRepoFile('src/lib/auth.js');
  assert.doesNotMatch(
    authSource,
    /treatPendingAsSignedOut\s*:\s*false/,
    'src/lib/auth.js must never pass treatPendingAsSignedOut: false',
  );
  assert.match(
    authSource,
    /access\.status === 'unauthenticated' \|\| access\.status === 'pending'/,
    'requireAdmin must redirect unauthenticated and pending sessions instead of calling notFound()',
  );
});
