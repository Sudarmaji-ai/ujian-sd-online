"use client";
import React, { useState, useEffect } from "react";
import { Users, BookOpen, GraduationCap, ClipboardCheck, Trash2, AlertTriangle, RefreshCw } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AdminDashboard() {
  const [stats, setStats] = useState([
    { title: "Total Siswa", count: "0", icon: <Users size={30} />, color: "bg-blue-500", table: "siswa" },
    { title: "Bank Soal", count: "0", icon: <BookOpen size={30} />, color: "bg-purple-500", table: "soal" },
    { title: "Ujian Selesai", count: "0", icon: <ClipboardCheck size={30} />, color: "bg-green-500", table: "hasil_ujian" },
    { title: "Kategori Mapel", count: "0", icon: <GraduationCap size={30} />, color: "bg-orange-500", table: "kategori_mapel" },
  ]);

  // Fungsi untuk mengambil jumlah data secara otomatis dari Supabase
  const fetchStats = async () => {
    const updatedStats = await Promise.all(stats.map(async (stat) => {
      const { count, error } = await supabase
        .from(stat.table)
        .select('*', { count: 'exact', head: true });
      
      return { ...stat, count: error ? "0" : String(count) };
    }));
    setStats(updatedStats);
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // --- FUNGSI MANAJEMEN APLIKASI (HAPUS DATA) ---
  
  const handleResetLaporan = async () => {
    const confirm1 = confirm("PERINGATAN: Anda akan menghapus SELURUH laporan nilai siswa.");
    if (confirm1) {
      const confirm2 = confirm("APAKAH ANDA YAKIN? Data yang dihapus tidak bisa dikembalikan.");
      if (confirm2) {
        // Trik Supabase untuk hapus semua data: delete dengan filter yang pasti benar
        const { error } = await supabase
          .from("hasil_ujian")
          .delete()
          .neq("id", "00000000-0000-0000-0000-000000000000"); 

        if (!error) {
          alert("Berhasil! Semua laporan nilai telah dihapus.");
          fetchStats();
        } else {
          alert("Gagal menghapus: " + error.message);
        }
      }
    }
  };

  const handleResetSoal = async () => {
    const confirm1 = confirm("PERINGATAN: Anda akan menghapus SELURUH bank soal.");
    if (confirm1) {
      const confirm2 = confirm("BENAR-BENAR YAKIN? Semua soal di semua mata pelajaran akan hilang.");
      if (confirm2) {
        const { error } = await supabase
          .from("soal")
          .delete()
          .neq("id", 0);

        if (!error) {
          alert("Berhasil! Semua bank soal telah dihapus.");
          fetchStats();
        } else {
          alert("Gagal menghapus: " + error.message);
        }
      }
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Ringkasan Panel Instrumen</h2>
          <p className="text-gray-500">Selamat datang kembali, Administrator.</p>
        </div>
        <button 
          onClick={fetchStats}
          className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-800 transition"
        >
          <RefreshCw size={16} /> Segarkan Data
        </button>
      </div>

      {/* Grid Statistik */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
            <div className={`${stat.color} p-4 rounded-xl text-white`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-800">{stat.count}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-r-xl shadow-sm">
        <h3 className="font-bold text-blue-800 mb-2">Langkah Selanjutnya:</h3>
        <p className="text-blue-700 text-sm italic">Silakan gunakan menu di samping untuk mengelola data siswa, bank soal, atau melihat hasil ujian yang masuk secara real-time.</p>
      </div>

      {/* --- BAGIAN MANAJEMEN APLIKASI (ZONA BAHAYA) --- */}
      <div className="mt-12">
        <div className="flex items-center gap-2 mb-4 text-red-600">
          <AlertTriangle size={24} />
          <h3 className="text-xl font-bold uppercase tracking-wide">Manajemen Aplikasi (Zona Bahaya)</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Box Hapus Laporan */}
          <div className="bg-white border-2 border-red-50 p-6 rounded-2xl flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-gray-800 text-lg mb-1">Kosongkan Laporan Nilai</h4>
              <p className="text-gray-500 text-sm mb-4">Menghapus seluruh riwayat hasil ujian dari semua siswa. Cocok dilakukan sebelum memulai ujian baru.</p>
            </div>
            <button 
              onClick={handleResetLaporan}
              className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white font-bold py-3 rounded-xl transition-all border border-red-200 shadow-sm"
            >
              <Trash2 size={18} /> HAPUS SEMUA HASIL UJIAN
            </button>
          </div>

          {/* Box Hapus Soal */}
          <div className="bg-white border-2 border-red-50 p-6 rounded-2xl flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-gray-800 text-lg mb-1">Kosongkan Bank Soal</h4>
              <p className="text-gray-500 text-sm mb-4">Menghapus seluruh soal ujian di semua mata pelajaran. Pastikan Anda memiliki cadangan soal!</p>
            </div>
            <button 
              onClick={handleResetSoal}
              className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white font-bold py-3 rounded-xl transition-all border border-red-200 shadow-sm"
            >
              <Trash2 size={18} /> HAPUS SEMUA BANK SOAL
            </button>
          </div>
        </div>
        
        <div className="mt-4 p-4 bg-gray-100 rounded-xl">
          <p className="text-xs text-gray-500 text-center uppercase font-bold tracking-widest">
            Tindakan di atas bersifat permanen dan tidak dapat dibatalkan.
          </p>
        </div>
      </div>
    </div>
  );
}