import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // <-- 1. Ambil navigasi router

export default function WorkoutCreator() {
  const navigate = useNavigate(); // <-- 2. Inisialisasi fungsi navigasi

  // State Utama Form (Disesuaikan dengan model .NET)
  const [id, setId] = useState(null); // Untuk mode Edit
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [durationWeeks, setDurationWeeks] = useState('');
  
  // State Data & UI
  const [programs, setPrograms] = useState([]);
  const [message, setMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // Alamat API .NET 10 Anda
  const baseUrl = 'http://localhost:5123/api/Programs';

  // Ambil token JWT dari localStorage browser
  const token = localStorage.getItem('token');

  // --- 3. SATPAM OTOMATIS (ROUTE GUARD) ---
  useEffect(() => {
    if (!token) {
      // Jika ketahuan tidak punya token, tendang langsung ke login seketika
      navigate('/login', { replace: true });
    }
  }, [token, navigate]);

  // 4. READ: Mengambil daftar program dari .NET (Dengan Proteksi Token)
  const fetchPrograms = async () => {
    if (!token) return; // Jika tidak ada token, batalkan request API

    try {
      const res = await fetch(baseUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
      if (res.ok) {
        const data = await res.json();
        setPrograms(data);
      } else if (res.status === 401) {
        console.error("Sesi telah berakhir atau token tidak valid.");
        localStorage.removeItem('token'); // Bersihkan token rusak/expired
        navigate('/login', { replace: true }); // Tendang ke login jika token palsu
      }
    } catch (err) {
      console.error("Gagal mengambil data dari .NET:", err);
    }
  };

  useEffect(() => {
    fetchPrograms();
  }, []);

  // 5. CREATE & UPDATE: Fungsi Simpan Data (Dengan Proteksi Token)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !durationWeeks) return;

    const programPayload = {
      id: isEditing ? id : 0,
      name: name,
      description: description,
      durationWeeks: parseInt(durationWeeks)
    };

    const url = isEditing ? `${baseUrl}/${id}` : baseUrl;
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(programPayload)
      });

      if (response.ok) {
        setMessage(isEditing ? '🎉 Program berhasil diperbarui!' : '🎉 Program berhasil ditambahkan!');
        resetForm();
        fetchPrograms(); 
        setTimeout(() => setMessage(''), 3000);
      } else if (response.status === 401) {
        navigate('/login', { replace: true });
      } else {
        setMessage('❌ Gagal memproses data ke server. Periksa konsol.');
      }
    } catch (error) {
      setMessage('❌ Tidak dapat terhubung ke server .NET.');
    }
  };

  // 6. DELETE: Fungsi Hapus Data (Dengan Proteksi Token)
  const handleDelete = async (programId) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus program ini?')) return;

    try {
      const response = await fetch(`${baseUrl}/${programId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });

      if (response.ok) {
        setMessage('🗑️ Program berhasil dihapus.');
        fetchPrograms();
        setTimeout(() => setMessage(''), 3000);
      } else if (response.status === 401) {
        navigate('/login', { replace: true });
      } else {
        setMessage('❌ Gagal menghapus program.');
      }
    } catch (error) {
      setMessage('❌ Terjadi kesalahan jaringan.');
    }
  };

  // Mengisi form dengan data lama saat tombol Edit diklik
  const startEdit = (program) => {
    setIsEditing(true);
    setId(program.id);
    setName(program.name);
    setDescription(program.description || '');
    setDurationWeeks(program.durationWeeks.toString());
  };

  // Mereset form kembali kosong
  const resetForm = () => {
    setIsEditing(false);
    setId(null);
    setName('');
    setDescription('');
    setDurationWeeks('');
  };

  // Jika token belum diperiksa, jangan render UI terlebih dahulu demi keamanan
  if (!token) return null;

  return (
    <div className="max-w-6xl mx-auto p-6 bg-slate-50 min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* KIRI: FORM INPUT */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit">
          <h2 className="text-xl font-semibold text-slate-700 mb-4">
            {isEditing ? '📝 Edit Program Latihan' : '🚀 Buat Program Baru'}
          </h2>
          
          {message && (
            <div className={`p-3 rounded-lg mb-4 text-sm font-medium ${message.includes('🎉') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Nama Program</label>
              <input 
                type="text" 
                placeholder="Misal: Fat Loss, Muscle Building" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Deskripsi Program</label>
              <textarea 
                placeholder="Jelaskan detail gerakan atau target latihan..." 
                value={description} 
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 h-24 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Durasi (Minggu)</label>
              <input 
                type="number" 
                placeholder="Misal: 4, 8, 12" 
                value={durationWeeks} 
                onChange={(e) => setDurationWeeks(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                required
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button 
                type="submit" 
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-xl transition duration-200 cursor-pointer text-center"
              >
                {isEditing ? 'Perbarui Program' : 'Simpan Program'}
              </button>
              
              {isEditing && (
                <button 
                  type="button" 
                  onClick={resetForm}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium rounded-xl transition duration-200 cursor-pointer"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* KANAN: TABEL MANAJEMEN PROGRAM */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-semibold text-slate-700 mb-4">Manajemen Daftar Program (PostgreSQL)</h2>
          
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 text-sm">
                  <th className="pb-3 font-semibold">Program</th>
                  <th className="pb-3 font-semibold">Durasi</th>
                  <th className="pb-3 font-semibold text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {programs.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="py-8 text-center text-slate-400 text-sm italic">
                      Belum ada data program latihan di database.
                    </td>
                  </tr>
                ) : (
                  programs.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition">
                      <td className="py-4 pr-3">
                        <div className="font-semibold text-slate-800 text-sm">{p.name}</div>
                        <div className="text-xs text-slate-400 line-clamp-1 mt-0.5">{p.description || 'Tidak ada deskripsi.'}</div>
                      </td>
                      <td className="py-4 text-sm text-slate-600 font-medium">
                        {p.durationWeeks} Minggu
                      </td>
                      <td className="py-4 text-center">
                        <div className="flex justify-center gap-2">
                          <button 
                            onClick={() => startEdit(p)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                            title="Edit"
                          >
                            ✏️
                          </button>
                          <button 
                            onClick={() => handleDelete(p.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                            title="Hapus"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}