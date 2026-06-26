import React, { useState, useEffect } from 'react';

export default function Dashboard() {
  const [programs, setPrograms] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  // --- State Tambahan untuk Fitur Gerakan (Exercises) ---
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [isExerciseModalOpen, setIsExerciseModalOpen] = useState(false);
  const [exerciseData, setExerciseData] = useState({
    name: '',
    sets: 3,
    reps: 12
  });

  // --- Base URL API ---
  const baseUrl = 'http://localhost:5123/api/Programs';
  const exerciseUrl = 'http://localhost:5123/api/Exercises';

  // Form State untuk Program
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    durationWeeks: 4
  });

  // 1. AMBIL DATA PROGRAM & GERAKAN (GET)
  const fetchPrograms = async () => {
    try {
      const response = await fetch(baseUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setPrograms(data);
      }
    } catch (error) {
      console.error("Gagal mengambil data:", error);
    }
  };

  useEffect(() => {
    fetchPrograms();
  }, []);

  // 2. TANGANI INPUT FORM PROGRAM
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Open Modal untuk Tambah Program Baru
  const handleOpenCreate = () => {
    setFormData({ name: '', description: '', durationWeeks: 4 });
    setIsEditing(false);
    setIsOpen(true);
  };

  // Open Modal untuk Edit Program (Set Data Lama)
  const handleOpenEdit = (program) => {
    setFormData({
      name: program.name,
      description: program.description,
      durationWeeks: program.durationWeeks
    });
    setCurrentId(program.id);
    setIsEditing(true);
    setIsOpen(true);
  };

  // 3. SIMPAN DATA PROGRAM (POST / PUT)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const url = isEditing ? `${baseUrl}/${currentId}` : baseUrl;
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          id: isEditing ? currentId : 0, 
          ...formData,
          durationWeeks: parseInt(formData.durationWeeks)
        })
      });

      if (response.ok) {
        setIsOpen(false);
        fetchPrograms(); 
      } else {
        alert("Terjadi kesalahan saat menyimpan data.");
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // 4. HAPUS DATA PROGRAM (DELETE)
  const handleDelete = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus program latihan ini?")) {
      try {
        const response = await fetch(`${baseUrl}/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        if (response.ok) {
          fetchPrograms(); 
        } else {
          alert("Gagal menghapus data.");
        }
      } catch (error) {
        console.error("Error:", error);
      }
    }
  };

  // --- 5. SIMPAN DATA GERAKAN BARU (POST EXERCISE) ---
  const handleExerciseSubmit = async (e) => {
    e.preventDefault();
    if (!exerciseData.name) return;
    setLoading(true);

    try {
      const response = await fetch(exerciseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          id: 0,
          name: exerciseData.name,
          sets: parseInt(exerciseData.sets),
          reps: parseInt(exerciseData.reps),
          workoutProgramId: selectedProgram.id // Mengunci relasi ke program terkait
        })
      });

      if (response.ok) {
        setExerciseData({ name: '', sets: 3, reps: 12 });
        setIsExerciseModalOpen(false);
        fetchPrograms(); // Refresh data utama agar jumlah gerakan ter-update
      } else {
        alert("Gagal menyimpan gerakan latihan.");
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Manajemen Program</h1>
            <p className="text-sm text-gray-500 mt-1">Kelola program latihan kebugaran untuk client Anda.</p>
          </div>
          <button 
            onClick={handleOpenCreate}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-md transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2 cursor-pointer"
          >
            <span className="text-xl">+</span> Tambah Program
          </button>
        </div>

        {/* Tabel Data */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-600 text-sm font-semibold">
                <th className="p-4 pl-6">Nama Program</th>
                <th className="p-4">Deskripsi</th>
                <th className="p-4">Durasi</th>
                <th className="p-4 pr-6 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-gray-700 text-sm">
              {programs.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-gray-400 italic">Belum ada program latihan tersedia.</td>
                </tr>
              ) : (
                programs.map((program) => (
                  <tr key={program.id} className="hover:bg-gray-50/50 transition-colors duration-150">
                    <td className="p-4 pl-6">
                      <div className="font-semibold text-gray-900">{program.name}</div>
                      {/* Render Badge List Gerakan Mini di bawah nama program */}
                      {program.exercises && program.exercises.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5 max-w-xs">
                          {program.exercises.map((ex) => (
                            <span key={ex.id} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-medium border border-slate-200">
                              {ex.name} ({ex.sets}x{ex.reps})
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="p-4 text-gray-500 max-w-xs truncate">{program.description || '-'}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium">
                        {program.durationWeeks} Minggu
                      </span>
                    </td>
                    <td className="p-4 pr-6 text-center space-x-1">
                      <button 
                        onClick={() => {
                          setSelectedProgram(program);
                          setIsExerciseModalOpen(true);
                        }}
                        className="text-indigo-600 hover:text-indigo-700 font-semibold px-2.5 py-1.5 rounded-lg hover:bg-indigo-50 transition-all duration-150 cursor-pointer text-xs"
                      >
                        ⚙️ Gerakan ({program.exercises ? program.exercises.length : 0})
                      </button>
                      <button 
                        onClick={() => handleOpenEdit(program)}
                        className="text-amber-600 hover:text-amber-700 font-medium px-2.5 py-1.5 rounded-lg hover:bg-amber-50 transition-all duration-150 cursor-pointer text-xs"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(program.id)}
                        className="text-rose-600 hover:text-rose-700 font-medium px-2.5 py-1.5 rounded-lg hover:bg-rose-50 transition-all duration-150 cursor-pointer text-xs"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* MODAL 1: Pop-up Form Program */}
        {isOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 max-w-md w-full overflow-hidden p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                {isEditing ? '📝 Edit Program Latihan' : '🏋️‍♂️ Tambah Program Baru'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">Nama Program</label>
                  <input 
                    type="text" name="name" value={formData.name} onChange={handleChange} required
                    placeholder="Contoh: Fat Loss Pemula"
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">Deskripsi</label>
                  <textarea 
                    name="description" value={formData.description || ''} onChange={handleChange} rows="3"
                    placeholder="Masukkan detail panduan latihan..."
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm resize-none text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">Durasi (Minggu)</label>
                  <input 
                    type="number" name="durationWeeks" value={formData.durationWeeks} onChange={handleChange} required min="1"
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm text-slate-800"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 mt-6">
                  <button 
                    type="button" onClick={() => setIsOpen(false)}
                    className="px-4 py-2 border border-gray-200 rounded-xl text-gray-600 font-medium hover:bg-gray-50 text-sm transition-all cursor-pointer"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit" disabled={loading}
                    className="px-5 py-2 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 text-sm shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? 'Menyimpan...' : 'Simpan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 2: Pop-up Tambah Gerakan Latihan (Exercise) */}
        {isExerciseModalOpen && selectedProgram && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 max-w-md w-full p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-1">🏋️‍♂️ Kelola Gerakan</h2>
              <p className="text-xs text-gray-500 mb-4">
                Menambahkan gerakan ke program: <strong className="text-indigo-600">{selectedProgram.name}</strong>
              </p>
              
              <form onSubmit={handleExerciseSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">Nama Gerakan</label>
                  <input 
                    type="text" required placeholder="Contoh: Push Up, Dumbbell Curl"
                    value={exerciseData.name} 
                    onChange={(e) => setExerciseData({...exerciseData, name: e.target.value})}
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-sm text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">Jumlah Sets</label>
                    <input 
                      type="number" required min="1"
                      value={exerciseData.sets} 
                      onChange={(e) => setExerciseData({...exerciseData, sets: e.target.value})}
                      className="w-full px-3.5 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-sm text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">Repetisi (Reps)</label>
                    <input 
                      type="number" required min="1"
                      value={exerciseData.reps} 
                      onChange={(e) => setExerciseData({...exerciseData, reps: e.target.value})}
                      className="w-full px-3.5 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-sm text-slate-800"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 mt-6">
                  <button 
                    type="button" onClick={() => setIsExerciseModalOpen(false)}
                    className="px-4 py-2 border border-gray-200 rounded-xl text-gray-600 font-medium hover:bg-gray-50 text-sm cursor-pointer"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit" disabled={loading}
                    className="px-5 py-2 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 text-sm shadow-sm disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? 'Menyimpan...' : 'Simpan Gerakan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}