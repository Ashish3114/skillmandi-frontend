import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import DashboardLayout from '../components/DashboardLayout';

function MyListings() {
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/skills/my-listings');
      const data = Array.isArray(res.data) ? res.data : res.data?.listings || [];
      setListings(data);
    } catch (err) {
      console.error(err);
      setError('Could not load your listings.');
    } finally {
      setLoading(false);
    }
  };

  const priceLabel = (listing) =>
    listing.price_type === 'free' ? 'Free' :
    listing.price_type === 'swap' ? 'Skill Swap' :
    `₹${listing.price_amount}`;

  return (
    <DashboardLayout active="Listings">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Listings</h1>
          <p className="text-gray-500 text-sm mt-1">Skills you've listed for other students to book.</p>
        </div>
        <button
          onClick={() => navigate('/offer')}
          className="bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-indigo-700 transition"
        >
          + List a New Skill
        </button>
      </div>

      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : listings.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center">
          <p className="text-gray-400 mb-4">You haven't listed any skills yet.</p>
          <button
            onClick={() => navigate('/offer')}
            className="bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-indigo-700 transition"
          >
            List your first skill
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {listings.map((listing) => (
            <div key={listing.id} className="bg-white border border-gray-100 rounded-2xl p-5 hover:shadow-md hover:border-gray-200 transition">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-gray-900">{listing.skill_name || listing.name}</h3>
                {listing.category && (
                  <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded-full shrink-0 ml-2">
                    {listing.category}
                  </span>
                )}
              </div>
              <p className="text-gray-500 text-sm mb-3">{listing.description}</p>
              <p className="font-semibold text-indigo-600">{priceLabel(listing)}</p>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default MyListings;