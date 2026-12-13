import { handleLocalApi } from './localStore';

const TOKEN_KEY = 'campuscore_token';
const USER_KEY = 'campuscore_user';
const API_BASE_KEY = 'campuscore_api_base';
const THEME_KEY = 'campuscore_theme';
const MODE_KEY = 'campuscore_mode';

export function isNativeApp() {
  return typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.());
}

export function getApiBaseUrl() {
  return localStorage.getItem(API_BASE_KEY) || import.meta.env.VITE_API_BASE_URL || '';
}

export function normalizeServerUrl(url) {
  let cleaned = (url || '').trim().replace(/\/+$/, '');
  if (cleaned && !/^https?:\/\//i.test(cleaned)) {
    cleaned = `http://${cleaned}`;
  }
  return cleaned;
}

export function setApiBaseUrl(url) {
  const cleaned = normalizeServerUrl(url);
  if (cleaned) {
    localStorage.setItem(API_BASE_KEY, cleaned);
  } else {
    localStorage.removeItem(API_BASE_KEY);
  }
  return cleaned;
}

export function getConnectionMode() {
  const saved = localStorage.getItem(MODE_KEY);
  if (saved === 'standalone' || saved === 'live') return saved;
  if (isNativeApp() && !getApiBaseUrl()) return 'standalone';
  return 'live';
}

export function setConnectionMode(mode) {
  localStorage.setItem(MODE_KEY, mode === 'standalone' ? 'standalone' : 'live');
}

export async function testServerConnection(urlInput) {
  const base = normalizeServerUrl(urlInput);
  const target = base ? `${base}/api/health` : '/api/health';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(target, { signal: controller.signal });
    if (!res.ok) throw new Error(`Server returned HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Connection timed out. Ensure Spring Boot is running on port 8080 and firewall allows it.');
    }
    throw new Error('Cannot reach backend server. Check IP/port and Wi-Fi connection.');
  } finally {
    clearTimeout(timer);
  }
}

export function getStoredTheme() {
  return localStorage.getItem(THEME_KEY) || 'light';
}

export function setStoredTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAuthSession(data) {
  if (data.token) localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(
    USER_KEY,
    JSON.stringify({
      username: data.username,
      fullName: data.fullName,
      email: data.email,
      role: data.role,
    })
  );
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  if (getConnectionMode() === 'standalone' || (token && token.startsWith('local:'))) {
    return handleLocalApi(path, options);
  }

  const base = getApiBaseUrl();
  if (isNativeApp() && !base) {
    throw new Error('No backend server URL configured. Switch to Standalone Mobile Mode or enter your PC server URL.');
  }

  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let res;
  try {
    res = await fetch(`${base}${path}`, { ...options, headers });
  } catch {
    throw new Error(
      `Cannot reach backend (${base || 'same-origin'}). Start the Spring Boot server or switch to Standalone Mobile Mode.`
    );
  }

  if (res.status === 401 && !path.startsWith('/api/auth/login')) {
    clearAuthSession();
    throw new Error('Session expired. Please sign in again.');
  }

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.message) msg = errBody.message;
    } catch {
      // ignore parse failure
    }
    throw new Error(msg);
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return res.json();
  }
  return res;
}

async function downloadBlob(path, fallbackName) {
  const token = getStoredToken();
  const base = getApiBaseUrl();
  const res = await fetch(`${base}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    let msg = `Download failed (${res.status})`;
    try {
      const b = await res.json();
      if (b?.message) msg = b.message;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }
  const blob = await res.blob();
  const disposition = res.headers.get('content-disposition') || '';
  const match = /filename="?([^"]+)"?/i.exec(disposition);
  const fileName = match ? match[1] : fallbackName;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

// Auth & Account
export const loginApi = (username, password) =>
  apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });

export const fetchMe = () => apiRequest('/api/auth/me');

export async function logoutApi() {
  try {
    await apiRequest('/api/auth/logout', { method: 'POST' });
  } catch {
    // always clear client state
  } finally {
    clearAuthSession();
  }
}

export async function changePasswordApi(currentPassword, newPassword) {
  const res = await apiRequest('/api/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  if (res.token) localStorage.setItem(TOKEN_KEY, res.token);
  return res;
}

export async function updateProfileApi(payload) {
  const res = await apiRequest('/api/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  const stored = getStoredUser();
  if (stored && res.fullName) {
    localStorage.setItem(USER_KEY, JSON.stringify({ ...stored, fullName: res.fullName }));
  }
  return res;
}

// Dashboards
export const fetchRoleDashboard = (role) => apiRequest(`/api/dashboard/${role.toLowerCase()}`);

// Students & Faculty & Academics
export const fetchMyProfile = () => apiRequest('/api/students/me');
export const fetchStudents = (params = {}) => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== '' && v != null) qs.set(k, v);
  });
  return apiRequest(`/api/students?${qs.toString()}`);
};
export const createStudent = (payload) =>
  apiRequest('/api/students', { method: 'POST', body: JSON.stringify(payload) });
