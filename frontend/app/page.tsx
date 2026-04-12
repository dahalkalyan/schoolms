'use client';
// frontend/app/page.tsx
import { useQuery } from '@tanstack/react-query';
import { schools } from '@/lib/api';
import { School2, Users, UserCheck, CreditCard, TrendingUp, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { data: schoolList = [] } = useQuery({
    queryKey: ['schools'],
    queryFn: schools.list,
  });

  const totalStudents = schoolList.reduce((s, sc) => s + (sc._count?.students ?? 0), 0);
  const totalStaff    = schoolList.reduce((s, sc) => s + (sc._count?.staff    ?? 0), 0);

  const stats = [
    { label: 'Schools',       value: schoolList.length, icon: School2,    color: 'bg-ink-100 text-ink-700',   href: '/schools' },
    { label: 'Students',      value: totalStudents,      icon: Users,      color: 'bg-amber-100 text-amber-600', href: '/students' },
    { label: 'Staff Members', value: totalStaff,         icon: UserCheck,  color: 'bg-emerald-100 text-emerald-600', href: '/staff' },
    { label: 'ID Templates',  value: '—',                icon: CreditCard, color: 'bg-purple-100 text-purple-600',  href: '/templates' },
  ];

  return (
    <div>
      {/* Welcome */}
      <div className="mb-8">
        <h2 className="font-display text-3xl font-800 text-ink-900 mb-1">
          Good morning 👋
        </h2>
        <p className="text-ink-400 text-sm">Here's what's happening across your schools today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color, href }) => (
          <Link key={label} href={href} className="stat-card hover:shadow-pop transition-shadow group">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color} mb-2`}>
              <Icon size={18} />
            </div>
            <p className="font-display text-2xl font-700 text-ink-900">{value}</p>
            <p className="text-sm text-ink-400">{label}</p>
            <p className="text-xs text-ink-300 group-hover:text-ink-500 transition-colors flex items-center gap-1 mt-1">
              View all <ArrowRight size={11} />
            </p>
          </Link>
        ))}
      </div>

      {/* Schools list */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
          <h3 className="font-display font-700 text-base text-ink-900">Your Schools</h3>
          <Link href="/schools/new" className="btn-primary text-xs py-1.5 px-3">
            + Add School
          </Link>
        </div>

        {schoolList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 rounded-2xl bg-ink-50 flex items-center justify-center mb-4">
              <School2 size={24} className="text-ink-300" />
            </div>
            <p className="font-600 text-ink-600 mb-1">No schools yet</p>
            <p className="text-sm text-ink-300 mb-4">Create your first school to get started.</p>
            <Link href="/schools/new" className="btn-primary">Create a school</Link>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>School</th>
                <th>Students</th>
                <th>Staff</th>
                <th>Location</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {schoolList.map((sc) => (
                <tr key={sc.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-ink-100 flex items-center justify-center flex-shrink-0">
                        <School2 size={14} className="text-ink-500" />
                      </div>
                      <span className="font-medium text-ink-900">{sc.name}</span>
                    </div>
                  </td>
                  <td className="text-ink-500">{sc._count?.students ?? 0}</td>
                  <td className="text-ink-500">{sc._count?.staff ?? 0}</td>
                  <td className="text-ink-400 text-sm">{sc.address || '—'}</td>
                  <td>
                    <Link href={`/schools/${sc.id}`} className="btn-secondary text-xs py-1 px-3">
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
