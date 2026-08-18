import { useState, useEffect } from 'react';
import api from '../api/axios';
import DashboardLayout from '../components/DashboardLayout';

function Offer() {
  const [skills, setSkills] = useState([]);
  const [formData, setFormData] = useState({
    skill_id: '',
    price_type: 'paid',
    price_amount: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const res = await api.get('/skills');
      setSkills(res.data.skills);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await api.post('/skills/offer', {
        ...formData,
        price_amount: formData.price_type === 'paid' ? Number(formData.price_amount) : 0,
      });
      setSuccess('Your skill has been listed successfully!');
      setFormData({ skill_id: '', price_type: 'paid', price_amount: '', description: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout active="Skills">
      <div className="max-w-lg mx-auto">
        <div className="bg-white rounded-2xl border border-gray-100 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">List a Skill</h2>
          <p className="text-gray-500 mb-6">Share what you can offer to other students</p>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-2 mb-4">{error}</div>
          )}
          {success && (
            <div className="bg-emerald-50 text-emerald-600 text-sm rounded-xl px-4 py-2 mb-4">{success}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <select
              name="skill_id"
              value={formData.skill_id}
              onChange={handleChange}
              required
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            >
              <option value="">Select a skill category</option>
              {skills.map((skill) => (
                <option key={skill.id} value={skill.id}>
                  {skill.name} ({skill.category})
                </option>
              ))}
            </select>

            <select
              name="price_type"
              value={formData.price_type}
              onChange={handleChange}
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            >
              <option value="paid">Paid</option>
              <option value="swap">Skill Swap</option>
              <option value="free">Free</option>
            </select>

            {formData.price_type === 'paid' && (
              <input
                type="number"
                name="price_amount"
                placeholder="Price in ₹ per hour/session"
                value={formData.price_amount}
                onChange={handleChange}
                required
                min="0"
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            )}

            <textarea
              name="description"
              placeholder="Describe what you offer..."
              value={formData.description}
              onChange={handleChange}
              rows="4"
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white rounded-xl py-2.5 font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {loading ? 'Listing...' : 'List My Skill'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Offer;