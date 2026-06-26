import React, { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard'; 
import Login from './pages/Login';         

function App() {
  // Mengambil token langsung dari localStorage saat pertama kali aplikasi dimuat
  const [token, setToken] = useState(localStorage.getItem('token') || null);

  // Fungsi yang dipanggil ketika Login sukses dari halaman Login.jsx
  const handleLoginSuccess = (userToken, coachName) => {
    localStorage.setItem('token', userToken);
    if (coachName) {
      localStorage.setItem('coachName', coachName);
    }
    setToken(userToken); // Mengubah state token agar aplikasi otomatis masuk ke Dashboard
  };

  // Fungsi untuk membersihkan session saat Coach keluar
  const handleLogout = () => {
    localStorage.clear();
    setToken(null); // Mengosongkan token kembali ke null agar otomatis terkunci ke halaman Login
  };

  return (
    <div>
      {token ? (
        <>
          {/* NAVBAR ATAS: Hanya muncul jika Coach sudah sukses Login */}
          <div className="bg-white border-b border-gray-100 px-6 py-3 flex justify-between items-center">
            <span className="text-sm text-gray-600 font-medium">
              Halo, Coach <strong>{localStorage.getItem('coachName') || 'Admin'}</strong> 👋
            </span>
            <button 
              onClick={handleLogout}
              className="text-xs font-semibold text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
            >
              Keluar (Logout)
            </button>
          </div>
          
          {/* HALAMAN UTAMA: Kita oper token JWT ini ke dalam Dashboard & WorkoutCreator */}
          <Dashboard token={token} />
        </>
      ) : (
        // HALAMAN LOGIN: Jika token kosong, paksa Coach untuk login terlebih dahulu
        <Login onLoginSuccess={handleLoginSuccess} />
      )}
    </div>
  );
}

export default App;