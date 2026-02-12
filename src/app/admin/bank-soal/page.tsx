"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { PlusCircle, Trash2, Edit3, X, Save, Loader2, FileUp, Filter, CheckCircle } from "lucide-react";
import * as XLSX from "xlsx";

export default function BankSoalPage() {
  const [soal, setSoal] = useState<any[]>([]);
  const [kategori, setKategori] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [filterMapel, setFilterMapel] = useState("");
  
  // State untuk input soal
  const [formData, setFormData] = useState({
    pertanyaan: "",
    opsi_a: "",
    opsi_b: "",
    opsi_c: "",
    opsi_d: "",
    jawaban_benar: "A",
    mata_pelajaran: ""
  });

  const fetchData = async () => {
    setLoading(true);
    // 1. Ambil Kategori Mapel untuk Dropdown
    const { data: catData } = await supabase.from("kategori_mapel").select("*").order("nama_mapel", { ascending: true });
    if (catData) setKategori(catData);

    // 2. Ambil Semua Soal
    const { data: soalData, error } = await supabase
      .from("soal")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error) setSoal(soalData);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSimpanSoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.mata_pelajaran) return alert("Pilih Mata Pelajaran Terlebih Dahulu!");
    setLoading(true);

    if (isEditing && currentId) {
      const { error } = await supabase.from("soal").update(formData).eq("id", currentId);
      if (!error) alert("Soal berhasil diperbarui!");
    } else {
      const { error } = await supabase.from("soal").insert([formData]);
      if (!error) alert("Soal berhasil disimpan!");
    }

    setLoading(false);
    setShowForm(false);
    resetForm();
    fetchData();
  };

  const handleImportExcel = (e: any) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: "binary" });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        if (confirm(`Sistem mendeteksi ${data.length} soal. Lanjutkan impor?`)) {
          setLoading(true);
          const { error } = await supabase.from("soal").insert(data);
          if (!error) {
            alert("Berhasil mengimpor soal dari Excel!");
            fetchData();
          } else {
            alert("Gagal Impor: Pastikan header Excel sesuai (mata_pelajaran, pertanyaan, opsi_a, opsi_b, opsi_c, opsi_d, jawaban_benar)");
          }
        }
      } catch (err) {
        alert("File tidak valid atau rusak.");
      } finally {
        setLoading(false);
        e.target.value = ""; // Reset input file
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Apakah Bapak yakin ingin menghapus soal ini?")) {
      const { error } = await supabase.from("soal").delete().eq("id", id);
      if (!error) fetchData();
    }
  };

  const handleEdit = (item: any) => {
    setIsEditing(true);
    setCurrentId(item.id);
    setFormData({
      pertanyaan: item.pertanyaan,
      opsi_a: item.opsi_a,
      opsi_b: item.opsi_b,
      opsi_c: item.opsi_c,
      opsi_d: item.opsi_d,
      jawaban_benar: item.jawaban_benar,
      mata_pelajaran: item.mata_pelajaran,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setFormData({ pertanyaan: "", opsi_a: "", opsi_b: "", opsi_c: "", opsi_d: "", jawaban_benar: "A", mata_pelajaran: "" });
    setIsEditing(false);
    setCurrentId(null);
  };

  const filteredSoal = filterMapel 
    ? soal.filter(s => s.mata_pelajaran === filterMapel)
    : soal;

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Bank Soal Ujian</h2>
          <p className="text-gray-500 text-sm">Kelola pertanyaan ujian secara sistematis.</p>
        </div>
        <div className="flex gap-2">
           <label className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg cursor-pointer hover:bg-green-700 transition shadow-md font-bold">
            <FileUp size={20} />
            Import Excel
            <input type="file" className="hidden" accept=".xlsx, .xls" onChange={handleImportExcel} />
          </label>
          <button 
            onClick={() => {
              if (showForm) resetForm();
              setShowForm(!showForm);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition shadow-md font-bold ${showForm ? 'bg-gray-500 text-white' : 'bg-blue-600 text-white'}`}
          >
            {showForm ? <X size={20} /> : <PlusCircle size={20} />}
            {showForm ? "Batal" : "Tambah Manual"}
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSimpanSoal} className="bg-white p-6 rounded-2xl shadow-md border-2 border-blue-50 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-blue-600 uppercase text-sm">{isEditing ? "Edit Soal" : "Input Soal Baru"}</h3>
            <span className="text-[10px] text-gray-400 font-bold italic">*Pastikan Mapel sudah ada di kategori</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">PILIH MATA PELAJARAN</label>
              <select 
                className="w-full p-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-black font-semibold"
                value={formData.mata_pelajaran}
                onChange={(e) => setFormData({...formData, mata_pelajaran: e.target.value})}
                required
              >
                <option value="">-- Pilih Mata Pelajaran --</option>
                {kategori.map((cat) => (
                  <option key={cat.id} value={cat.nama_mapel}>{cat.nama_mapel}</option>
                ))}
              </select>
            </div>
            <div>
               <label className="block text-xs font-bold text-gray-400 mb-1">JAWABAN BENAR</label>
               <select 
                className="p-2 border rounded-lg w-full text-black bg-gray-50 font-bold"
                value={formData.jawaban_benar}
                onChange={(e) => setFormData({...formData, jawaban_benar: e.target.value})}
              >
                <option value="A">Opsi A</option>
                <option value="B">Opsi B</option>
                <option value="C">Opsi C</option>
                <option value="D">Opsi D</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 mb-1">PERTANYAAN</label>
            <textarea 
              placeholder="Tuliskan Pertanyaan..." 
              className="w-full p-2 border rounded-lg h-24 outline-none focus:ring-2 focus:ring-blue-500 text-black"
              value={formData.pertanyaan}
              onChange={(e) => setFormData({...formData, pertanyaan: e.target.value})}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {['a', 'b', 'c', 'd'].map((opt) => (
              <div key={opt}>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Opsi {opt}</label>
                <input 
                  type="text" placeholder={`Isi pilihan ${opt.toUpperCase()}`} 
                  className="w-full p-2 border rounded-lg text-black focus:border-blue-500 outline-none" 
                  value={(formData as any)[`opsi_${opt}`]} 
                  onChange={(e) => setFormData({...formData, [`opsi_${opt}`]: e.target.value})} 
                  required 
                />
              </div>
            ))}
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition flex justify-center items-center gap-2 shadow-lg shadow-blue-100"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
            {isEditing ? "Perbarui Data Soal" : "Simpan Ke Bank Soal"}
          </button>
        </form>
      )}

      {/* FILTER & STATISTIK */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <Filter size={20} />
          </div>
          <select 
            className="bg-transparent font-bold text-gray-700 outline-none cursor-pointer"
            value={filterMapel}
            onChange={(e) => setFilterMapel(e.target.value)}
          >
            <option value="">Semua Mata Pelajaran</option>
            {kategori.map(cat => <option key={cat.id} value={cat.nama_mapel}>{cat.nama_mapel}</option>)}
          </select>
        </div>
        <div className="text-sm font-medium text-gray-500">
          Menampilkan <span className="text-blue-600 font-bold">{filteredSoal.length}</span> soal
        </div>
      </div>

      {/* DAFTAR SOAL */}
      <div className="space-y-4">
        {loading && soal.length === 0 ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-600" size={40}/></div>
        ) : filteredSoal.map((s, index) => (
          <div key={s.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-start group hover:border-blue-300 transition-all">
            <div className="space-y-3 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold bg-blue-600 text-white px-2 py-0.5 rounded uppercase tracking-widest">{s.mata_pelajaran}</span>
                {s.jawaban_benar && <span className="flex items-center gap-1 text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded uppercase"><CheckCircle size={10}/> Terverifikasi</span>}
              </div>
              <p className="text-gray-800 font-bold leading-relaxed">{index + 1}. {s.pertanyaan}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-2 text-sm text-gray-500">
                <div className={`p-2 rounded-lg border ${s.jawaban_benar === 'A' ? 'bg-green-50 border-green-200 text-green-700 font-bold' : 'border-transparent'}`}>A. {s.opsi_a}</div>
                <div className={`p-2 rounded-lg border ${s.jawaban_benar === 'B' ? 'bg-green-50 border-green-200 text-green-700 font-bold' : 'border-transparent'}`}>B. {s.opsi_b}</div>
                <div className={`p-2 rounded-lg border ${s.jawaban_benar === 'C' ? 'bg-green-50 border-green-200 text-green-700 font-bold' : 'border-transparent'}`}>C. {s.opsi_c}</div>
                <div className={`p-2 rounded-lg border ${s.jawaban_benar === 'D' ? 'bg-green-50 border-green-200 text-green-700 font-bold' : 'border-transparent'}`}>D. {s.opsi_d}</div>
              </div>
            </div>
            <div className="flex flex-col gap-2 ml-4">
              <button 
                onClick={() => handleEdit(s)}
                className="text-blue-500 hover:bg-blue-50 p-2 rounded-xl transition border border-transparent hover:border-blue-100"
              >
                <Edit3 size={20}/>
              </button>
              <button 
                onClick={() => handleDelete(s.id)}
                className="text-red-400 hover:bg-red-50 p-2 rounded-xl transition border border-transparent hover:border-red-100"
              >
                <Trash2 size={20}/>
              </button>
            </div>
          </div>
        ))}
        
        {filteredSoal.length === 0 && !loading && (
          <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-gray-200">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
              <Filter size={40}/>
            </div>
            <h3 className="text-gray-500 font-bold">Tidak ada soal ditemukan</h3>
            <p className="text-gray-400 text-sm">Coba ganti filter atau tambah soal baru.</p>
          </div>
        )}
      </div>
    </div>
  );
}