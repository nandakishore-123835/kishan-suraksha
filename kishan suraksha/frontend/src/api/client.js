const API = '/api';

function getToken() {
  return localStorage.getItem('kisan_token');
}

export async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(API + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

export const auth = {
  login: (phone, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ phone, password }) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
};

export const farmer = {
  profile: () => request('/farmer/profile'),
  farms: () => request('/farmer/farms'),
  addFarm: (body) => request('/farmer/farms', { method: 'POST', body: JSON.stringify(body) }),
  crops: () => request('/farmer/crops'),
  addCrop: (body) => request('/farmer/crops', { method: 'POST', body: JSON.stringify(body) }),
};

export const alerts = {
  list: () => request('/alerts'),
  sendSOS: (body) => request('/alerts/sos', { method: 'POST', body: JSON.stringify(body) }),
};

export const weather = {
  get: (lat, lng) => request(lat && lng ? `/weather?lat=${lat}&lng=${lng}` : '/weather'),
};

export const schemes = {
  list: () => request('/schemes'),
  get: (id) => request(`/schemes/${id}`),
};

export const admin = {
  farmers: () => request('/admin/farmers'),
  sos: () => request('/admin/sos'),
  updateSOS: (id, status) => request(`/admin/sos/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  publishAlert: (body) => request('/admin/alerts', { method: 'POST', body: JSON.stringify(body) }),
  analyticsCrops: () => request('/admin/analytics/crops'),
};
