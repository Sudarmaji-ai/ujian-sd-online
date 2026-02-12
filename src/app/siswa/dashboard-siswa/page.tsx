"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User, BookOpen, LogOut, PlayCircle, Clock, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function DashboardSiswa() {
  const [namaSiswa, setNamaSiswa] = useState("");
  const [kelasSiswa, setKelasSiswa] = useState("");
  const [nisSiswa, setNisSiswa] = useState(""); 
  const [daftarUjian, setDaftarUjian] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const savedName = localStorage.getItem("nama_siswa");
    const savedKelas = localStorage.getItem("kelas_siswa");
    const savedNis = localStorage.getItem("nis_siswa"); // Mengambil kunci yang benar

    if (savedName && savedNis) {
      setNamaSiswa(savedName);
      setKelasSiswa(savedKelas || "-");
      setNisSiswa(savedNis);
      fetchDaftarUjian();
    } else {
      router.push("/login");
    }
  }, [router]);

  const fetchDaftarUjian = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("soal")
        .select("mata_pelajaran");

      if (error) throw error;

      if (data) {
        const uniqueMapels = Array.from(new Set(data.map((item: any) => item.mata_pelajaran)));
        setDaftarUjian(uniqueMapels);
      }
    } catch (error) {
      console.error("Error fetching exams:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push("/login");
  };

  const handleMulaiUjian = (mapel: string) => {
    // MEMASTIKAN NIS TIDAK NULL
    const finalNis = nisSiswa || localStorage.getItem("nis_siswa");
    
    if (!finalNis) {
      alert("Sesi login tidak valid. Silakan login kembali.");
      router.push("/login");
      return;
    }

    router.push(`/siswa/ujian?mapel=${encodeURIComponent(mapel)}&nis=${finalNis}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-8 pb-24 shadow-lg">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">Halo, Selamat Pagi! 👋</h1>
            <p className="opacity-80">Siap untuk mengerjakan ujian hari ini?</p>
          </div>
          <button onClick={handleLogout} className="p-2 hover:bg-white/20 rounded-full transition"><LogOut size={24} /></button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 -mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-xl flex flex-col items-center text-center h-fit border border-white">
          <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mb-4 border-4 border-white shadow-inner">
            <User size={48} />
          </div>
          <h2 className="text-xl font-bold text-gray-800 uppercase tracking-tight">{namaSiswa || "Memuat..."}</h2>
          <p className="text-gray-500 font-medium italic text-sm">NIS: {nisSiswa}</p>
          <p className="text-blue-600 font-bold mt-1">Kelas {kelasSiswa}</p>
          <span className="mt-4 px-4 py-1 bg-green-100 text-green-600 text-[10px] font-extrabold rounded-full uppercase tracking-widest">AKUN AKTIF</span>
        </div>

        <div className="md:col-span-2 bg-white p-6 rounded-3xl shadow-xl border border-gray-100">
          <div className="flex items-center gap-2 mb-6 text-blue-700 font-bold border-b pb-4"><BookOpen size={20} /> Daftar Ujian Tersedia</div>
          <div className="space-y-4">
            {loading ? (
              <div className="flex flex-col items-center py-10 text-gray-400"><Loader2 className="animate-spin mb-2" /><p>Mencari ujian aktif...</p></div>
            ) : daftarUjian.length > 0 ? (
              daftarUjian.map((mapel, index) => (
                <div key={index} className="flex items-center justify-between p-5 bg-gray-50 rounded-2xl border border-gray-100 hover:border-blue-300 hover:bg-blue-50/50 transition-all group shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-colors"><PlayCircle size={24} /></div>
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg uppercase">{mapel}</h3>
                      <div className="flex items-center gap-2 text-xs text-gray-400 font-medium"><Clock size={14} /> Durasi: 60 Menit</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleMulaiUjian(mapel)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-200 transition-all active:scale-95"
                  >Mulai</button>
                </div>
              ))
            ) : (
              <div className="text-center py-12"><p className="text-gray-400 italic">Belum ada soal ujian tersedia.</p></div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}