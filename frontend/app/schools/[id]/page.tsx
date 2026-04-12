'use client';
// frontend/app/schools/[id]/page.tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { schools as api } from '@/lib/api';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { School2, BookOpen, Users2, Building2, Plus, ChevronRight, Calendar } from 'lucide-react';

export default function SchoolDetailPage() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();

  const { data: school, isLoading } = useQuery({
    queryKey: ['school', id],
    queryFn: () => api.get(id),
  });

  const [classInput, setClassInput] = useState('');
  const [deptInput, setDeptInput] = useState({ name: '', description: '' });
  const [yearInput, setYearInput] = useState('');

  const addClassMutation = useMutation({
    mutationFn: () => api.createClass(id, { name: classInput }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['school', id] }); toast.success('Class added'); setClassInput(''); },
  });

  const addDeptMutation = useMutation({
    mutationFn: () => api.createDepartment(id, deptInput),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['school', id] }); toast.success('Department added'); setDeptInput({ name: '', description: '' }); },
  });

  const addYearMutation = useMutation({
    mutationFn: () => api.createYear(id, { label: yearInput }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['school', id] }); toast.success('Academic year added'); setYearInput(''); },
  });

  const activateYearMutation = useMutation({
    mutationFn: (yearId: string) => api.activateYear(id, yearId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['school', id] }); toast.success('Year activated'); },
  });

  if (isLoading) return <div className="p-8 text-ink-300">Loading…</div>;
  if (!school) return <div className="p-8 text-red-400">School not found</div>;

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-ink-100 flex items-center justify-center">
          <School2 size={26} className="text-ink-600" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-800 text-ink-900">{school.name}</h2>
          <p className="text-sm text-ink-400">{school.address} {school.phone && `· ${school.phone}`}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Academic Years */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Calendar size={16} className="text-ink-400" />
            <h3 className="font-display font-700 text-sm text-ink-900">Academic Years</h3>
          </div>
          <div className="flex flex-col gap-2 mb-3">
            {(school.academicYears || []).map(y => (
              <div key={y.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-ink-50">
                <span className="text-sm text-ink-700 font-medium">{y.label}</span>
                {y.isActive ? (
                  <span className="badge bg-emerald-100 text-emerald-600">Active</span>
                ) : (
                  <button onClick={() => activateYearMutation.mutate(y.id)}
                    className="text-xs text-ink-400 hover:text-ink-600 transition-colors">
                    Set active
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input className="input text-sm flex-1" placeholder="2025/2026" value={yearInput}
              onChange={e => setYearInput(e.target.value)} />
            <button className="btn-primary text-xs px-3" disabled={!yearInput || addYearMutation.isPending}
              onClick={() => addYearMutation.mutate()}>
              <Plus size={13} />
            </button>
          </div>
        </div>

        {/* Classes */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen size={16} className="text-ink-400" />
            <h3 className="font-display font-700 text-sm text-ink-900">Classes</h3>
          </div>
          <div className="flex flex-col gap-2 mb-3 max-h-48 overflow-y-auto">
            {(school.classes || []).map(c => (
              <div key={c.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-ink-50">
                <span className="text-sm text-ink-700 font-medium">{c.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-ink-300">{c._count?.students ?? 0} students</span>
                  <div className="flex gap-1">
                    {(c.sections || []).map(s => (
                      <span key={s.id} className="badge bg-ink-100 text-ink-500 text-[10px]">{s.name}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input className="input text-sm flex-1" placeholder="e.g. Grade 7" value={classInput}
              onChange={e => setClassInput(e.target.value)} />
            <button className="btn-primary text-xs px-3" disabled={!classInput || addClassMutation.isPending}
              onClick={() => addClassMutation.mutate()}>
              <Plus size={13} />
            </button>
          </div>
        </div>

        {/* Departments */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Building2 size={16} className="text-ink-400" />
            <h3 className="font-display font-700 text-sm text-ink-900">Departments</h3>
          </div>
          <div className="flex flex-col gap-2 mb-3 max-h-48 overflow-y-auto">
            {(school.departments || []).map(d => (
              <div key={d.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-ink-50">
                <div>
                  <p className="text-sm text-ink-700 font-medium">{d.name}</p>
                  {d.description && <p className="text-xs text-ink-300">{d.description}</p>}
                </div>
                <span className="text-xs text-ink-300">{d._count?.staff ?? 0} staff</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <input className="input text-sm" placeholder="Dept. name" value={deptInput.name}
              onChange={e => setDeptInput(d => ({ ...d, name: e.target.value }))} />
            <div className="flex gap-2">
              <input className="input text-sm flex-1" placeholder="Description (optional)" value={deptInput.description}
                onChange={e => setDeptInput(d => ({ ...d, description: e.target.value }))} />
              <button className="btn-primary text-xs px-3" disabled={!deptInput.name || addDeptMutation.isPending}
                onClick={() => addDeptMutation.mutate()}>
                <Plus size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
