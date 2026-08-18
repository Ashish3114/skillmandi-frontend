import { useState, useEffect } from 'react';
import api from '../api/axios';
import DashboardLayout from '../components/DashboardLayout';

function Browse() {
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
    fetchListings();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/skills');
      const uniqueCategories = [...new Set(res.data.skills.map((s) => s.category))];
      setCategories(uniqueCategories);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchListings = async (category = '') => {
    setLoading(true);
    try {
      const url = category ? `/skills/browse?category=${category}` : '/skills/browse';
      const res = await api.get(url);
      setListings(res.data.listings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (category) => {
    const newCategory = selectedCategory === category ? '' : category;
    setSelectedCategory(newCategory);
    fetchListings(newCategory);
  };

  const handleBook = async (userSkillId) => {
    try {
      await api.post('/bookings', { user_skill_id: userSkillId });
      alert('Booking request sent!');
    } catch (err) {
      alert(err.response?.data?.error || 'Something went wrong.');
    }
  };

  const priceLabel = (listing) =>
    listing.price_type === 'free' ? 'Free' :
    listing.price_type === 'swap' ? 'Skill Swap' :
    `₹${listing.price_amount}`;

  return (
    <DashboardLayout active="Skills">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Browse Skills</h1>
          <p className="text-gray-500 text-sm mt-1">Find skills and services offered by other students.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryClick(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${
              selectedCategory === cat
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : listings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-400">
          No listings found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {listings.map((listing) => (
            <div key={listing.id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md hover:border-gray-200 transition">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-gray-900">{listing.skill_name}</h3>
                <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded-full shrink-0 ml-2">
                  {listing.category}
                </span>
              </div>
              <p className="text-gray-500 text-sm mb-4 line-clamp-2">{listing.description}</p>
              <div className="flex justify-between items-center pt-3 border-t border-gray-50">
                <div>
                  <p className="text-xs text-gray-400">by {listing.provider_name}</p>
                  <p className="font-semibold text-indigo-600">{priceLabel(listing)}</p>
                </div>
                <button
                  onClick={() => handleBook(listing.id)}
                  className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-indigo-700 transition"
                >
                  Book
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default Browse;