export const updateStudent = (id, payload) =>
  apiRequest(`/api/students/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteStudent = (id) => apiRequest(`/api/students/${id}`, { method: 'DELETE' });

export const fetchFaculty = (params = {}) => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== '' && v != null) qs.set(k, v);
  });
  return apiRequest(`/api/faculty?${qs.toString()}`);
};
export const createFaculty = (payload) =>
  apiRequest('/api/faculty', { method: 'POST', body: JSON.stringify(payload) });
export const updateFaculty = (id, payload) =>
  apiRequest(`/api/faculty/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteFaculty = (id) => apiRequest(`/api/faculty/${id}`, { method: 'DELETE' });

export const fetchDepartments = () => apiRequest('/api/departments');
export const createDepartment = (payload) =>
  apiRequest('/api/departments', { method: 'POST', body: JSON.stringify(payload) });
export const fetchSubjects = (departmentId) =>
  apiRequest(departmentId ? `/api/subjects?departmentId=${departmentId}` : '/api/subjects');
export const createSubject = (payload) =>
  apiRequest('/api/subjects', { method: 'POST', body: JSON.stringify(payload) });
export const updateSubject = (id, payload) =>
  apiRequest(`/api/subjects/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteSubject = (id) => apiRequest(`/api/subjects/${id}`, { method: 'DELETE' });

// Attendance
export const fetchStudentAttendance = () => apiRequest('/api/attendance/student');
export const fetchAttendanceSession = (subjectId, semester, section, date) =>
  apiRequest(`/api/attendance/session?subjectId=${subjectId}&semester=${semester}&section=${encodeURIComponent(section)}&date=${date}`);
export const saveAttendanceSession = (payload) =>
  apiRequest('/api/attendance/session', { method: 'POST', body: JSON.stringify(payload) });
export const fetchAttendanceHistory = (subjectId) =>
  apiRequest(`/api/attendance/history?subjectId=${subjectId}`);

// Marks
export const fetchStudentMarks = () => apiRequest('/api/marks/student');
export const fetchSubjectMarks = (subjectId, semester, section) =>
  apiRequest(`/api/marks/subject?subjectId=${subjectId}&semester=${semester}&section=${encodeURIComponent(section)}`);
export const saveSubjectMarks = (payload) =>
  apiRequest('/api/marks', { method: 'POST', body: JSON.stringify(payload) });

// Timetable
export const fetchTimetable = () => apiRequest('/api/timetable');
export const createTimetableEntry = (payload) =>
  apiRequest('/api/timetable', { method: 'POST', body: JSON.stringify(payload) });
export const updateTimetableEntry = (id, payload) =>
  apiRequest(`/api/timetable/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteTimetableEntry = (id) => apiRequest(`/api/timetable/${id}`, { method: 'DELETE' });

// Assignments
export const fetchAssignments = () => apiRequest('/api/assignments');
export const createAssignment = (payload) =>
  apiRequest('/api/assignments', { method: 'POST', body: JSON.stringify(payload) });
export const updateAssignment = (id, payload) =>
  apiRequest(`/api/assignments/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteAssignment = (id) => apiRequest(`/api/assignments/${id}`, { method: 'DELETE' });
export const submitAssignment = (id, formData) =>
  apiRequest(`/api/assignments/${id}/submit`, { method: 'POST', body: formData });
export const fetchAssignmentSubmissions = (id) => apiRequest(`/api/assignments/${id}/submissions`);
export const evaluateSubmission = (submissionId, payload) =>
  apiRequest(`/api/assignments/submissions/${submissionId}/evaluate`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
export const downloadSubmissionFile = (submissionId, fileName) =>
  downloadBlob(`/api/assignments/submissions/${submissionId}/file`, fileName || 'submission');

// Announcements
export const fetchAnnouncements = (category = 'ALL') =>
  apiRequest(`/api/announcements?category=${encodeURIComponent(category)}`);
export const createAnnouncement = (payload) =>
  apiRequest('/api/announcements', { method: 'POST', body: JSON.stringify(payload) });
export const updateAnnouncement = (id, payload) =>
  apiRequest(`/api/announcements/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteAnnouncement = (id) => apiRequest(`/api/announcements/${id}`, { method: 'DELETE' });

// Leave Requests
export const fetchLeaves = (status = 'ALL') =>
  apiRequest(`/api/leaves?status=${encodeURIComponent(status)}`);
export const applyLeave = (payload) =>
  apiRequest('/api/leaves', { method: 'POST', body: JSON.stringify(payload) });
export const reviewLeave = (id, payload) =>
  apiRequest(`/api/leaves/${id}/review`, { method: 'POST', body: JSON.stringify(payload) });
export const cancelLeave = (id) => apiRequest(`/api/leaves/${id}`, { method: 'DELETE' });

// Study Resources
export const fetchResources = (params = {}) => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== '' && v != null) qs.set(k, v);
  });
  return apiRequest(`/api/resources?${qs.toString()}`);
};
export const createResource = (formData) =>
  apiRequest('/api/resources', { method: 'POST', body: formData });
export const downloadResourceFile = (id, fileName) =>
  downloadBlob(`/api/resources/${id}/file`, fileName || 'resource');
export const deleteResource = (id) => apiRequest(`/api/resources/${id}`, { method: 'DELETE' });

// Java Lab
export const fetchJavaLabExperiments = () => apiRequest('/api/javalab/experiments');
export const toggleJavaLabExperiment = (number) =>
  apiRequest(`/api/javalab/experiments/${number}/toggle`, { method: 'POST' });
export const fetchAggregateLabProgress = () => apiRequest('/api/javalab/progress/aggregate');
export const runStreamsErpDemo = () => apiRequest('/api/javalab/streams-erp-demo');
export const runJdbcSchemaDemo = () => apiRequest('/api/javalab/jdbc-schema-demo');
export const runJavaSandbox = (code, stdin = '') =>
  apiRequest('/api/javalab/run', { method: 'POST', body: JSON.stringify({ code, stdin }) });
