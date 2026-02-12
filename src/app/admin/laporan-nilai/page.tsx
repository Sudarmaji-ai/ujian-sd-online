"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Printer, RefreshCw, Search, GraduationCap, Calendar, User } from "lucide-react";

export default function LaporanNilaiPage() {
  const [laporan, setLaporan] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchNilai();
  }, []);

  const fetchNilai = async () => {
    setLoading(true);
    // PERBAIKAN: Mengambil data hasil_ujian sekaligus join ke tabel siswa (fallback)
    const { data, error } = await supabase
      .from("hasil_ujian")
      .select(`
        *,
        siswa (nama, kelas)
      `)
      .order("tanggal_pengerjaan", { ascending: false });
    
    if (!error) setLaporan(data);
    setLoading(false);
  };

  const handlePrint = () => {
    window.print();
  };

  // Logika Pencarian yang mencakup nama dan kelas dari dua sumber data
  const filteredLaporan = laporan.filter((item) => {
    const nama = (item.nama_siswa || item.siswa?.nama || "").toLowerCase();
    const kelas = (item.kelas || item.siswa?.kelas || "").toLowerCase();
    const mapel = (item.mata_pelajaran || "").toLowerCase();
    const search = searchTerm.toLowerCase();

    return nama.includes(search) || kelas.includes(search) || mapel.includes(search);
  });

  return (
    <div className="space-y-6 p-4 md:p-0">
      {/* HEADER & ACTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Laporan Hasil Ujian</h2>
          <p className="text-gray-500">Rekapitulasi nilai siswa berdasarkan hasil pengerjaan ujian online.</p>
        </div>
        
        <div className="flex gap-3 print:hidden">
          <button 
            onClick={fetchNilai}
            className="flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-4 py-2.5 rounded-xl font-semibold transition shadow-sm active:scale-95"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl font-bold transition shadow-lg active:scale-95 shadow-green-200"
          >
            <Printer size={20} /> Cetak Laporan
          </button>
        </div>
      </div>

      {/* FILTER SEARCH */}
      <div className="relative max-w-md print:hidden">
        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
        <input 
          type="text" 
          placeholder="Cari nama, kelas, atau mapel..."
          className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition shadow-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* TABEL LAPORAN */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden print:border-none print:shadow-none">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100 print:bg-gray-100">
              <tr>
                <th className="p-4 font-bold text-gray-600 text-sm uppercase tracking-wider">Tanggal</th>
                <th className="p-4 font-bold text-gray-600 text-sm uppercase tracking-wider">Nama Siswa</th>
                <th className="p-4 font-bold text-gray-600 text-sm uppercase tracking-wider">Kelas</th>
                <th className="p-4 font-bold text-gray-600 text-sm uppercase tracking-wider">Mata Pelajaran</th>
                <th className="p-4 font-bold text-gray-600 text-sm uppercase tracking-wider text-center">Nilai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredLaporan.length > 0 ? filteredLaporan.map((item) => {
                // LOGIKA PINTAR: Cek data di tabel hasil_ujian dulu, jika kosong baru ambil dari tabel siswa
                const namaTampil = item.nama_siswa || item.siswa?.nama || "Siswa Terhapus";
                const kelasTampil = item.kelas || item.siswa?.kelas || "-";

                return (
                  <tr key={item.id} className="hover:bg-blue-50/30 transition-colors print:hover:bg-transparent">
                    <td className="p-4 text-sm text-gray-600 whitespace-nowrap font-mono">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-gray-400" />
                        {new Date(item.tanggal_pengerjaan).toLocaleDateString('id-ID')}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 font-bold text-gray-800">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 print:hidden text-xs">
                           <User size={14} />
                        </div>
                        {namaTampil}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="flex items-center gap-1.5 text-gray-700 bg-gray-100 px-2.5 py-1 rounded-md text-xs font-bold w-fit">
                        <GraduationCap size={14} className="text-blue-500" />
                        {kelasTampil}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="text-gray-600 font-medium uppercase text-xs tracking-wide">{item.mata_pelajaran}</span>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-block font-black text-lg px-4 py-1 rounded-xl shadow-sm ${
                        item.nilai >= 75 ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                      }`}>
                        {item.nilai}
                      </span>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={5} className="p-20 text-center">
                    {loading ? (
                      <div className="flex flex-col items-center gap-2 text-blue-500 font-bold">
                        <RefreshCw className="animate-spin" /> 
                        Sedang mengambil data...
                      </div>
                    ) : (
                      <div className="text-gray-400 font-medium">Data tidak ditemukan.</div>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          nav, aside, .admin-sidebar, .no-print, .print\:hidden {
            display: none !important;
          }
          body {
            background-color: white !important;
            color: black !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .p-4 { padding: 0.5rem !important; }
          .bg-white {
            box-shadow: none !important;
            border: 1px solid #ddd !important;
          }
          table { width: 100% !important; border-collapse: collapse !important; }
          th { background-color: #f9fafb !important; border-bottom: 2px solid #ddd !important; }
          td { border-bottom: 1px solid #eee !important; }
        }
      `}</style>
    </div>
  );
}