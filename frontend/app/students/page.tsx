'use client';
// frontend/app/students/page.tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { students as api, schools as schoolsApi } from '@/lib/api';
import { useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { GraduationCap, Upload, Download, Search, Plus, Trash2, FileText } from 'lucide-react';
import type { BulkImportResult } from '@/types';

export default function StudentsPage() {
  const qc = useQueryClient();
  const [schoolFilter, setSchoolFilter] = useState('');
  const [page, setPage] = useState(1);
  const csvRef = useRef<HTMLInputElement>(null);
  const zipRef = useRef<HTMLInputElement>(null);

  const { data: schoolList = [] } = useQuery({ queryKey: ['schools'], queryFn: schoolsApi.list });
  const { data, isLoading } = useQuery({
    queryKey: ['students', { schoolId: schoolFilter, page }],
    queryFn: () => api.list({ schoolId: schoolFilter, page, limit: 50 }),
  });

  const importMutation = useMutation({
    mutationFn: api.bulkImport,
    onSuccess: (result: BulkImportResult) => {
      qc.invalidateQueries({ queryKey: ['students'] });
      toast.success(`Imported ${result.created} students. ${result.errors.length} errors.`);
    },
    onError: () => toast.error('Import failed'),
  });

  const photoMutation = useMutation({
    mutationFn: api.uploadPhotos,
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: ['students'] });
      toast.success(`Matched ${r.matched} photos. ${r.unmatched.length} unmatched.`);
    },
    onError: () => toast.error('Photo upload failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: api.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['students'] }); toast.success('Student removed'); },
  });

  const students = data?.students ?? [];
  const total    = data?.total    ?? 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Students</h2>
          <p className="text-sm text-ink-400 mt-0.5">
            {total > 0 ? `${total} students across all schools` : 'No students yet'}
          </p>
        </div>
        <div className="flex gap-2">
          {/* CSV import */}
          <input ref={csvRef} type="file" accept=".csv,.xlsx,.xls" className="hidden"
            onChange={e => { if (e.target.files?.[0]) importMutation.mutate(e.target.files[0]); }} />
          <button onClick={() => csvRef.current?.click()} className="btn-secondary" disabled={importMutation.isPending}>
            <Upload size={15} /> {importMutation.isPending ? 'Importing…' : 'Import CSV'}
          </button>

          {/* ZIP photos */}
          <input ref={zipRef} type="file" accept=".zip" className="hidden"
            onChange={e => { if (e.target.files?.[0]) photoMutation.mutate(e.target.files[0]); }} />
          <button onClick={() => zipRef.current?.click()} className="btn-secondary" disabled={photoMutation.isPending}>
            <Upload size={15} /> {photoMutation.isPending ? 'Uploading…' : 'Upload Photos (ZIP)'}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-5">
        <select className="input w-56"
          value={schoolFilter}
          onChange={e => { setSchoolFilter(e.target.value); setPage(1); }}>
          <option value="">All Schools</option>
          {schoolList.map(sc => <option key={sc.id} value={sc.id}>{sc.name}</option>)}
        </select>
      </div>

      {/* CSV template hint */}
      <div className="mb-5 p-4 rounded-xl bg-ink-50 border border-ink-100 flex items-start gap-3">
        <FileText size={16} className="text-ink-400 mt-0.5 flex-shrink-0" />
        <div className="text-xs text-ink-500 leading-relaxed">
          <strong>CSV columns:</strong>{' '}
          <code className="font-mono bg-ink-100 px-1 rounded text-ink-700">
            name, rollNo, gender, dob, imageId, schoolId, classId, sectionId, academicYearId
          </code>
          <br />
          <strong>Photo ZIP:</strong> filenames must match <code className="font-mono bg-ink-100 px-1 rounded text-ink-700">imageId</code> (e.g. <code className="font-mono bg-ink-100 px-1 rounded text-ink-700">STU001.jpg</code>)
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-ink-300 text-sm">Loading…</div>
        ) : students.length === 0 ? (
          <div className="flex flex-col items-center py-16">
            <GraduationCap size={36} className="text-ink-200 mb-3" />
            <p className="text-ink-400 font-medium">No students found</p>
            <p className="text-sm text-ink-300 mt-1">Import a CSV or add students manually.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>Roll No</th>
                <th>Class / Section</th>
                <th>Gender</th>
                <th>Image ID</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {students.map(st => (
                <tr key={st.id}>
                  <td>
                    {st.photoUrl ? (
                      <img src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api','') || 'http://localhost:4000'}${st.photoUrl}`}
                        alt={st.name}
                        className="w-8 h-8 rounded-full object-cover border border-[var(--border)]" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-ink-100 flex items-center justify-center">
                        <GraduationCap size={14} className="text-ink-400" />
                      </div>
                    )}
                  </td>
                  <td className="font-medium text-ink-900">{st.name}</td>
                  <td className="text-ink-500 font-mono text-xs">{st.rollNo || '—'}</td>
                  <td className="text-ink-500">
                    {st.class?.name}{st.section ? ` / ${st.section.name}` : ''}
                  </td>
                  <td className="text-ink-400 text-xs capitalize">{st.gender || '—'}</td>
                  <td className="font-mono text-xs text-ink-300">{st.imageId || '—'}</td>
                  <td>
                    <button
                      onClick={() => { if (confirm('Delete student?')) deleteMutation.mutate(st.id); }}
                      className="p-1.5 rounded hover:bg-red-50 text-ink-300 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {total > 50 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-[var(--border)]">
            <p className="text-xs text-ink-400">Page {page} — {total} total</p>
            <div className="flex gap-2">
              <button className="btn-secondary text-xs py-1 px-3" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</button>
              <button className="btn-secondary text-xs py-1 px-3" disabled={page * 50 >= total} onClick={() => setPage(p => p + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
