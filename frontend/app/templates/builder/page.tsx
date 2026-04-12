'use client';
// frontend/app/templates/builder/page.tsx
import { useQuery, useMutation } from '@tanstack/react-query';
import { templates as api } from '@/lib/api';
import { useSearchParams } from 'next/navigation';
import { useState, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  Type, Image, QrCode, AlignLeft, Trash2, Save,
  Move, Eye, Layers, ChevronDown, Loader2,
} from 'lucide-react';
import type { TemplateElement, TemplateConfig } from '@/types';
import { v4 as uuidv4 } from 'uuid';

// ── Constants ─────────────────────────────────────────────────────────────────
const CARD_W = 340; // px (85.6mm scaled)
const CARD_H = 214; // px (54mm scaled)

const BINDINGS: { label: string; value: string }[] = [
  { label: 'Student/Staff Name', value: 'name' },
  { label: 'Roll Number',        value: 'rollNo' },
  { label: 'Class',              value: 'class' },
  { label: 'Section',            value: 'section' },
  { label: 'Role / Title',       value: 'role' },
  { label: 'Department',         value: 'department' },
  { label: 'School Name',        value: 'school' },
  { label: 'ID',                 value: 'id' },
  { label: 'Photo',              value: 'photo' },
  { label: 'QR Code',            value: 'qr' },
  { label: 'School Logo',        value: 'logo' },
];

const ELEMENT_DEFAULTS: Record<string, Partial<TemplateElement>> = {
  text:   { width: 120, height: 24, fontSize: 11, color: '#1e2d6b', fontWeight: 'normal' },
  photo:  { width: 60,  height: 75, binding: 'photo' },
  logo:   { width: 40,  height: 40, binding: 'logo' },
  qr:     { width: 50,  height: 50, binding: 'qr' },
  static: { width: 120, height: 20, fontSize: 9, color: '#6b7280', staticValue: 'Label text' },
};

