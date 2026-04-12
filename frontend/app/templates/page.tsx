'use client';
// frontend/app/templates/page.tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { templates as api, schools as schoolsApi } from '@/lib/api';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { CreditCard, Plus, Trash2, Edit, Download, Loader2 } from 'lucide-react';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api').replace('/api', '');

export default function TemplatesPage() {
  const qc = useQueryClient();
  const [schoolFilter, setSchoolFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [renderingId, setRenderingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', schoolId: '', forRole: 'student' });

  const { data: schoolList = [] } = useQuery({ queryKey: ['schools'], queryFn: schoolsApi.list });
  const { data: templateList = [], isLoading } = useQuery({
    queryKey: ['templates', { schoolId: schoolFilter }],
    queryFn: () => api.list(schoolFilter ? { schoolId: schoolFilter } : undefined),
  });

  const createMutation = useMutation({
    mutationFn: api.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['templates'] });
      toast.success('Template created! Open the builder to design it.');
      setShowForm(false);
    },
    onError: () => toast.error('Failed to create template'),
  });

  const deleteMutation = useMutation({
    mutationFn: api.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['templates'] }); toast.success('Deleted'); },
  });

  const handleRender = async (templateId: string) => {
    setRenderingId(templateId);
    try {
      const result = await api.render(templateId, {});
      toast.success(`Generated ${result.recordCount} cards!`);
      window.open(`${API_BASE}${result.downloadUrl}`, '_blank');
    } catch {
      toast.error('Render failed');
    } finally {
      setRenderingId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">ID Card Templates</h2>
          <p className="text-sm text-ink-400 mt-0.5">Design and generate printable ID cards</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={16} /> New Template
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="card p-6 mb-6 animate-in">
          <h3 className="font-display font-700 text-base mb-4">New Template</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Template Name *</label>
              <input className="input" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Student ID 2025/26" />
            </div>
            <div>
              <label className="label">School *</label>
              <select className="input" value={form.schoolId}
                onChange={e => setForm(f => ({ ...f, schoolId: e.target.value }))}>
                <option value="">Select school…</option>
                {schoolList.map(sc => <option key={sc.id} value={sc.id}>{sc.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">For</label>
              <select className="input" value={form.forRole}
                onChange={e => setForm(f => ({ ...f, forRole: e.target.value }))}>
                <option value="student">Students</option>
                <option value="staff">Staff</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button
              className="btn-primary"
              onClick={() => createMutation.mutate({
                ...form,
                configJson: { cardWidth: 340, cardHeight: 214, bgColor: '#ffffff', elements: [] } as any,
              })}
              disabled={!form.name || !form.schoolId || createMutation.isPending}
            >
              {createMutation.isPending ? 'Creating…' : 'Create Template'}
            </button>
            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="mb-5">
        <select className="input w-56" value={schoolFilter} onChange={e => setSchoolFilter(e.target.value)}>
          <option value="">All Schools</option>
          {schoolList.map(sc => <option key={sc.id} value={sc.id}>{sc.name}</option>)}
        </select>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="card p-5 h-40 animate-pulse bg-ink-50" />)}
        </div>
      ) : templateList.length === 0 ? (
        <div className="card flex flex-col items-center py-16">
          <CreditCard size={36} className="text-ink-200 mb-3" />
          <p className="text-ink-400 font-medium">No templates yet</p>
          <p className="text-sm text-ink-300 mt-1">Create one and open the builder to design your ID cards.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {templateList.map(t => (
            <div key={t.id} className="card overflow-hidden hover:shadow-pop transition-shadow">
              {/* Card preview header */}
              <div className="h-28 bg-gradient-to-br from-ink-800 to-ink-600 flex items-center justify-center relative">
                <div className="w-48 h-28 rounded-lg bg-white/10 border border-white/20 backdrop-blur-sm
                                flex items-center justify-center">
                  <CreditCard size={28} className="text-white/40" />
                </div>
                <span className={`absolute top-3 right-3 badge text-xs
                  ${t.forRole === 'student' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
                  {t.forRole}
                </span>
              </div>

              <div className="p-4">
                <p className="font-display font-700 text-ink-900 text-sm">{t.name}</p>
                <p className="text-xs text-ink-300 mt-0.5">
                  Created {new Date(t.createdAt).toLocaleDateString()}
                </p>

                <div className="flex gap-2 mt-4">
                  <Link href={`/templates/builder?id=${t.id}`} className="btn-secondary flex-1 justify-center text-xs">
                    <Edit size={12} /> Design
                  </Link>
                  <button
                    onClick={() => handleRender(t.id)}
                    disabled={renderingId === t.id}
                    className="btn-primary flex-1 justify-center text-xs"
                  >
                    {renderingId === t.id
                      ? <><Loader2 size={12} className="animate-spin" /> Generating…</>
                      : <><Download size={12} /> Generate PDF</>}
                  </button>
                  <button
                    onClick={() => { if (confirm('Delete template?')) deleteMutation.mutate(t.id); }}
                    className="p-2 rounded-lg hover:bg-red-50 text-ink-300 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
