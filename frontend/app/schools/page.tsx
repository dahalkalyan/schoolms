'use client';
// frontend/app/schools/page.tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { schools as api } from '@/lib/api';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { School2, Plus, Trash2, Edit, MapPin, Phone } from 'lucide-react';

export default function SchoolsPage() {
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({ queryKey: ['schools'], queryFn: api.list });

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', address: '', phone: '', email: '' });

  const createMutation = useMutation({
    mutationFn: api.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['schools'] });
      toast.success('School created!');
      setShowForm(false);
      setForm({ name: '', address: '', phone: '', email: '' });
    },
    onError: () => toast.error('Failed to create school'),
  });

  const deleteMutation = useMutation({
    mutationFn: api.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['schools'] }); toast.success('Deleted'); },
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Schools</h2>
          <p className="text-sm text-ink-400 mt-0.5">Manage all schools in the system</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={16} /> Add School
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="card p-6 mb-6 animate-in">
          <h3 className="font-display font-700 text-base mb-4">New School</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">School Name *</label>
              <input className="input" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Kathmandu Valley Academy" />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="info@school.edu.np" />
            </div>
            <div>
              <label className="label">Address</label>
              <input className="input" value={form.address}
                onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                placeholder="City, District" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="+977-1-…" />
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button
              className="btn-primary"
              onClick={() => createMutation.mutate(form)}
              disabled={!form.name || createMutation.isPending}
            >
              {createMutation.isPending ? 'Saving…' : 'Create School'}
            </button>
            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-3 gap-4">
          {[1,2,3].map(i => (
            <div key={i} className="card p-5 h-36 animate-pulse bg-ink-50" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <div className="card flex flex-col items-center py-20 text-center">
          <School2 size={40} className="text-ink-200 mb-4" />
          <p className="font-600 text-ink-500">No schools yet</p>
          <p className="text-sm text-ink-300 mt-1">Click "Add School" to create your first one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data.map(sc => (
            <div key={sc.id} className="card p-5 flex flex-col gap-3 hover:shadow-pop transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-ink-100 flex items-center justify-center">
                    <School2 size={18} className="text-ink-600" />
                  </div>
                  <div>
                    <p className="font-display font-700 text-ink-900 text-sm">{sc.name}</p>
                    <p className="text-xs text-ink-300 font-mono">{sc.id.slice(0,8)}…</p>
                  </div>
                </div>
                <button
                  onClick={() => { if (confirm('Delete this school?')) deleteMutation.mutate(sc.id); }}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-ink-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {sc.address && (
                <div className="flex items-center gap-1.5 text-xs text-ink-400">
                  <MapPin size={12} /> {sc.address}
                </div>
              )}
              {sc.phone && (
                <div className="flex items-center gap-1.5 text-xs text-ink-400">
                  <Phone size={12} /> {sc.phone}
                </div>
              )}

              <div className="flex items-center gap-3 pt-1 border-t border-[var(--border)] text-xs text-ink-400">
                <span>{sc._count?.students ?? 0} students</span>
                <span>·</span>
                <span>{sc._count?.staff ?? 0} staff</span>
              </div>

              <Link href={`/schools/${sc.id}`} className="btn-secondary text-xs justify-center">
                <Edit size={12} /> Manage School
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
