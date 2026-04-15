import axios from 'axios';
import Cookies from 'js-cookie';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = Cookies.get('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      Cookies.remove('token');
      if (typeof window !== 'undefined') window.location.href = '/auth/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: { email: string; password: string; first_name: string; last_name: string; phone?: string }) =>
    api.post('/api/auth/register', data),
  login: (email: string, password: string) =>
    api.post('/api/auth/login', { email, password }),
  me: () => api.get('/api/auth/me'),
  updateMe: (data: Partial<{ first_name: string; last_name: string; phone: string; bio: string }>) =>
    api.put('/api/auth/me', data),
};

// ── Courses ───────────────────────────────────────────────────────────────────
export const coursesApi = {
  list: (params?: { category?: string; level?: string; featured?: boolean; search?: string }) =>
    api.get('/api/courses', { params }),
  get: (id: number) => api.get(`/api/courses/${id}`),
  getModules: (id: number) => api.get(`/api/courses/${id}/modules`),
  create: (data: object) => api.post('/api/courses', data),
  update: (id: number, data: object) => api.put(`/api/courses/${id}`, data),
  delete: (id: number) => api.delete(`/api/courses/${id}`),
  addModule: (courseId: number, data: object) => api.post(`/api/courses/${courseId}/modules`, data),
};

// ── Enrollments ───────────────────────────────────────────────────────────────
export const enrollmentsApi = {
  enroll: (courseId: number) => api.post(`/api/enrollments/${courseId}`),
  myEnrollments: () => api.get('/api/enrollments/my'),
  getProgress: (courseId: number) => api.get(`/api/enrollments/${courseId}/progress`),
  completeModule: (courseId: number, moduleId: number) =>
    api.post(`/api/enrollments/${courseId}/modules/${moduleId}/complete`),
  moduleProgress: (courseId: number) => api.get(`/api/enrollments/${courseId}/modules/progress`),
};

// ── Assessments ───────────────────────────────────────────────────────────────
export const assessmentsApi = {
  getCourseAssessments: (courseId: number) => api.get(`/api/assessments/course/${courseId}`),
  get: (id: number) => api.get(`/api/assessments/${id}`),
  getQuestions: (id: number) => api.get(`/api/assessments/${id}/questions`),
  startAttempt: (id: number) => api.post(`/api/assessments/${id}/attempt`),
  submit: (id: number, answers: { question_id: number; answer: string }[]) =>
    api.post(`/api/assessments/${id}/submit`, { answers }),
  myAttempts: () => api.get('/api/assessments/my/attempts'),
};

// ── Certificates ──────────────────────────────────────────────────────────────
export const certificatesApi = {
  myCertificates: () => api.get('/api/certificates/my'),
  issue: (courseId: number) => api.post(`/api/certificates/issue/${courseId}`),
  verify: (certNumber: string) => api.get(`/api/certificates/verify/${certNumber}`),
  get: (id: number) => api.get(`/api/certificates/${id}`),
};

// ── Jobs ──────────────────────────────────────────────────────────────────────
export const jobsApi = {
  list: (params?: { job_type?: string; location?: string }) => api.get('/api/jobs', { params }),
  get: (id: number) => api.get(`/api/jobs/${id}`),
  create: (data: object) => api.post('/api/jobs', data),
  update: (id: number, data: object) => api.put(`/api/jobs/${id}`, data),
  delete: (id: number) => api.delete(`/api/jobs/${id}`),
};

// ── Admin ──────────────────────────────────────────────────────────────────────
export const adminApi = {
  stats: () => api.get('/api/admin/stats'),
  users: () => api.get('/api/admin/users'),
  updateUserRole: (id: number, role: string) => api.put(`/api/admin/users/${id}/role?role=${role}`),
  toggleUserActive: (id: number) => api.put(`/api/admin/users/${id}/toggle-active`),
  enrollments: (courseId?: number) => api.get('/api/admin/enrollments', { params: courseId ? { course_id: courseId } : {} }),
  certificates: () => api.get('/api/admin/certificates'),
};

export default api;
