'use client';
// frontend/app/staff/page.tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { staff as api, schools as schoolsApi } from '@/lib/api';
import { useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { UserCheck, Upload, Trash2, FileText, Mail, Phone } from 'lucide-react';

export default function StaffPage() {
  const qc = useQueryClient();
  const [schoolFilter, setSchoolFilter] = useState('');
  const [page, setPage] = useState(1);
  const csvRef = useRef<HTMLInputElement>(null);
  const zipRef = useRef<HTMLInputElement>(null);

  const { data: schoolList = [] } = useQuery({ queryKey: ['schools'], queryFn: schoolsApi.list });
  const { data, isLoading } = useQuery({
    queryKey: ['staff', { schoolId: schoolFilter, page }],
    queryFn: () => api.list({ schoolId: schoolFilter, page, limit: 50 }),
  });

  const importMutation = useMutation({
    mutationFn: api.bulkImport,
    onSuccess: (r) => { qc.invalidateQueries({ queryKey: ['staff'] }); toast.success(`Imported ${r.created}. ${r.errors.length} errors.`); },
    onError: () => toast.error('Import failed'),
  });

  const photoMutation = useMutation({
    mutationFn: api.uploadPhotos,
    onSuccess: (r) => { qc.invalidateQueries({ queryKey: ['staff'] }); toast.success(`Matched ${r.matched} photos.`); },
    onError: () => toast.error('Upload failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: api.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['staff'] }); toast.success('Staff member removed'); },
  });

  const members = data?.staff ?? [];
  const total   = data?.total ?? 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Staff</h2>
          <p className="text-sm text-ink-400 mt-0.5">{total} staff members</p>
        </div>
        <div className="flex gap-2">
          <input ref={csvRef} type="file" accept=".csv,.xlsx,.xls" className="hidden"
            onChange={e => { if (e.target.files?.[0]) importMutation.mutate(e.target.files[0]); }} />
          <button onClick={() => csvRef.current?.click()} className="btn-secondary" disabled={importMutation.isPending}>
            <Upload size={15} /> {importMutation.isPending ? 'Importing…' : 'Import CSV'}
          </button>
          <input ref={zipRef} type="file" accept=".zip" className="hidden"
            onChange={e => { if (e.target.files?.[0]) photoMutation.mutate(e.target.files[0]); }} />
          <button onClick={() => zipRef.current?.click()} className="btn-secondary" disabled={photoMutation.isPending}>
            <Upload size={15} /> Upload Photos (ZIP)
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-5">
        <select className="input w-56" value={schoolFilter} onChange={e => { setSchoolFilter(e.target.value); setPage(1); }}>
          <option value="">All Schools</option>
          {schoolList.map(sc => <option key={sc.id} value={sc.id}>{sc.name}</option>)}
        </select>
      </div>

      {/* CSV hint */}
      <div className="mb-5 p-4 rounded-xl bg-ink-50 border border-ink-100 flex items-start gap-3">
        <FileText size={16} className="text-ink-400 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-ink-500">
          <strong>CSV columns:</strong>{' '}
          <code className="font-mono bg-ink-100 px-1 rounded text-ink-700">
            name, email, phone, role, departmentId, schoolId, imageId
          </code>
        </p>
      </div>

      {/* Cards grid */}
      {isLoading ? (
        <div className="grid grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="card p-5 h-28 animate-pulse bg-ink-50" />)}
        </div>
      ) : members.length === 0 ? (
        <div className="card flex flex-col items-center py-16">
          <UserCheck size={36} className="text-ink-200 mb-3" />
          <p className="text-ink-400 font-medium">No staff members found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {members.map(m => (
            <div key={m.id} className="card p-4 flex items-start gap-4">
              {m.photoUrl ? (
                <img
                  src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api','') || 'http://localhost:4000'}${m.photoUrl}`}
                  alt={m.name}
                  className="w-12 h-12 rounded-xl object-cover flex-shrink-0 border border-[var(--border)]"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-ink-100 flex items-center justify-center flex-shrink-0">
                  <UserCheck size={20} className="text-ink-400" />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-ink-900 text-sm truncate">{m.name}</p>
                {m.role && <p className="text-xs text-amber-600 font-medium">{m.role}</p>}
                {m.department && <p className="text-xs text-ink-400">{m.department.name}</p>}
                {m.email && (
                  <p className="flex items-center gap-1 text-xs text-ink-300 mt-1 truncate">
                    <Mail size={10} /> {m.email}
                  </p>
                )}
              </div>

              <button
                onClick={() => { if (confirm('Remove this staff member?')) deleteMutation.mutate(m.id); }}
                className="p-1.5 rounded hover:bg-red-50 text-ink-200 hover:text-red-500 transition-colors"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
