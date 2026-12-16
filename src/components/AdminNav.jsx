'use client';

import { usePathname } from 'next/navigation';

const ADMIN_LINKS = [
  { href: '/admin', label: 'Overview', exact: true },
  { href: '/admin/events', label: 'Events', exact: false },
  { href: '/admin/bookings', label: 'Space Queue', exact: false },
  { href: '/admin/messages', label: 'Messages', exact: false },
];

export default function AdminNav() {
  const pathname = usePathname() || '/admin';

  return (
    <ul className="admin-menu">
      {ADMIN_LINKS.map((item) => {
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <li key={item.href}>
            <a
              href={item.href}
              className={isActive ? 'admin-menu-link active' : 'admin-menu-link'}
              aria-current={isActive ? 'page' : undefined}
            >
              {item.label}
            </a>
          </li>
        );
      })}
      <li>
        <a
          href="/"
          className="admin-menu-link"
          style={{ textTransform: 'none', color: 'var(--text-muted)' }}
        >
          &larr; Site
        </a>
      </li>
    </ul>
  );
}
