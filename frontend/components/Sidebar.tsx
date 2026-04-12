'use client';
// frontend/components/Sidebar.tsx
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, School, Users, UserCheck,
  CreditCard, Settings, GraduationCap,
} from 'lucide-react';

const nav = [
  { href: '/',          label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/schools',   label: 'Schools',    icon: School },
  { href: '/students',  label: 'Students',   icon: GraduationCap },
  { href: '/staff',     label: 'Staff',      icon: UserCheck },
  { href: '/templates', label: 'ID Cards',   icon: CreditCard },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="px-5 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center flex-shrink-0">
            <GraduationCap size={16} className="text-ink-900" />
          </div>
          <div>
            <p className="font-display font-700 text-white text-sm leading-tight">SchoolMS</p>
            <p className="text-[10px] text-white/40 font-mono uppercase tracking-widest">Admin Portal</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5 overflow-y-auto">
        <p className="px-3 mb-2 text-[10px] uppercase tracking-widest font-700 text-white/25">
          Navigation
        </p>
        {nav.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link key={href} href={href} className={`sidebar-link ${active ? 'active' : ''}`}>
              <Icon size={16} className="icon" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-white/10">
        <Link href="/settings" className="sidebar-link">
          <Settings size={16} className="icon" />
          Settings
        </Link>
        <div className="mt-3 mx-1 px-3 py-2.5 rounded-lg bg-white/5">
          <p className="text-xs font-semibold text-white/80">Admin User</p>
          <p className="text-[11px] text-white/40">admin@school.edu</p>
        </div>
      </div>
    </aside>
  );
}
