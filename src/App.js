import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Browse from './pages/Browse';
import Offer from './pages/Offer';
import Bookings from './pages/Bookings';
import MyListings from './pages/MyListings';
import Footer from './components/Footer';
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/offer" element={<Offer />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="*" element={<Navigate to="/login" />} />
        <Route path="/my-listings" element={<MyListings />} />
      </Routes>
      <Footer/>
    </BrowserRouter>
  );
}

export default App;