"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [role, setRole] = useState("siswa");
  const [identifier, setIdentifier] = useState(""); 
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const { data, error } = await supabase
      .from("siswa")
      .select("*")
      .eq("nis", identifier)
      .eq("password_siswa", password)
      .single();
    
    if (data) {
      // --- PERBAIKAN: MENYIMPAN NIS KE LOCALSTORAGE ---
      localStorage.setItem("nis_siswa", data.nis); 
      localStorage.setItem("nama_siswa", data.nama);
      localStorage.setItem("kelas_siswa", data.kelas);
      localStorage.setItem("siswa_id", data.id);
      // -----------------------------------------------

      if (role === "admin") {
        if (data.nis === "admin") {
          router.push("/admin/admin-dashboard");
        } else {
          alert("Maaf, akun ini bukan akun Administrator!");
        }
      } else {
        router.push("/siswa/dashboard-siswa");
      }
    } else {
      alert("NIS atau Password salah! Periksa kembali data Anda.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-purple-700 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-8 font-sans">Ujian Online SD</h2>
        
        <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
          <button 
            type="button"
            onClick={() => setRole("siswa")}
            className={`flex-1 py-2 rounded-md transition ${role === 'siswa' ? 'bg-white shadow text-blue-600 font-bold' : 'text-gray-500'}`}
          >Siswa</button>
          <button 
            type="button"
            onClick={() => setRole("admin")}
            className={`flex-1 py-2 rounded-md transition ${role === 'admin' ? 'bg-white shadow text-blue-600 font-bold' : 'text-gray-500'}`}
          >Admin</button>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {role === "admin" ? "Username Admin" : "NIS Siswa"}
            </label>
            <input 
              type="text" 
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-black"
              placeholder={role === "admin" ? "Masukkan username admin" : "Masukkan NIS"}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-black"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition shadow-lg">
            Masuk Sekarang
          </button>
        </form>
      </div>
    </div>
  );
}