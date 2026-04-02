import { Link, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Music, Video, Image, Calendar, Mail, Home, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '../lib/utils';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../components/FirebaseProvider';

const navItems = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'Music', path: '/music', icon: Music },
  { name: 'Videos', path: '/videos', icon: Video },
  { name: 'Gallery', path: '/gallery', icon: Image },
  { name: 'Events', path: '/events', icon: Calendar },
  { name: 'Booking', path: '/booking', icon: Mail },
];

export default function PublicLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { profile } = useAuth();

  useEffect(() => {
    const logVisit = async () => {
      try {
        await addDoc(collection(db, 'stats'), {
          path: location.pathname,
          timestamp: serverTimestamp(),
          role: profile?.role || 'guest',
          // In a real app, we'd use a service to get geo info from IP
          location: {
            city: 'London',
            country: 'UK',
            lat: 51.5074,
            lng: -0.1278
          }
        });
      } catch (err) {
        console.error("Error logging visit:", err);
      }
    };
    logVisit();
  }, [location.pathname, profile]);

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-orange-500/30">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl font-bold tracking-tighter text-white uppercase">
                Big <span className="text-orange-500">Clemzy</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-8">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "text-sm font-medium tracking-wide transition-colors hover:text-orange-500",
                    location.pathname === item.path ? "text-orange-500" : "text-zinc-400"
                  )}
                >
                  {item.name}
                </Link>
              ))}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 text-zinc-400 hover:text-white"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden bg-black border-b border-zinc-800 px-4 pt-2 pb-6 space-y-1"
          >
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center space-x-3 px-3 py-4 rounded-lg text-base font-medium",
                  location.pathname === item.path ? "bg-zinc-900 text-orange-500" : "text-zinc-400"
                )}
                onClick={() => setIsMenuOpen(false)}
              >
                <item.icon size={20} />
                <span>{item.name}</span>
              </Link>
            ))}
          </motion.div>
        )}
      </nav>

      {/* Main Content */}
      <main className="pt-20">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Outlet />
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="bg-black border-t border-zinc-800 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="text-2xl font-bold tracking-tighter text-white uppercase mb-6">
            Big <span className="text-orange-500">Clemzy</span>
          </div>
          <p className="text-zinc-500 text-sm max-w-md mx-auto mb-8">
            The official platform for Big Clemzy. Stay updated with the latest music, videos, and live performances.
          </p>
          <div className="flex justify-center space-x-6 mb-8">
            {/* Social Links Placeholders */}
            {['Spotify', 'SoundCloud', 'YouTube', 'Instagram'].map((social) => (
              <a key={social} href="#" className="text-zinc-400 hover:text-orange-500 transition-colors text-sm font-medium">
                {social}
              </a>
            ))}
          </div>
          <div className="text-zinc-600 text-xs">
            © {new Date().getFullYear()} Big Clemzy. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
