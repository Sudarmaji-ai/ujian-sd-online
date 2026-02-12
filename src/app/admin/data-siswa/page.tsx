"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { UserPlus, FileSpreadsheet, Trash2, Search, Loader2, Printer, User, Trophy, X } from "lucide-react";
import * as XLSX from "xlsx";

export default function DataSiswaPage() {
  const [siswa, setSiswa] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [uploading, setUploading] = useState(false);
  const [selectedSiswa, setSelectedSiswa] = useState<any>(null);
  
  // State untuk Modal Tambah Manual
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    nis: "",
    nama: "",
    kelas: "",
    password_siswa: "123456"
  });

  const fetchSiswa = async () => {
    const { data, error } = await supabase
      .from("siswa")
      .select("*")
      .order("nama", { ascending: true });
    if (!error) setSiswa(data);
  };

  useEffect(() => {
    fetchSiswa();
  }, []);

  // Fungsi Simpan Manual
  const handleSaveManual = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("siswa").insert([formData]);

    if (error) {
      alert("Gagal menambah siswa: " + error.message);
    } else {
      alert("Siswa berhasil ditambahkan!");
      setShowModal(false);
      setFormData({ nis: "", nama: "", kelas: "", password_siswa: "123456" });
      fetchSiswa();
    }
  };

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const reader = new FileReader();

    reader.onload = async (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: "binary" });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data: any[] = XLSX.utils.sheet_to_json(ws);

      const formattedData = data.map((item) => ({
        nis: String(item.NIS || item.nis),
        nama: item.NAMA || item.nama,
        kelas: String(item.KELAS || item.kelas),
        password_siswa: String(item.PASSWORD || item.password || "123456"),
      }));

      const { error } = await supabase.from("siswa").insert(formattedData);

      if (error) {
        alert("Gagal Import: " + error.message);
      } else {
        alert("Berhasil mengimpor " + formattedData.length + " siswa!");
        fetchSiswa();
      }
      setUploading(false);
    };

    reader.readAsBinaryString(file);
  };

  const deleteSiswa = async (id: string) => {
    if (confirm("Hapus siswa ini?")) {
      const { error } = await supabase.from("siswa").delete().eq("id", id);
      if (!error) fetchSiswa();
    }
  };

  const handlePrintCard = (item: any) => {
    setSelectedSiswa(item);
    setTimeout(() => {
      window.print();
    }, 500);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Manajemen Data Siswa</h2>
          <p className="text-gray-500 text-sm">Total Terdaftar: {siswa.length} Siswa</p>
        </div>
        <div className="flex gap-3">
          <label className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg cursor-pointer transition shadow-md font-bold text-sm">
            {uploading ? <Loader2 className="animate-spin" size={18} /> : <FileSpreadsheet size={18} />}
            {uploading ? "Memproses..." : "Import Excel"}
            <input type="file" accept=".xlsx, .xls" className="hidden" onChange={handleImportExcel} disabled={uploading} />
          </label>
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition shadow-md font-bold text-sm"
          >
            <UserPlus size={18} />
            Tambah Manual
          </button>
        </div>
      </div>

      <div className="relative print:hidden">
        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
        <input 
          type="text"
          placeholder="Cari nama atau NIS siswa..."
          className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-black"
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden print:hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="p-4 font-semibold text-gray-600">NIS</th>
              <th className="p-4 font-semibold text-gray-600">Nama Lengkap</th>
              <th className="p-4 font-semibold text-gray-600">Kelas</th>
              <th className="p-4 font-semibold text-gray-600 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {siswa.filter(s => s.nama?.toLowerCase().includes(searchTerm.toLowerCase())).map((item) => (
              <tr key={item.id} className="border-b border-gray-50 hover:bg-blue-50/50 transition">
                <td className="p-4 text-gray-700 font-medium">{item.nis}</td>
                <td className="p-4 text-gray-800">{item.nama}</td>
                <td className="p-4 text-gray-600">{item.kelas}</td>
                <td className="p-4 flex justify-center gap-2">
                  <button 
                    onClick={() => handlePrintCard(item)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                  >
                    <Printer size={18} />
                  </button>
                  <button onClick={() => deleteSiswa(item.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL POP-UP TAMBAH MANUAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-blue-600 p-4 flex justify-between items-center text-white">
              <h3 className="font-bold flex items-center gap-2"><UserPlus size={20}/> Tambah Siswa Baru</h3>
              <button onClick={() => setShowModal(false)} className="hover:bg-white/20 p-1 rounded-full transition">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveManual} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Nomor Induk Siswa (NIS)</label>
                <input 
                  type="text" required placeholder="Contoh: 12345"
                  className="w-full p-2 border rounded-lg text-black outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.nis}
                  onChange={(e) => setFormData({...formData, nis: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Nama Lengkap</label>
                <input 
                  type="text" required placeholder="Masukkan nama siswa"
                  className="w-full p-2 border rounded-lg text-black outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.nama}
                  onChange={(e) => setFormData({...formData, nama: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Kelas</label>
                <input 
                  type="text" required placeholder="Contoh: 6-A"
                  className="w-full p-2 border rounded-lg text-black outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.kelas}
                  onChange={(e) => setFormData({...formData, kelas: e.target.value})}
                />
              </div>
              <div className="bg-amber-50 p-3 rounded-lg border border-amber-100">
                <p className="text-[11px] text-amber-700 leading-tight">
                  * Password default siswa adalah <strong>123456</strong>. Siswa dapat menggunakan NIS dan password ini untuk login.
                </p>
              </div>
              <div className="pt-2 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-100 text-gray-600 font-bold py-2 rounded-lg hover:bg-gray-200 transition"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  className="flex-1 bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-200"
                >
                  Simpan Siswa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedSiswa && (
        <div className="hidden print:flex justify-center items-center h-[100vh]">
          <div className="w-[10cm] h-[6cm] border-4 border-blue-600 rounded-2xl p-4 relative bg-white">
            <div className="flex items-center gap-3 border-b-2 border-blue-600 pb-2 mb-4">
              <div className="bg-blue-600 p-2 rounded-lg text-white">
                <Trophy size={24} />
              </div>
              <div>
                <h1 className="text-sm font-bold uppercase text-blue-800">Kartu Peserta Ujian</h1>
                <p className="text-[10px] text-gray-500 font-bold">SD NEGERI 01 TELUK MELANO 2026</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-24 h-28 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400">
                <User size={40} />
                <span className="text-[8px] mt-1 font-bold">FOTO 2x3</span>
              </div>
              <div className="flex-1 space-y-2">
                <div>
                  <p className="text-[9px] text-gray-400 font-bold uppercase">Nama Peserta</p>
                  <p className="text-sm font-bold text-gray-800">{selectedSiswa.nama}</p>
                </div>
                <div>
                  <p className="text-[9px] text-gray-400 font-bold uppercase">NIS</p>
                  <p className="text-sm font-bold text-blue-600">{selectedSiswa.nis}</p>
                </div>
                <div>
                  <p className="text-[9px] text-gray-400 font-bold uppercase">Kelas</p>
                  <p className="text-sm font-bold text-gray-800">{selectedSiswa.kelas}</p>
                </div>
              </div>
            </div>
            <div className="absolute bottom-3 right-4 text-right">
              <p className="text-[9px] font-bold">Panitia Ujian</p>
              <div className="h-8"></div>
              <p className="text-[9px] font-bold underline">( ............................ )</p>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @media print {
          body * { visibility: hidden; }
          .print\:flex, .print\:flex * { visibility: visible; }
          .print\:flex { 
            position: absolute; left: 0; top: 0; width: 100%;
            display: flex !important; justify-content: center; align-items: center;
          }
          nav, aside, header, .print\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
}