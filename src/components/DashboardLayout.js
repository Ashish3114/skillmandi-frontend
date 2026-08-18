import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import hiveLogo from '../assets/hive-icon-only.svg';
import {
  IconHome, IconListings, IconCalendar, IconSkill, IconChat, IconStar,
  IconWallet, IconChart, IconSettings, IconSearch, IconBell, IconMail, IconLogout,
} from './icons';

// active: one of 'Dashboard' | 'Listings' | 'Bookings' | 'Skills' | 'Messages'
export default function DashboardLayout({ active, children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const cached = localStorage.getItem('user');
    if (cached) {
      try { setUser(JSON.parse(cached)); } catch { /* ignore */ }
    }

    api.get('/auth/me').then((res) => {
      const profile = res.data?.user || res.data;
      setUser(profile);
    }).catch(() => {});

    api.get('/bookings/incoming').then((res) => {
      const list = Array.isArray(res.data) ? res.data : res.data?.bookings || [];
      setPendingCount(list.filter((b) => b.status === 'pending').length);
    }).catch(() => {});
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  const firstName = user?.name?.split(' ')[0] || 'there';

  const sidebarItems = [
    { label: 'Dashboard', icon: IconHome, onClick: () => navigate('/dashboard') },
    { label: 'Listings', icon: IconListings, onClick: () => navigate('/my-listings') },
    { label: 'Bookings', icon: IconCalendar, onClick: () => navigate('/bookings') },
    { label: 'Skills', icon: IconSkill, onClick: () => navigate('/browse') },
    { label: 'Messages', icon: IconChat, onClick: () => navigate('/bookings') },
    { label: 'Reviews', icon: IconStar, disabled: true },
    { label: 'Payments', icon: IconWallet, disabled: true },
    { label: 'Analytics', icon: IconChart, disabled: true },
    { label: 'Settings', icon: IconSettings, disabled: true },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex text-gray-900">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-white border-r border-gray-100 p-5">
        <div className="flex items-center gap-2 mb-8 px-1 cursor-pointer" onClick={() => navigate('/dashboard')}>
          <img src={hiveLogo} alt="HIVE" className="h-7" />
          <span className="font-bold text-lg tracking-tight">HIVE</span>
        </div>

        <nav className="flex-1 space-y-1">
          {sidebarItems.map((item) => (
            <button
              key={item.label}
              onClick={item.disabled ? undefined : item.onClick}
              title={item.disabled ? 'Coming soon' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                active === item.label
                  ? 'bg-indigo-600 text-white'
                  : item.disabled
                  ? 'text-gray-300 cursor-not-allowed'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 p-4 text-center mt-6">
          <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center mx-auto mb-2 text-lg">
            👑
          </div>
          <p className="font-semibold text-sm text-gray-900">Upgrade to Pro</p>
          <p className="text-xs text-gray-500 mt-1 mb-3">Unlock more features and grow your business faster.</p>
          <button disabled title="Coming soon" className="w-full bg-indigo-600 text-white text-sm font-semibold py-2 rounded-xl opacity-60 cursor-not-allowed">
            Upgrade Now
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-100 px-4 md:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-xl px-3 py-2 flex-1 max-w-md">
            <IconSearch className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search anything..."
              disabled
              className="bg-transparent text-sm outline-none w-full placeholder-gray-400 cursor-not-allowed"
            />
            <span className="text-[10px] text-gray-400 border border-gray-200 rounded px-1.5 py-0.5 hidden md:inline">Ctrl+K</span>
          </div>

          <div className="flex items-center gap-3 md:gap-5 shrink-0">
            <button
              onClick={() => navigate('/bookings?tab=incoming&status=pending')}
              className="relative w-9 h-9 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition"
            >
              <IconBell className="w-4 h-4 text-gray-500" />
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-semibold">
                  {pendingCount}
                </span>
              )}
            </button>
            <button
              onClick={() => navigate('/bookings')}
              className="w-9 h-9 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition"
            >
              <IconMail className="w-4 h-4 text-gray-500" />
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-gray-100">
              <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-semibold">
                {firstName.charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-semibold leading-tight">{user?.name || 'HIVE member'}</p>
                <p className="text-xs text-gray-400 leading-tight">{user?.email}</p>
              </div>
              <button onClick={handleLogout} className="text-gray-400 hover:text-gray-600 ml-1" title="Log out">
                <IconLogout className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {children}
        </main>

        <footer className="border-t border-gray-100 bg-white px-4 md:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-gray-400">
          <p>&copy; {new Date().getFullYear()} <span className="font-semibold text-gray-600">HIVE</span>. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="hover:text-gray-600 cursor-default">Help</span>
            <span className="hover:text-gray-600 cursor-default">Terms</span>
            <span className="hover:text-gray-600 cursor-default">Privacy</span>
          </div>
        </footer>
      </div>
    </div>
  );
}