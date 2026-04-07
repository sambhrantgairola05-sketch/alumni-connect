const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('ac_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data as T;
}

const get = <T>(path: string) => request<T>(path, { method: 'GET' });
const post = <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) });
const put = <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body: JSON.stringify(body) });
const del = <T>(path: string) => request<T>(path, { method: 'DELETE' });

// Auth
export const authApi = {
  register: (data: { fullName: string; email: string; password: string }) => post<AuthResponse>('/auth/register', data),
  login: (data: { email: string; password: string }) => post<AuthResponse>('/auth/login', data),
  forgotPassword: (email: string) => post<{ message: string }>('/auth/forgot-password', { email }),
  resetPassword: (data: { token: string; password: string }) => post<AuthResponse>('/auth/reset-password', data),
};

// Users
export const usersApi = {
  getMe: () => get<User>('/users/me'),
  updateMe: (data: Partial<User>) => put<User>('/users/me', data),
  getDirectory: (params: Record<string, string | number>) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return get<DirectoryResponse>(`/users/directory?${qs}`);
  },
  getById: (id: string) => get<User>(`/users/${id}`),
};

// Events
export const eventsApi = {
  getAll: (approved?: boolean) => get<Event[]>(`/events${approved !== undefined ? `?approved=${approved}` : ''}`),
  create: (data: Partial<Event>) => post<Event>('/events', data),
  update: (id: string, data: Partial<Event>) => put<Event>(`/events/${id}`, data),
  rsvp: (id: string) => post<{ attending: boolean; attendees: string[] }>(`/events/${id}/rsvp`),
  approve: (id: string) => put<Event>(`/events/${id}/approve`),
  delete: (id: string) => del<{ message: string }>(`/events/${id}`),
};

// Jobs
export const jobsApi = {
  getAll: (params?: Record<string, string>) => {
    const qs = params ? `?${new URLSearchParams(params).toString()}` : '';
    return get<Job[]>(`/jobs${qs}`);
  },
  create: (data: Partial<Job>) => post<Job>('/jobs', data),
  update: (id: string, data: Partial<Job>) => put<Job>(`/jobs/${id}`, data),
  approve: (id: string) => put<Job>(`/jobs/${id}/approve`),
  delete: (id: string) => del<{ message: string }>(`/jobs/${id}`),
};

// Connections
export const connectionsApi = {
  getMy: () => get<Connection[]>('/connections/my'),
  request: (userId: string) => post<Connection>(`/connections/request/${userId}`),
  accept: (id: string) => put<Connection>(`/connections/${id}/accept`),
  reject: (id: string) => put<{ message: string }>(`/connections/${id}/reject`),
};

// Messages
export const messagesApi = {
  getConversations: () => get<Conversation[]>('/messages/conversations'),
  getThread: (userId: string) => get<Message[]>(`/messages/${userId}`),
  send: (userId: string, content: string) => post<Message>(`/messages/${userId}`, { content }),
  delete: (msgId: string) => del<{ message: string }>(`/messages/${msgId}`),
};

// Announcements
export const announcementsApi = {
  getAll: () => get<Announcement[]>('/announcements'),
  create: (data: { title: string; content: string }) => post<Announcement>('/announcements', data),
  update: (id: string, data: { title: string; content: string }) => put<Announcement>(`/announcements/${id}`, data),
  delete: (id: string) => del<{ message: string }>(`/announcements/${id}`),
};

// Admin
export const adminApi = {
  getStats: () => get<AdminStats>('/admin/stats'),
  getUsers: () => get<User[]>('/admin/users'),
  updateRole: (id: string, role: 'alumni' | 'admin') => put<User>(`/admin/users/${id}/role`, { role }),
  getPendingJobs: () => get<Job[]>('/admin/jobs/pending'),
  getPendingEvents: () => get<Event[]>('/admin/events/pending'),
};

// Types
export interface AuthResponse {
  token: string;
  user: { id: string; fullName: string; email: string; role: string; avatarUrl?: string };
}
export interface User {
  _id: string;
  fullName: string;
  email: string;
  role: 'alumni' | 'admin';
  graduationYear?: number;
  department?: string;
  degree?: string;
  currentCompany?: string;
  jobTitle?: string;
  location?: string;
  bio?: string;
  linkedinUrl?: string;
  avatarUrl?: string;
  isPublic?: boolean;
  createdAt?: string;
}
export interface DirectoryResponse {
  users: User[];
  total: number;
  page: number;
  totalPages: number;
}
export interface Event {
  _id: string;
  title: string;
  description?: string;
  eventDate: string;
  location?: string;
  bannerUrl?: string;
  createdBy: { _id: string; fullName: string; avatarUrl?: string };
  approved: boolean;
  attendees: string[];
  createdAt: string;
}
export interface Job {
  _id: string;
  title: string;
  company: string;
  location?: string;
  type?: string;
  description?: string;
  applyLink?: string;
  postedBy: { _id: string; fullName: string; avatarUrl?: string };
  approved: boolean;
  createdAt: string;
}
export interface Connection {
  _id: string;
  requester: User;
  recipient: User;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}
export interface Message {
  _id: string;
  sender: string;
  recipient: string;
  content: string;
  read: boolean;
  createdAt: string;
}
export interface Conversation {
  userId: string;
  fullName: string;
  avatarUrl?: string;
  jobTitle?: string;
  lastMessage: Message;
  unread: number;
}
export interface Announcement {
  _id: string;
  title: string;
  content: string;
  createdBy: { _id: string; fullName: string; avatarUrl?: string };
  createdAt: string;
}
export interface AdminStats {
  totalAlumni: number;
  totalEvents: number;
  totalJobs: number;
  pendingJobs: number;
  pendingEvents: number;
  recentUsers: User[];
  chartData: { month: string; registrations: number }[];
}
