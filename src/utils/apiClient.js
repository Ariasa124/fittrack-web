const BASE_URL = 'https://localhost:7123/api'; 

export const apiClient = async (endpoint, options = {}) => {
  const token = localStorage.getItem('fittrack_token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = { ...options, headers };

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);

    if (response.status === 401) {
      localStorage.removeItem('fittrack_token');
      localStorage.removeItem('fittrack_user');
      window.location.href = '/login';
      throw new Error('Sesi Anda telah berakhir. Silakan login kembali.');
    }

    // Jika response kosong/tidak ada content (status 204)
    if (response.status === 204) return null;

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || 'Terjadi kesalahan pada sistem backend.');
    }

    return data;
  } catch (error) {
    throw new Error(error.message || 'Gagal terhubung ke server backend.');
  }
};