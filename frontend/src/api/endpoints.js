import apiClient from './client';

export const authApi = {
  login: (data) => apiClient.post('/auth/login/', data),
  register: (data) => apiClient.post('/auth/register/', data),
  logout: (data) => apiClient.post('/auth/logout/', data),
  getCurrentUser: () => apiClient.get('/auth/me/'),
  updateCurrentUser: (data) => apiClient.patch('/auth/me/', data),
};

export const mentorsApi = {
  listMentors: (params) => apiClient.get('/mentors/', { params }),
  getMentor: (id) => apiClient.get(`/mentors/${id}/`),
  updateMe: (data) => apiClient.patch('/mentors/me/', data),
  updateSkills: (skills) => apiClient.put('/mentors/me/skills/', { skills }),
};

export const sessionTypesApi = {
  list: (params) => apiClient.get('/session-types/', { params }),
  create: (data) => apiClient.post('/session-types/', data),
  update: (id, data) => apiClient.patch(`/session-types/${id}/`, data),
  delete: (id) => apiClient.delete(`/session-types/${id}/`),
};

export const availabilityApi = {
  getSlots: (mentorId, params) => apiClient.get(`/mentors/${mentorId}/availability/`, { params }),
  getRules: () => apiClient.get('/availability/rules/'),
  createRule: (data) => apiClient.post('/availability/rules/', data),
  deleteRule: (id) => apiClient.delete(`/availability/rules/${id}/`),
  createException: (data) => apiClient.post('/availability/exceptions/', data),
};

export const bookingsApi = {
  create: (data) => apiClient.post('/bookings/', data),
  list: (params) => apiClient.get('/bookings/', { params }),
  get: (id) => apiClient.get(`/bookings/${id}/`),
  cancel: (id, reason) => apiClient.post(`/bookings/${id}/cancel/`, { reason }),
  complete: (id) => apiClient.post(`/bookings/${id}/complete/`),
  reschedule: (id, data) => apiClient.post(`/bookings/${id}/reschedule/`, data),
  getMeeting: (id) => apiClient.get(`/bookings/${id}/meeting/`),
};

export const scorecardsApi = {
  getForBooking: (bookingId) => apiClient.get(`/bookings/${bookingId}/scorecard/`),
  submit: (bookingId, data) => apiClient.post(`/bookings/${bookingId}/scorecard/`, data),
  update: (id, data) => apiClient.patch(`/scorecards/${id}/`, data),
};

export const notificationsApi = {
  list: () => apiClient.get('/notifications/'),
  markRead: (id) => apiClient.post(`/notifications/${id}/read/`),
};

export const adminApi = {
  getVerifications: () => apiClient.get('/admin/mentor-verifications/'),
  verifyMentor: (id, data) => apiClient.post(`/admin/mentors/${id}/verify/`, data),
  getReports: () => apiClient.get('/admin/reports/'),
};

