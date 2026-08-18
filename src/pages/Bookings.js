import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import DashboardLayout from '../components/DashboardLayout';
import ChatWindow from '../components/ChatWindow';

function Bookings() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'incoming' ? 'incoming' : 'my';
  const statusFilter = searchParams.get('status');

  const [myBookings, setMyBookings] = useState([]);
  const [incomingBookings, setIncomingBookings] = useState([]);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [loading, setLoading] = useState(true);
  const [openChatId, setOpenChatId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const [myRes, incomingRes] = await Promise.all([
        api.get('/bookings/my'),
        api.get('/bookings/incoming'),
      ]);
      setMyBookings(myRes.data.bookings);
      setIncomingBookings(incomingRes.data.bookings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (bookingId, status) => {
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status });
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.error || 'Something went wrong.');
    }
  };

  const statusColor = (status) => {
    const colors = {
      pending: 'bg-amber-50 text-amber-600',
      accepted: 'bg-sky-50 text-sky-600',
      completed: 'bg-emerald-50 text-emerald-600',
      cancelled: 'bg-red-50 text-red-600',
    };
    return colors[status] || 'bg-gray-100 text-gray-600';
  };

  const baseList = activeTab === 'my' ? myBookings : incomingBookings;
  const currentList = statusFilter ? baseList.filter((b) => b.status === statusFilter) : baseList;

  return (
    <DashboardLayout active="Bookings">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">
        My Bookings
        {statusFilter && <span className="text-base font-normal text-gray-400"> — {statusFilter}</span>}
      </h1>
      <p className="text-gray-500 text-sm mb-6">Manage bookings you've made and requests you've received.</p>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('my')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
            activeTab === 'my' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 border border-gray-200'
          }`}
        >
          Bookings I Made
        </button>
        <button
          onClick={() => setActiveTab('incoming')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
            activeTab === 'incoming' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 border border-gray-200'
          }`}
        >
          Requests I Received
        </button>
      </div>

      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : currentList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-400">
          No bookings here yet.
        </div>
      ) : (
        <div className="space-y-3">
          {currentList.map((booking) => (
            <div key={booking.id} className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-900">{booking.skill_name}</h3>
                  <p className="text-sm text-gray-500">
                    {activeTab === 'my'
                      ? `Provider: ${booking.provider_name}`
                      : `Requester: ${booking.requester_name}`}
                  </p>
                </div>
                <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusColor(booking.status)}`}>
                  {booking.status}
                </span>
              </div>

              {activeTab === 'incoming' && booking.status === 'pending' && (
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => updateStatus(booking.id, 'accepted')}
                    className="text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-xl hover:bg-indigo-700 transition"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => updateStatus(booking.id, 'cancelled')}
                    className="text-sm bg-gray-100 text-gray-600 px-3 py-1.5 rounded-xl hover:bg-gray-200 transition"
                  >
                    Decline
                  </button>
                </div>
              )}

              {booking.status === 'accepted' && (
                <div className="mt-3 space-y-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateStatus(booking.id, 'completed')}
                      className="text-sm bg-emerald-500 text-white px-3 py-1.5 rounded-xl hover:bg-emerald-600 transition font-medium"
                    >
                      Mark Completed
                    </button>
                    <button
                      onClick={() => setOpenChatId(openChatId === booking.id ? null : booking.id)}
                      className="text-sm bg-gray-100 text-gray-600 px-3 py-1.5 rounded-xl hover:bg-gray-200 transition"
                    >
                      {openChatId === booking.id ? 'Close Chat' : 'Message'}
                    </button>
                  </div>

                  {openChatId === booking.id && (
                    <ChatWindow
                      bookingId={booking.id}
                      otherUserId={activeTab === 'my' ? booking.provider_id : booking.requester_id}
                    />
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default Bookings;