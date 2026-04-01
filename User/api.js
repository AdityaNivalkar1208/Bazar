const API = 'http://localhost:5000/api';

const headers = () => ({
  'Content-Type': 'application/json',
  ...(localStorage.getItem('token')
    ? { Authorization: `Bearer ${localStorage.getItem('token')}` }
    : {}),
});

const api = {
  // Auth
  register: (data) =>
    fetch(`${API}/auth/register`, { method:'POST', headers:headers(), body:JSON.stringify(data) }).then(r=>r.json()),

  login: (data) =>
    fetch(`${API}/auth/login`, { method:'POST', headers:headers(), body:JSON.stringify(data) }).then(r=>r.json()),

  // Cart
  getCart: () =>
    fetch(`${API}/cart`, { headers:headers() }).then(r=>r.json()),

  syncCart: (items) =>
    fetch(`${API}/cart`, { method:'PUT', headers:headers(), body:JSON.stringify({ items }) }).then(r=>r.json()),

  clearCart: () =>
    fetch(`${API}/cart`, { method:'DELETE', headers:headers() }).then(r=>r.json()),

  // Orders
  placeOrder: (data) =>
    fetch(`${API}/orders`, { method:'POST', headers:headers(), body:JSON.stringify(data) }).then(r=>r.json()),

  getOrders: () =>
    fetch(`${API}/orders`, { headers:headers() }).then(r=>r.json()),

  trackOrder: (id) =>
    fetch(`${API}/orders/${id}`, { headers:headers() }).then(r=>r.json()),

  // Profile
  getProfile: () =>
    fetch(`${API}/profile/me`, { headers:headers() }).then(r=>r.json()),

  saveAddress: (address) =>
    fetch(`${API}/profile/address`, { method:'PUT', headers:headers(), body:JSON.stringify({ address }) }).then(r=>r.json()),
};