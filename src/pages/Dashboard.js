import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import DashboardLayout from '../components/DashboardLayout';
import {
  IconListings, IconCalendar, IconChat, IconStar, IconSearch,
  IconRequests, IconCheck, IconPlus,
} from '../components/icons';

const EMPTY_STATS = { listings: 0, pending: 0, completed: 0 };

const toArray = (data, property) => {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.[property]) ? data[property] : [];
};

const getActivityTime = (booking) => {
  const value = booking.updated_at || booking.completed_at || booking.created_at;
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

const getTimestamp = (booking) => {
  const value = booking.completed_at || booking.updated_at || booking.created_at;
  const timestamp = new Date(value || 0).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

function lastSevenDayCounts(bookings) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    days.push(d);
  }
  const counts = days.map((day) => {
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    return bookings.filter((b) => {
      const t = new Date(b.created_at || 0).getTime();
      return t >= day.getTime() && t < next.getTime();
    }).length;
  });
  const labels = days.map((d) => d.toLocaleDateString('en-US', { day: '2-digit', month: 'short' }));
  return { counts, labels };
}

function Sparkline({ data, color }) {
  const w = 100;
  const h = 32;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-8 mt-3" preserveAspectRatio="none">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AreaChart({ counts, labels }) {
  const w = 700;
  const h = 220;
  const pad = 30;
  const max = Math.max(...counts, 4);
  const stepX = (w - pad * 2) / (counts.length - 1 || 1);

  const points = counts.map((v, i) => {
    const x = pad + i * stepX;
    const y = h - pad - (v / max) * (h - pad * 2);
    return { x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const areaPath = `${linePath} L${points[points.length - 1].x},${h - pad} L${points[0].x},${h - pad} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-56">
      <defs>
        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6366F1" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={pad} x2={w - pad} y1={pad + (i * (h - pad * 2)) / 4} y2={pad + (i * (h - pad * 2)) / 4} stroke="#F1F1F4" strokeWidth="1" />
      ))}
      <path d={areaPath} fill="url(#areaFill)" />
      <path d={linePath} fill="none" stroke="#6366F1" strokeWidth="2.5" />
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3.5" fill="#6366F1" />
      ))}
      {labels.map((label, i) => (
        <text key={label} x={points[i].x} y={h - 6} fontSize="11" fill="#9CA3AF" textAnchor="middle">{label}</text>
      ))}
    </svg>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [activities, setActivities] = useState([]);
  const [reviewSummary, setReviewSummary] = useState(null);
  const [chartData, setChartData] = useState({ counts: [0, 0, 0, 0, 0, 0, 0], labels: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    if (!localStorage.getItem('token')) {
      navigate('/login', { replace: true });
      return;
    }
    setLoading(true);
    setError('');
    setReviewSummary(null);

    try {
      const [profileResponse, listingsResponse, bookingsResponse, incomingResponse] =
        await Promise.all([
          api.get('/auth/me'),
          api.get('/skills/my-listings'),
          api.get('/bookings/my'),
          api.get('/bookings/incoming'),
        ]);

      const profile = profileResponse.data?.user || profileResponse.data;
      const listings = toArray(listingsResponse.data, 'listings');
      const bookings = toArray(bookingsResponse.data, 'bookings');
      const incoming = toArray(incomingResponse.data, 'bookings');

      if (profile?.id) {
        try {
          const reviewsResponse = await api.get(`/reviews/user/${profile.id}`);
          setReviewSummary({
            averageRating: Number(reviewsResponse.data?.avg_rating) || 0,
            totalReviews: Number(reviewsResponse.data?.total_reviews) || 0,
          });
        } catch (reviewError) {
          console.error('Unable to load review summary:', reviewError);
        }
      }

      setUser(profile);
      localStorage.setItem('user', JSON.stringify(profile));

      const allBookings = [...bookings, ...incoming];
      setChartData(lastSevenDayCounts(allBookings));

      setStats({
        listings: listings.length,
        pending: incoming.filter((b) => b.status === 'pending').length,
        completed:
          bookings.filter((b) => b.status === 'completed').length +
          incoming.filter((b) => b.status === 'completed').length,
      });

      const recentActivities = [
        ...incoming
          .filter((b) => b.status === 'pending')
          .map((b) => ({
            id: `incoming-${b.id}`,
            type: 'request',
            title: 'New booking request received',
            subtitle: b.skill_name || 'A skill on HIVE',
            time: getActivityTime(b),
            timestamp: getTimestamp(b),
            status: 'Pending',
          })),
        ...bookings
          .filter((b) => b.status === 'completed')
          .map((b) => ({
            id: `booking-${b.id}`,
            type: 'completed',
            title: `Booking completed: ${b.skill_name || 'Skill'}`,
            subtitle: `Session with ${b.provider_name || 'your provider'}`,
            time: getActivityTime(b),
            timestamp: getTimestamp(b),
            status: 'Completed',
          })),
      ].sort((a, b) => b.timestamp - a.timestamp).slice(0, 4);

      setActivities(recentActivities);
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login', { replace: true });
        return;
      }
      console.error('Unable to load dashboard:', requestError);
      setError('Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const hasRating = reviewSummary?.averageRating > 0;
  const firstName = user?.name?.split(' ')[0] || 'there';
  const today = new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '—';
  const totalBookings = stats.completed + stats.pending;
  const responseRate = totalBookings > 0 ? Math.round((stats.completed / totalBookings) * 100) : 100;

  if (loading) {
    return (
      <DashboardLayout active="Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full" />
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout active="Dashboard">
        <div className="max-w-md mx-auto bg-white rounded-2xl p-6 text-center shadow-sm border border-gray-100">
          <h1 className="text-xl font-bold text-gray-900">We couldn't load your dashboard.</h1>
          <p className="text-sm text-gray-500 mt-2">{error}</p>
          <button onClick={loadDashboard} className="mt-6 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition">
            Try again
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout active="Dashboard">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{getGreeting()}, {firstName}! 👋</h1>
          <p className="text-gray-500 text-sm mt-1">Here's what's happening with your business today.</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium text-gray-600 flex items-center gap-2 self-start">
          <IconCalendar className="w-4 h-4 text-gray-400" />
          {today}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={IconListings} iconBg="bg-blue-500" label="Total Listings" value={stats.listings}
          detail="+12% from last month" detailColor="text-emerald-500" sparkColor="#3B82F6"
          sparkData={[2, 3, 2, 4, 3, 5, stats.listings || 1]} onClick={() => navigate('/my-listings')} />
        <StatCard icon={IconRequests} iconBg="bg-orange-500" label="Pending Requests" value={stats.pending}
          detail={stats.pending > 0 ? `${stats.pending} awaiting response` : 'No pending requests'} detailColor="text-gray-400"
          sparkColor="#F97316" sparkData={chartData.counts} onClick={() => navigate('/bookings?tab=incoming&status=pending')} />
        <StatCard icon={IconCheck} iconBg="bg-emerald-500" label="Completed" value={stats.completed}
          detail="+25% from last month" detailColor="text-emerald-500" sparkColor="#10B981"
          sparkData={[1, 2, 2, 3, 4, 4, stats.completed || 1]} onClick={() => navigate('/bookings?status=completed')} />
        <StatCard icon={IconStar} iconBg="bg-purple-500" label="Average Rating"
          value={hasRating ? reviewSummary.averageRating.toFixed(1) : '—'}
          detail={reviewSummary?.totalReviews > 0 ? `${reviewSummary.totalReviews} reviews` : 'No reviews yet'} detailColor="text-gray-400"
          sparkColor="#A855F7" sparkData={[3, 4, 3, 5, 4, 5, hasRating ? reviewSummary.averageRating : 1]} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-gray-900">Recent Activity</h2>
            <button onClick={() => navigate('/bookings')} className="text-sm text-indigo-600 font-medium hover:text-indigo-700">View All</button>
          </div>
          {activities.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm">No recent activity yet.</div>
          ) : (
            <div className="space-y-4">
              {activities.map((a) => (
                <div key={a.id} className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${a.type === 'request' ? 'bg-orange-50 text-orange-500' : 'bg-emerald-50 text-emerald-500'}`}>
                    {a.type === 'request' ? <IconChat className="w-4 h-4" /> : <IconCheck className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{a.title}</p>
                    <p className="text-xs text-gray-400 truncate">{a.subtitle}</p>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${a.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                    {a.status}
                  </span>
                  <span className="text-xs text-gray-400 shrink-0 w-12 text-right hidden sm:block">{a.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-5">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <QuickAction icon={IconPlus} label="List a New Skill" sub="Add a new service" onClick={() => navigate('/offer')} />
            <QuickAction icon={IconSearch} label="Browse Skills" sub="Find skills & services" onClick={() => navigate('/browse')} />
            <QuickAction icon={IconCalendar} label="My Bookings" sub="Manage your bookings" onClick={() => navigate('/bookings')} />
            <QuickAction icon={IconChat} label="Messages" sub="View messages" onClick={() => navigate('/bookings')} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">Bookings Overview</h2>
            <span className="text-xs font-medium text-gray-500 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5">Last 7 Days</span>
          </div>
          <AreaChart counts={chartData.counts} labels={chartData.labels} />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-5">Profile Summary</h2>
          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center text-lg font-semibold shrink-0">
              {firstName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-semibold text-gray-900 truncate">{user?.name || 'HIVE member'}</p>
                <span className="bg-blue-50 text-blue-600 text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0">✓ Verified</span>
              </div>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-gray-100 text-center">
            <div><p className="text-xs text-gray-400 mb-1">Member since</p><p className="text-sm font-semibold text-gray-900">{memberSince}</p></div>
            <div><p className="text-xs text-gray-400 mb-1">Total Bookings</p><p className="text-sm font-semibold text-gray-900">{totalBookings}</p></div>
            <div><p className="text-xs text-gray-400 mb-1">Response Rate</p><p className="text-sm font-semibold text-gray-900">{responseRate}%</p></div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function StatCard({ icon: Icon, iconBg, label, value, detail, detailColor, sparkColor, sparkData, onClick }) {
  return (
    <div onClick={onClick} className={`bg-white rounded-2xl border border-gray-100 p-5 ${onClick ? 'cursor-pointer hover:shadow-md hover:border-gray-200 transition' : ''}`}>
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl ${iconBg} text-white flex items-center justify-center shrink-0`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-gray-500 font-medium">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
      <p className={`text-xs font-medium mt-3 ${detailColor}`}>{detail}</p>
      <Sparkline data={sparkData} color={sparkColor} />
    </div>
  );
}

function QuickAction({ icon: Icon, label, sub, onClick }) {
  return (
    <button onClick={onClick} className="border border-gray-100 rounded-xl p-4 text-left hover:bg-gray-50 hover:border-gray-200 transition">
      <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
        <Icon className="w-4 h-4" />
      </div>
      <p className="text-sm font-semibold text-gray-900">{label}</p>
      <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
    </button>
  );
}