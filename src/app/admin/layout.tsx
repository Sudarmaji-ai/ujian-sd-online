"use client";
import React from "react";
import { LayoutDashboard, Users, BookOpen, FileText, LogOut, CreditCard } from "lucide-react";
import Link from "next/link";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const menu = [
    { name: "Dashboard", icon: <LayoutDashboard size={20} />, href: "/admin/admin-dashboard" },
    { name: "Data Siswa", icon: <Users size={20} />, href: "/admin/data-siswa" },
    { name: "Bank Soal", icon: <BookOpen size={20} />, href: "/admin/bank-soal" },
    { name: "Laporan Nilai", icon: <FileText size={20} />, href: "/admin/laporan-nilai" },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      {/* Sidebar Gradasi Modern */}
      <aside className="w-64 bg-gradient-to-b from-blue-700 via-indigo-800 to-purple-900 text-white shadow-2xl">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-xl font-bold tracking-wider text-center">ADMIN PANEL</h2>
        </div>
        <nav className="p-4 space-y-2">
          {menu.map((item) => (
            <Link key={item.name} href={item.href} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/10 transition-all hover:translate-x-1">
              {item.icon}
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-0 w-64 p-4">
           <Link href="/login" className="flex items-center gap-3 p-3 bg-red-500/20 hover:bg-red-500 rounded-xl transition-all">
            <LogOut size={20} />
            <span>Keluar</span>
          </Link>
        </div>
      </aside>

      {/* Konten Utama */}
      <main className="flex-1 flex flex-col">
        <header className="h-16 bg-white shadow-sm flex items-center justify-between px-8">
          <h1 className="text-lg font-semibold text-blue-800">Aplikasi Ujian Sekolah Dasar</h1>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">A</div>
            <span className="text-sm font-medium">Administrator</span>
          </div>
        </header>
        <div className="p-8 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}