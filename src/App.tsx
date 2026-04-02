import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { FirebaseProvider, useAuth } from './components/FirebaseProvider';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import Home from './pages/public/Home';
import Music from './pages/public/Music';
import Videos from './pages/public/Videos';
import Gallery from './pages/public/Gallery';
import Events from './pages/public/Events';
import Booking from './pages/public/Booking';
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminMusic from './pages/admin/Music';
import AdminVideos from './pages/admin/Videos';
import AdminGallery from './pages/admin/Gallery';
import AdminEvents from './pages/admin/Events';
import AdminBookings from './pages/admin/Bookings';
import AdminUsers from './pages/admin/Users';

const ProtectedRoute = ({ children, requiredRole }: { children: React.ReactNode, requiredRole?: string }) => {
  const { user, profile, loading } = useAuth();

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center text-orange-500">Loading...</div>;
  if (!user) return <Navigate to="/admin/login" />;
  
  if (requiredRole && profile?.role !== requiredRole && profile?.role !== 'super_admin') {
    return <Navigate to="/admin" />;
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <FirebaseProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/music" element={<Music />} />
            <Route path="/videos" element={<Videos />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/events" element={<Events />} />
            <Route path="/booking" element={<Booking />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="music" element={<ProtectedRoute requiredRole="editor"><AdminMusic /></ProtectedRoute>} />
            <Route path="videos" element={<ProtectedRoute requiredRole="editor"><AdminVideos /></ProtectedRoute>} />
            <Route path="gallery" element={<ProtectedRoute requiredRole="editor"><AdminGallery /></ProtectedRoute>} />
            <Route path="events" element={<ProtectedRoute requiredRole="moderator"><AdminEvents /></ProtectedRoute>} />
            <Route path="bookings" element={<ProtectedRoute requiredRole="moderator"><AdminBookings /></ProtectedRoute>} />
            <Route path="users" element={<ProtectedRoute requiredRole="super_admin"><AdminUsers /></ProtectedRoute>} />
          </Route>
        </Routes>
      </Router>
    </FirebaseProvider>
  );
}
