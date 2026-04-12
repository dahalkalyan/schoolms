// frontend/types/index.ts

export interface School {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  logoUrl?: string;
  createdAt: string;
  updatedAt: string;
  academicYears?: AcademicYear[];
  _count?: { students: number; staff: number };
}

export interface AcademicYear {
  id: string;
  schoolId: string;
  label: string;
  isActive: boolean;
  createdAt: string;
}

export interface Class {
  id: string;
  schoolId: string;
  name: string;
  sections?: Section[];
  _count?: { students: number };
}

export interface Section {
  id: string;
  classId: string;
  name: string;
}

export interface Department {
  id: string;
  schoolId: string;
  name: string;
  description?: string;
  _count?: { staff: number };
}

export interface Student {
  id: string;
  schoolId: string;
  academicYearId?: string;
  classId?: string;
  sectionId?: string;
  name: string;
  rollNo?: string;
  gender?: string;
  dob?: string;
  imageId?: string;
  photoUrl?: string;
  createdAt: string;
  class?: Class;
  section?: Section;
  academicYear?: AcademicYear;
}

export interface Staff {
  id: string;
  schoolId: string;
  departmentId?: string;
  name: string;
  email?: string;
  phone?: string;
  role?: string;
  imageId?: string;
  photoUrl?: string;
  createdAt: string;
  department?: Department;
}

// ── ID Card Template ─────────────────────────────────────────────────────────

export type TemplateRole = 'student' | 'staff';

export interface TemplateElement {
  id: string;
  type: 'text' | 'photo' | 'logo' | 'qr' | 'barcode' | 'static';
  x: number;       // px from card left
  y: number;       // px from card top
  width: number;
  height: number;
  binding?: string; // e.g. 'name', 'rollNo', 'photo', 'school'
  staticValue?: string;
  fontSize?: number;
  fontWeight?: 'normal' | 'bold';
  color?: string;
  align?: 'left' | 'center' | 'right';
  bgColor?: string;
  borderColor?: string;
  borderRadius?: number;
}

export interface TemplateConfig {
  cardWidth: number;   // px
  cardHeight: number;  // px
  bgColor: string;
  elements: TemplateElement[];
}

export interface IdCardTemplate {
  id: string;
  schoolId: string;
  name: string;
  forRole: TemplateRole;
  configJson: TemplateConfig;
  createdAt: string;
  updatedAt: string;
}

export interface IdCardPrintJob {
  id: string;
  schoolId: string;
  templateId: string;
  filters: Record<string, string>;
  status: 'pending' | 'processing' | 'done' | 'failed';
  outputUrl?: string;
  generatedAt: string;
}

// ── API helpers ──────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface BulkImportResult {
  created: number;
  errors: Array<{ row: number; error: string }>;
}

export interface PhotoUploadResult {
  matched: number;
  unmatched: string[];
  matchedIds: string[];
}
