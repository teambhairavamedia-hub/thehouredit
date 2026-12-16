import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = process.cwd();

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function collectFiles(relDir, filenameMatch) {
  const results = [];
  const start = path.join(ROOT, relDir);
  if (!fs.existsSync(start)) return results;

  const stack = [start];
  while (stack.length > 0) {
    const current = stack.pop();
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(fullPath);
      } else if (filenameMatch.test(entry.name)) {
        results.push(path.relative(ROOT, fullPath).replace(/\\/g, '/'));
      }
    }
  }
  return results.sort();
}

test('all admin layouts and pages enforce requireAdmin()', () => {
  const discovered = collectFiles('src/app/admin', /^(page|layout)\.(js|jsx|ts|tsx)$/);
  assert.ok(discovered.length >= 6, `Expected at least 6 admin page/layout files, found ${discovered.length}`);

  for (const file of discovered) {
    const content = readRepoFile(file);
    assert.match(
      content,
      /await\s+requireAdmin\(/,
      `${file} must enforce await requireAdmin(...)`,
    );
    assert.match(
      content,
      /export\s+const\s+dynamic\s*=\s*['"]force-dynamic['"]/,
      `${file} must set export const dynamic = 'force-dynamic'`,
    );
  }
});

test('all /api/admin route handlers enforce requireAdminApi()', () => {
  const discovered = collectFiles('src/app/api/admin', /^route\.(js|ts)$/);
  assert.ok(discovered.length >= 4, `Expected at least 4 /api/admin handlers, found ${discovered.length}`);

  for (const file of discovered) {
    const content = readRepoFile(file);
    assert.match(
      content,
      /requireAdminApi\(/,
      `${file} must enforce requireAdminApi()`,
    );
  }
});

test('admin PUT handlers validate UUIDs before querying Supabase', () => {
  for (const file of [
    'src/app/api/admin/bookings/route.js',
    'src/app/api/admin/messages/route.js',
    'src/app/api/admin/events/route.js',
  ]) {
    const content = readRepoFile(file);
    assert.match(content, /isUuid\(/, `${file} must validate UUIDs with isUuid()`);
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

test('OAuth callback preserves deep-linked redirects and after-sign-in uses resolveAdminAccess', () => {
  const ssoSource = readRepoFile('src/app/sso-callback/page.jsx');
  assert.match(ssoSource, /signInFallbackRedirectUrl=/);
  assert.match(ssoSource, /signUpFallbackRedirectUrl=/);
  assert.doesNotMatch(
    ssoSource,
    /ForceRedirectUrl=/,
    'sso-callback must not force-override explicit redirect_url destinations',
  );

  const afterSignInSource = readRepoFile('src/app/auth/after-sign-in/route.js');
  assert.match(afterSignInSource, /resolveAdminAccess\(/);
  assert.match(afterSignInSource, /resolveAfterSignInRedirect\(/);
  assert.match(afterSignInSource, /resolveRequestOrigin\(/);
});

test('all AdminNav links point to valid existing App Router pages', () => {
  const navSource = readRepoFile('src/components/AdminNav.jsx');
  const hrefs = [...navSource.matchAll(/href:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.ok(hrefs.length >= 4, 'Expected at least 4 links in AdminNav');

  for (const href of hrefs) {
    assert.ok(href.startsWith('/admin'), `Unexpected AdminNav link: ${href}`);
    const rel = href.replace(/^\//, '');
    const pagePath = path.join(ROOT, 'src/app', rel, 'page.jsx');
    assert.ok(fs.existsSync(pagePath), `AdminNav target ${href} is missing ${pagePath}`);
  }
});
