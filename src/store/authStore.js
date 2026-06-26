import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  // 1. Ambil data login dari localStorage jika user pernah login sebelumnya
  token: localStorage.getItem('fittrack_token') || null,
  user: JSON.parse(localStorage.getItem('fittrack_user')) || null,
  isLoading: false,
  error: null,

  // 2. Aksi (Action) saat user berhasil Login
  setAuth: (token, user) => {
    localStorage.setItem('fittrack_token', token);
    localStorage.setItem('fittrack_user', JSON.stringify(user));
    set({ token, user, error: null });
  },

  // 3. Aksi saat user melakukan Logout
  clearAuth: () => {
    localStorage.removeItem('fittrack_token');
    localStorage.removeItem('fittrack_user');
    set({ token: null, user: null, error: null });
  },

  // 4. Pengatur status error dan loading
  setError: (errorMessage) => set({ error: errorMessage }),
  setLoading: (status) => set({ isLoading: status })
}));