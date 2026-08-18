import React from 'react';
import { Link } from 'react-router-dom';
import hiveLogo from '../assets/hive-icon-only.svg';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 mt-12 bg-gradient-to-b from-[#1A1B23] to-[#0F1015] border-t border-[#F2A93B]/20 overflow-hidden">
      {/* glowing accent line across the top */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#F2A93B] to-transparent" />
      {/* soft ambient glow */}
      <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-96 h-40 bg-[#F2A93B]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 md:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <img src={hiveLogo} alt="HIVE" className="h-7" />
          <span className="text-white font-bold text-lg">HIVE</span>
          <span className="text-gray-500 text-sm hidden md:inline ml-1">— Where Skills Connect</span>
        </div>

        <div className="flex gap-6 text-sm text-gray-400 font-medium">
          <Link to="/dashboard" className="hover:text-[#F2A93B] transition">Dashboard</Link>
          <Link to="/browse" className="hover:text-[#F2A93B] transition">Browse</Link>
          <Link to="/bookings" className="hover:text-[#F2A93B] transition">Bookings</Link>
          <Link to="/offer" className="hover:text-[#F2A93B] transition">List a Skill</Link>
        </div>

        <p className="text-xs text-gray-500 tracking-wide">
          &copy; {year} <span className="text-[#F2A93B] font-semibold">HIVE</span>. All rights reserved.
        </p>
      </div>
    </footer>
  );
}