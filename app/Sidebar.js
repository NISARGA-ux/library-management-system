"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Dashboard', path: '/', icon: '📊' },
    { label: 'Students', path: '/students', icon: '👨‍🎓' },
    { label: 'Books', path: '/books', icon: '📚' },
    { label: 'Issue Book', path: '/issue', icon: '📤' },
    { label: 'Return Book', path: '/return', icon: '📥' },
    { label: 'Reports', path: '/reports', icon: '📈' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span>📖</span>
        LibraryMS
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <Link
            key={item.path}
            href={item.path}
            className={`nav-link ${pathname === item.path ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
