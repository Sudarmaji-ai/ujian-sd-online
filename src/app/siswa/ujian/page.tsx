"use client";
import React, { useState, useEffect, Suspense } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter, useSearchParams } from "next/navigation";
import { Send, Clock, ChevronLeft, ChevronRight, Info, Loader2 } from "lucide-react";

function UjianContent() {
  const [soal, setSoal] = useState<any[]>([]);
  const [jawaban, setJawaban] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0); 
  
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const mapelAktif = searchParams.get("mapel");
  const nisUrl = searchParams.get("nis"); 

  useEffect(() => {
    const fetchSoal = async () => {
      if (!mapelAktif) return;
      
      setLoading(true);
      const { data, error } = await supabase
        .from("soal")
        .select("*")
        .eq("mata_pelajaran", mapelAktif);

      if (!error) setSoal(data);
      setLoading(false);
    };
    fetchSoal();
  }, [mapelAktif]);

  const handlePilih = (soalId: string, opsi: string) => {
    setJawaban({ ...jawaban, [soalId]: opsi });
  };

  const handleSubmit = async () => {
    if (Object.keys(jawaban).length < soal.length) {
      if (!confirm("Beberapa soal belum dijawab. Yakin ingin mengumpulkan?")) return;
    }

    let benar = 0;
    soal.forEach((s) => {
      if (jawaban[s.id] === s.jawaban_benar) benar++;
    });

    const nilaiAkhir = Math.round((benar / soal.length) * 100);

    try {
      const finalNIS = nisUrl || localStorage.getItem("nis_siswa") || localStorage.getItem("nis");

      if (!finalNIS) {
        throw new Error("Identitas tidak ditemukan. Silakan login kembali.");
      }

      // Ambil data profil dari tabel siswa
      const { data: ssw, error: errSsw } = await supabase
        .from("siswa")
        .select("id, kelas")
        .eq("nis", finalNIS)
        .single();

      if (errSsw || !ssw) {
        throw new Error(`Data siswa dengan NIS ${finalNIS} tidak ditemukan.`);
      }

      // SIMPAN KE TABEL hasil_ujian (Disesuaikan dengan 8 kolom Anda)
      const { error: errSimpan } = await supabase.from("hasil_ujian").insert([
        {
          siswa_id: ssw.id,
          mata_pelajaran: mapelAktif,
          nilai: nilaiAkhir,
          jawaban_benar: benar,
          total_soal: soal.length,
          tanggal_pengerjaan: new Date().toISOString(),
          kelas: ssw.kelas,
        },
      ]);

      if (errSimpan) throw errSimpan;

      alert(`Selamat! Ujian Selesai. Skor Anda: ${nilaiAkhir}`);
      router.push("/siswa/dashboard-siswa");
      
    } catch (error: any) {
      alert("Gagal mengirim jawaban: " + error.message);
      console.error("Detail Error:", error);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-screen text-blue-600 font-bold">
      <Loader2 className="animate-spin mb-4" size={48} />
      Memuat Soal {mapelAktif}...
    </div>
  );

  if (soal.length === 0) return (
    <div className="p-10 text-center">
      <Info className="mx-auto text-gray-400 mb-2" size={48} />
      <p>Soal untuk {mapelAktif} belum tersedia.</p>
      <button onClick={() => router.back()} className="mt-4 text-blue-600 underline">Kembali</button>
    </div>
  );

  const item = soal[currentIndex];

  return (
    <div className="min-h-screen bg-gray-100 pb-20">
      <div className="bg-white border-b p-4 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-lg font-bold text-blue-800 uppercase">{mapelAktif}</h1>
            <p className="text-xs text-gray-500 font-medium">SOAL NOMOR: <span className="text-blue-600 text-sm">{currentIndex + 1}</span></p>
          </div>
          <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg border border-red-100 flex items-center gap-2">
               <Clock size={18} />
               <span className="font-mono font-bold italic">Waktu Berjalan</span>
          </div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto p-4 mt-6">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          <div className="h-1.5 bg-gray-100">
             <div 
               className="h-full bg-blue-500 transition-all duration-300" 
               style={{ width: `${((currentIndex + 1) / soal.length) * 100}%` }}
             ></div>
          </div>

          <div className="p-8">
            <p className="text-xl font-medium text-gray-800 leading-relaxed mb-8">
              {item.pertanyaan}
            </p>

            <div className="grid gap-4">
              {['a', 'b', 'c', 'd'].map((opsi) => (
                <button 
                  key={opsi}
                  onClick={() => handlePilih(item.id, opsi.toUpperCase())}
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all ${
                    jawaban[item.id] === opsi.toUpperCase() 
                    ? "border-blue-500 bg-blue-50 shadow-md transform scale-[1.01]" 
                    : "border-gray-100 hover:border-blue-200 bg-white"
                  }`}
                >
                  <span className={`w-10 h-10 flex items-center justify-center rounded-lg font-bold border ${
                    jawaban[item.id] === opsi.toUpperCase() 
                    ? "bg-blue-600 text-white border-blue-600" 
                    : "bg-gray-50 text-gray-500"
                  }`}>
                    {opsi.toUpperCase()}
                  </span>
                  <span className={`text-lg ${jawaban[item.id] === opsi.toUpperCase() ? "text-blue-900 font-semibold" : "text-gray-700"}`}>
                    {item[`opsi_${opsi}`]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 p-6 flex justify-between items-center border-t">
            <button 
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex(currentIndex - 1)}
              className="flex items-center gap-2 px-6 py-2 font-bold text-gray-500 hover:text-blue-600 disabled:opacity-20 transition"
            >
              <ChevronLeft /> SEBELUMNYA
            </button>

            {currentIndex === soal.length - 1 ? (
              <button 
                onClick={handleSubmit}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-green-200"
              >
                SELESAI & KIRIM <Send size={18} />
              </button>
            ) : (
              <button 
                onClick={() => setCurrentIndex(currentIndex + 1)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-200"
              >
                SELANJUTNYA <ChevronRight />
              </button>
            )}
          </div>
        </div>
        
        <div className="mt-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
           <p className="text-sm font-bold text-gray-400 mb-4 uppercase">Navigasi Soal</p>
           <div className="flex flex-wrap gap-2">
             {soal.map((_, idx) => (
               <button
                 key={idx}
                 onClick={() => setCurrentIndex(idx)}
                 className={`w-10 h-10 rounded-lg font-bold border transition-all ${
                   currentIndex === idx ? "bg-blue-600 text-white border-blue-600" : 
                   jawaban[soal[idx].id] ? "bg-blue-100 text-blue-700 border-blue-200" : "bg-white text-gray-400 border-gray-200"
                 }`}
               >
                 {idx + 1}
               </button>
             ))}
           </div>
        </div>
      </main>
    </div>
  );
}

export default function UjianPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <UjianContent />
    </Suspense>
  );
}