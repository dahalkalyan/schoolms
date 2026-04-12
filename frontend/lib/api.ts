// frontend/lib/api.ts
import axios from 'axios';
import type {
  School, AcademicYear, Class, Section, Department,
  Student, Staff, IdCardTemplate, BulkImportResult, PhotoUploadResult,
} from '@/types';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
});

// Attach JWT from localStorage if present
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Schools ──────────────────────────────────────────────────────────────────
export const schools = {
  list: ()                    => api.get<School[]>('/schools').then(r => r.data),
  get:  (id: string)          => api.get<School>(`/schools/${id}`).then(r => r.data),
  create: (data: Partial<School>) => api.post<School>('/schools', data).then(r => r.data),
  update: (id: string, data: Partial<School>) => api.put<School>(`/schools/${id}`, data).then(r => r.data),
  delete: (id: string)        => api.delete(`/schools/${id}`),

  // Academic years
  listYears:     (id: string)                     => api.get<AcademicYear[]>(`/schools/${id}/academic-years`).then(r => r.data),
  createYear:    (id: string, data: Partial<AcademicYear>) => api.post<AcademicYear>(`/schools/${id}/academic-years`, data).then(r => r.data),
  activateYear:  (schoolId: string, yearId: string) => api.patch(`/schools/${schoolId}/academic-years/${yearId}/activate`),

  // Classes
  listClasses:   (id: string) => api.get<Class[]>(`/schools/${id}/classes`).then(r => r.data),
  createClass:   (id: string, data: { name: string }) => api.post<Class>(`/schools/${id}/classes`, data).then(r => r.data),

  // Sections
  listSections:  (schoolId: string, classId: string) => api.get<Section[]>(`/schools/${schoolId}/classes/${classId}/sections`).then(r => r.data),
  createSection: (schoolId: string, classId: string, data: { name: string }) =>
    api.post<Section>(`/schools/${schoolId}/classes/${classId}/sections`, data).then(r => r.data),

  // Departments
  listDepartments:  (id: string) => api.get<Department[]>(`/schools/${id}/departments`).then(r => r.data),
  createDepartment: (id: string, data: Partial<Department>) => api.post<Department>(`/schools/${id}/departments`, data).then(r => r.data),
};

// ── Students ─────────────────────────────────────────────────────────────────
export const students = {
  list: (params?: Record<string, string | number>) => api.get<{ students: Student[]; total: number }>('/students', { params }).then(r => r.data),
  get:  (id: string)     => api.get<Student>(`/students/${id}`).then(r => r.data),
  create: (data: Partial<Student>) => api.post<Student>('/students', data).then(r => r.data),
  update: (id: string, data: Partial<Student>) => api.put<Student>(`/students/${id}`, data).then(r => r.data),
  delete: (id: string)   => api.delete(`/students/${id}`),

  bulkImport: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post<BulkImportResult>('/students/bulk-import', fd).then(r => r.data);
  },

  uploadPhotos: (zip: File) => {
    const fd = new FormData();
    fd.append('zip', zip);
    return api.post<PhotoUploadResult>('/students/photos', fd).then(r => r.data);
  },
};

// ── Staff ────────────────────────────────────────────────────────────────────
export const staff = {
  list: (params?: Record<string, string | number>) => api.get<{ staff: Staff[]; total: number }>('/staff', { params }).then(r => r.data),
  get:  (id: string)   => api.get<Staff>(`/staff/${id}`).then(r => r.data),
  create: (data: Partial<Staff>) => api.post<Staff>('/staff', data).then(r => r.data),
  update: (id: string, data: Partial<Staff>) => api.put<Staff>(`/staff/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/staff/${id}`),

  bulkImport: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post<BulkImportResult>('/staff/bulk-import', fd).then(r => r.data);
  },

  uploadPhotos: (zip: File) => {
    const fd = new FormData();
    fd.append('zip', zip);
    return api.post<PhotoUploadResult>('/staff/photos', fd).then(r => r.data);
  },
};

// ── Templates ────────────────────────────────────────────────────────────────
export const templates = {
  list: (params?: Record<string, string>) => api.get<IdCardTemplate[]>('/templates', { params }).then(r => r.data),
  get:  (id: string)   => api.get<IdCardTemplate>(`/templates/${id}`).then(r => r.data),
  create: (data: Partial<IdCardTemplate>) => api.post<IdCardTemplate>('/templates', data).then(r => r.data),
  update: (id: string, data: Partial<IdCardTemplate>) => api.put<IdCardTemplate>(`/templates/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/templates/${id}`),

  render: (id: string, payload: { filters?: Record<string, string>; forRole?: string }) =>
    api.post<{ jobId: string; recordCount: number; downloadUrl: string }>(`/templates/${id}/render`, payload).then(r => r.data),
};

// ── Auth ─────────────────────────────────────────────────────────────────────
export const auth = {
  login:    (email: string, password: string) => api.post<{ token: string; user: { id: string; email: string; role: string } }>('/auth/login', { email, password }).then(r => r.data),
  register: (email: string, password: string) => api.post('/auth/register', { email, password }).then(r => r.data),
};

export default api;
