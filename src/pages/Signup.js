import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import hiveLogo from '../assets/hive-icon-only.svg';
import LivingHiveBackground from '../components/LivingHiveBackground';

function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/signup', formData);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LivingHiveBackground>
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="bg-[#23242E] border border-white/5 rounded-2xl shadow-xl shadow-black/40 p-8 w-full max-w-md relative z-10">
          <div className="flex flex-col items-center mb-1">
            <img src={hiveLogo} alt="HIVE" className="h-10 mb-2" />
            <h1 className="text-2xl font-bold text-white">HIVE</h1>
          </div>
          <p className="text-gray-400 text-center mb-6">Create your account</p>

          {error && (
            <div className="bg-red-500/10 text-red-400 text-sm rounded-lg px-4 py-2 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full bg-[#1A1B23] border border-white/10 text-white placeholder-gray-500 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#F2A93B]"
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full bg-[#1A1B23] border border-white/10 text-white placeholder-gray-500 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#F2A93B]"
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full bg-[#1A1B23] border border-white/10 text-white placeholder-gray-500 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#F2A93B]"
            />
            <input
              type="text"
              name="college"
              placeholder="College (optional)"
              value={formData.college}
              onChange={handleChange}
              className="w-full bg-[#1A1B23] border border-white/10 text-white placeholder-gray-500 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#F2A93B]"
            />
            <input
              type="tel"
              name="phone"
              placeholder="Phone (optional)"
              value={formData.phone}
              onChange={handleChange}
              className="w-full bg-[#1A1B23] border border-white/10 text-white placeholder-gray-500 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#F2A93B]"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#F2A93B] text-[#1A1B23] rounded-lg py-2 font-semibold hover:bg-[#E8922B] transition disabled:opacity-50"
            >
              {loading ? 'Creating account...' : 'Sign Up'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-400 mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-[#F2A93B] font-medium">Log in</Link>
          </p>
        </div>
      </div>
    </LivingHiveBackground>
  );
}

export default Signup;