// ── Builder ──────────────────────────────────────────────────────────────────
export default function TemplateBuilderPage() {
  const searchParams = useSearchParams();
  const templateId = searchParams.get('id');

  const { data: template, isLoading } = useQuery({
    queryKey: ['template', templateId],
    queryFn: () => api.get(templateId!),
    enabled: !!templateId,
  });

  const saveMutation = useMutation({
    mutationFn: (config: TemplateConfig) => api.update(templateId!, { configJson: config }),
    onSuccess: () => toast.success('Template saved!'),
    onError: () => toast.error('Save failed'),
  });

  const [config, setConfig] = useState<TemplateConfig>(() => ({
    cardWidth: CARD_W,
    cardHeight: CARD_H,
    bgColor: '#ffffff',
    elements: [],
  }));

  // Sync from server once loaded
  const initialized = useRef(false);
  if (template && !initialized.current) {
    initialized.current = true;
    setConfig(template.configJson as unknown as TemplateConfig || {
      cardWidth: CARD_W, cardHeight: CARD_H, bgColor: '#ffffff', elements: [],
    });
  }

  const [selected, setSelected] = useState<string | null>(null);
  const [dragging, setDragging] = useState<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const selectedEl = config.elements.find(e => e.id === selected);

  // ── Element ops ────────────────────────────────────────────────────────────
  const addElement = (type: string) => {
    const el: TemplateElement = {
      id: uuidv4(),
      type: type as TemplateElement['type'],
      x: 20,
      y: 20,
      ...(ELEMENT_DEFAULTS[type] || {}),
      width: ELEMENT_DEFAULTS[type]?.width ?? 100,
      height: ELEMENT_DEFAULTS[type]?.height ?? 30,
    };
    setConfig(c => ({ ...c, elements: [...c.elements, el] }));
    setSelected(el.id);
  };

  const updateSelected = (patch: Partial<TemplateElement>) => {
    setConfig(c => ({
      ...c,
      elements: c.elements.map(e => e.id === selected ? { ...e, ...patch } : e),
    }));
  };

  const deleteSelected = () => {
    setConfig(c => ({ ...c, elements: c.elements.filter(e => e.id !== selected) }));
    setSelected(null);
  };

  // ── Mouse drag ─────────────────────────────────────────────────────────────
  const onMouseDown = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setSelected(id);
    const el = config.elements.find(el => el.id === id)!;
    setDragging({ id, startX: e.clientX, startY: e.clientY, origX: el.x, origY: el.y });
  };

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragging.startX;
    const dy = e.clientY - dragging.startY;
    setConfig(c => ({
      ...c,
      elements: c.elements.map(el =>
        el.id === dragging.id
          ? { ...el, x: Math.max(0, dragging.origX + dx), y: Math.max(0, dragging.origY + dy) }
          : el
      ),
    }));
  }, [dragging]);

  const onMouseUp = () => setDragging(null);

  if (!templateId) return (
    <div className="flex items-center justify-center h-60 text-ink-300">
      No template selected. Go to <a href="/templates" className="ml-1 underline text-ink-500">Templates</a>.
    </div>
  );

  if (isLoading) return <div className="p-8 text-ink-300">Loading template…</div>;

  return (
    <div className="flex gap-0 h-[calc(100vh-120px)] -m-9 overflow-hidden rounded-none">

      {/* ── Left palette ─────────────────────────────────────────────────── */}
      <aside className="w-52 flex-shrink-0 bg-white border-r border-[var(--border)] flex flex-col overflow-y-auto">
        <div className="p-4 border-b border-[var(--border)]">
          <p className="font-display font-700 text-xs text-ink-500 uppercase tracking-widest">Elements</p>
        </div>

        <div className="p-3 flex flex-col gap-1.5">
          {[
            { type: 'text',   label: 'Text Field',    icon: Type },
            { type: 'static', label: 'Static Label',  icon: AlignLeft },
            { type: 'photo',  label: 'Photo',         icon: Image },
            { type: 'logo',   label: 'Logo',          icon: Layers },
            { type: 'qr',     label: 'QR Code',       icon: QrCode },
          ].map(({ type, label, icon: Icon }) => (
            <button key={type} onClick={() => addElement(type)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg
                         bg-ink-50 hover:bg-ink-100 text-ink-700 text-sm
                         transition-colors text-left w-full font-medium">
              <Icon size={14} className="text-ink-400 flex-shrink-0" />
              {label}
            </button>
          ))}
        </div>

        <div className="p-3 pt-0 mt-auto border-t border-[var(--border)]">
          <label className="label mt-3">Background</label>
          <input type="color" className="w-full h-8 rounded cursor-pointer border border-[var(--border)]"
            value={config.bgColor}
            onChange={e => setConfig(c => ({ ...c, bgColor: e.target.value }))} />
        </div>
      </aside>

      {/* ── Canvas ───────────────────────────────────────────────────────── */}
      <div
        className="flex-1 bg-[#e8eaf2] flex items-center justify-center overflow-auto"
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onClick={() => setSelected(null)}
      >
        <div
          ref={canvasRef}
          style={{
            width: CARD_W,
            height: CARD_H,
            background: config.bgColor,
            position: 'relative',
            boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
            borderRadius: 10,
            overflow: 'hidden',
            cursor: dragging ? 'grabbing' : 'default',
          }}
          onClick={e => e.stopPropagation()}
        >
          {config.elements.map(el => (
            <ElementBox
              key={el.id}
              el={el}
              selected={selected === el.id}
              onMouseDown={(e) => onMouseDown(e, el.id)}
            />
          ))}

          {config.elements.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-ink-200 text-sm select-none">
                Add elements from the left panel
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Right properties ─────────────────────────────────────────────── */}
      <aside className="w-56 flex-shrink-0 bg-white border-l border-[var(--border)] flex flex-col overflow-y-auto">
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
          <p className="font-display font-700 text-xs text-ink-500 uppercase tracking-widest">Properties</p>
          <button
            onClick={() => saveMutation.mutate(config)}
            disabled={saveMutation.isPending}
            className="btn-primary text-xs py-1.5 px-3"
          >
            {saveMutation.isPending ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
            Save
          </button>
        </div>

        {selectedEl ? (
          <div className="p-4 flex flex-col gap-4">
            {/* Binding */}
            {selectedEl.type !== 'static' && (
              <div>
                <label className="label">Data Binding</label>
                <select className="input text-xs"
                  value={selectedEl.binding || ''}
                  onChange={e => updateSelected({ binding: e.target.value })}>
                  <option value="">None</option>
                  {BINDINGS.map(b => <option key={b.value} value={b.value}>{b.label}</option>)}
                </select>
              </div>
            )}

            {/* Static value */}
            {selectedEl.type === 'static' && (
              <div>
                <label className="label">Text</label>
                <input className="input text-xs"
                  value={selectedEl.staticValue || ''}
                  onChange={e => updateSelected({ staticValue: e.target.value })} />
              </div>
            )}

            {/* Position */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label">X</label>
                <input type="number" className="input text-xs"
                  value={Math.round(selectedEl.x)}
                  onChange={e => updateSelected({ x: Number(e.target.value) })} />
              </div>
              <div>
                <label className="label">Y</label>
                <input type="number" className="input text-xs"
                  value={Math.round(selectedEl.y)}
                  onChange={e => updateSelected({ y: Number(e.target.value) })} />
              </div>
              <div>
                <label className="label">W</label>
                <input type="number" className="input text-xs"
                  value={selectedEl.width}
                  onChange={e => updateSelected({ width: Number(e.target.value) })} />
              </div>
              <div>
                <label className="label">H</label>
                <input type="number" className="input text-xs"
                  value={selectedEl.height}
                  onChange={e => updateSelected({ height: Number(e.target.value) })} />
              </div>
            </div>

            {/* Text style */}
            {['text', 'static'].includes(selectedEl.type) && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="label">Font size</label>
                    <input type="number" className="input text-xs"
                      value={selectedEl.fontSize || 11}
                      onChange={e => updateSelected({ fontSize: Number(e.target.value) })} />
                  </div>
                  <div>
                    <label className="label">Color</label>
                    <input type="color" className="w-full h-8 rounded border border-[var(--border)] cursor-pointer"
                      value={selectedEl.color || '#111827'}
                      onChange={e => updateSelected({ color: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className="label">Weight</label>
                  <select className="input text-xs"
                    value={selectedEl.fontWeight || 'normal'}
                    onChange={e => updateSelected({ fontWeight: e.target.value as 'normal' | 'bold' })}>
                    <option value="normal">Normal</option>
                    <option value="bold">Bold</option>
                  </select>
                </div>
                <div>
                  <label className="label">Align</label>
                  <select className="input text-xs"
                    value={selectedEl.align || 'left'}
                    onChange={e => updateSelected({ align: e.target.value as 'left' | 'center' | 'right' })}>
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>
              </>
            )}

            <button onClick={deleteSelected} className="btn-danger text-xs justify-center">
              <Trash2 size={12} /> Remove Element
            </button>
          </div>
        ) : (
          <div className="p-4 text-xs text-ink-300 text-center pt-10">
            Select an element on the canvas to edit its properties.
          </div>
        )}
      </aside>
    </div>
  );
}

// ── Element box component ─────────────────────────────────────────────────────
function ElementBox({ el, selected, onMouseDown }: {
  el: TemplateElement;
  selected: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
}) {
  const typeLabel: Record<string, string> = {
    text: el.binding || 'Text',
    photo: '📷 Photo',
    logo: '🏫 Logo',
    qr: '▣ QR',
    static: el.staticValue || 'Label',
  };

  return (
    <div
      onMouseDown={onMouseDown}
      style={{
        position: 'absolute',
        left: el.x,
        top: el.y,
        width: el.width,
        height: el.height,
        border: selected ? '2px solid #3b4e9e' : '1px dashed rgba(0,0,0,0.2)',
        borderRadius: 4,
        background: el.type === 'photo' || el.type === 'logo' ? 'rgba(59,78,158,0.08)' : 'transparent',
        cursor: 'grab',
        userSelect: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: el.align === 'center' ? 'center' : el.align === 'right' ? 'flex-end' : 'flex-start',
        padding: '0 4px',
        boxSizing: 'border-box',
      }}
    >
      <span style={{
        fontSize: el.fontSize || 10,
        fontWeight: el.fontWeight || 'normal',
        color: el.color || '#6b7280',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        width: '100%',
        textAlign: el.align || 'left',
      }}>
        {typeLabel[el.type] || el.type}
      </span>

      {selected && (
        <div style={{
          position: 'absolute',
          top: -16,
          left: 0,
          background: '#3b4e9e',
          color: 'white',
          fontSize: 9,
          padding: '1px 5px',
          borderRadius: '3px 3px 0 0',
          whiteSpace: 'nowrap',
        }}>
          {el.type}{el.binding ? ` · ${el.binding}` : ''}
        </div>
      )}
    </div>
  );
}
