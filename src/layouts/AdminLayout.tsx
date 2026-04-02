import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, Music, Video, Image, Calendar, 
  Mail, Users, Settings, LogOut, ChevronLeft, ChevronRight 
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '../lib/utils';
import { useAuth } from '../components/FirebaseProvider';
import { auth, db } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function AdminLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { profile } = useAuth();

  useEffect(() => {
    const logVisit = async () => {
      try {
        await addDoc(collection(db, 'stats'), {
          path: location.pathname,
          timestamp: serverTimestamp(),
          role: profile?.role || 'admin_unknown',
          location: {
            city: 'London',
            country: 'UK',
            lat: 51.5074,
            lng: -0.1278
          }
        });
      } catch (err) {
        console.error("Error logging admin visit:", err);
      }
    };
    if (profile) logVisit();
  }, [location.pathname, profile]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/admin/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard, roles: ['super_admin', 'editor', 'moderator'] },
    { name: 'Music', path: '/admin/music', icon: Music, roles: ['super_admin', 'editor'] },
    { name: 'Videos', path: '/admin/videos', icon: Video, roles: ['super_admin', 'editor'] },
    { name: 'Gallery', path: '/admin/gallery', icon: Image, roles: ['super_admin', 'editor'] },
    { name: 'Events', path: '/admin/events', icon: Calendar, roles: ['super_admin', 'moderator'] },
    { name: 'Bookings', path: '/admin/bookings', icon: Mail, roles: ['super_admin', 'moderator'] },
    { name: 'Users', path: '/admin/users', icon: Users, roles: ['super_admin'] },
  ];

  const filteredNavItems = navItems.filter(item => 
    profile && item.roles.includes(profile.role)
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex font-sans">
      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 z-50 bg-zinc-900 border-r border-zinc-800 transition-all duration-300 flex flex-col",
          isCollapsed ? "w-20" : "w-64"
        )}
      >
        <div className="h-20 flex items-center justify-between px-6 border-b border-zinc-800">
          {!isCollapsed && (
            <span className="font-bold tracking-tighter text-white uppercase">
              Admin <span className="text-purple-500">Center</span>
            </span>
          )}
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
          {filteredNavItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center space-x-3 px-3 py-3 rounded-lg transition-all group",
                location.pathname === item.path 
                  ? "bg-purple-500/10 text-purple-500" 
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
              )}
            >
              <item.icon size={20} className={cn(
                "flex-shrink-0 transition-colors",
                location.pathname === item.path ? "text-purple-500" : "text-zinc-400 group-hover:text-white"
              )} />
              {!isCollapsed && <span className="font-medium text-sm">{item.name}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-zinc-800">
          <button
            onClick={handleLogout}
            className={cn(
              "flex items-center space-x-3 w-full px-3 py-3 rounded-lg text-zinc-400 hover:bg-red-500/10 hover:text-red-500 transition-all",
              isCollapsed ? "justify-center" : ""
            )}
          >
            <LogOut size={20} />
            {!isCollapsed && <span className="font-medium text-sm">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        "flex-1 transition-all duration-300 min-h-screen",
        isCollapsed ? "ml-20" : "ml-64"
      )}>
        <header className="h-20 bg-zinc-950/50 backdrop-blur-md border-b border-zinc-800 flex items-center justify-between px-8 sticky top-0 z-40">
          <h1 className="text-xl font-semibold text-white">
            {navItems.find(item => item.path === location.pathname)?.name || 'Dashboard'}
          </h1>
          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-white">{profile?.displayName}</p>
              <p className="text-xs text-zinc-500 capitalize">{profile?.role.replace('_', ' ')}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-purple-500/20 border border-purple-500/50 flex items-center justify-center text-purple-500 font-bold">
              {profile?.displayName?.[0] || 'A'}
            </div>
          </div>
        </header>

        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
