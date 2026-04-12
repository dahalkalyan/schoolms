'use client';
// frontend/components/TopBar.tsx
import { usePathname } from 'next/navigation';
import { Bell, Search } from 'lucide-react';

const titles: Record<string, string> = {
  '/':          'Dashboard',
  '/schools':   'Schools',
  '/students':  'Students',
  '/staff':     'Staff',
  '/templates': 'ID Card Templates',
  '/settings':  'Settings',
};

export default function TopBar() {
  const pathname = usePathname();
  const base = '/' + pathname.split('/')[1];
  const title = titles[base] || 'SchoolMS';

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between
                       px-8 py-4 bg-white/80 backdrop-blur-md border-b border-[var(--border)]">
      <h1 className="font-display text-lg font-700 text-ink-900">{title}</h1>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden sm:block">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
          <input
            type="text"
            placeholder="Search…"
            className="input pl-8 w-52 text-sm py-1.5"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-ink-50 transition-colors">
          <Bell size={18} className="text-ink-500" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-500" />
        </button>
      </div>
    </header>
  );
}
