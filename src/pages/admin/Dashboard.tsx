import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Users, Music, Video, Calendar, Mail, 
  TrendingUp, TrendingDown, Map as MapIcon, 
  Eye, MousePointer2, Clock, Plus, Zap
} from 'lucide-react';
import { collection, query, orderBy, limit, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { cn } from '../../lib/utils';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';

const data = [
  { name: 'Mon', visits: 400, clicks: 240 },
  { name: 'Tue', visits: 300, clicks: 139 },
  { name: 'Wed', visits: 200, clicks: 980 },
  { name: 'Thu', visits: 278, clicks: 390 },
  { name: 'Fri', visits: 189, clicks: 480 },
  { name: 'Sat', visits: 239, clicks: 380 },
  { name: 'Sun', visits: 349, clicks: 430 },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalVisits: 0,
    totalBookings: 0,
    totalTracks: 0,
    totalEvents: 0,
  });
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [topPages, setTopPages] = useState<{ path: string, count: number }[]>([]);

  useEffect(() => {
    // Real-time stats
    const unsubBookings = onSnapshot(query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(5)), (snap) => {
      setRecentBookings(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setStats(prev => ({ ...prev, totalBookings: snap.size }));
    });

    // Fetch top pages from stats
    const fetchTopPages = async () => {
      const statsSnap = await getDocs(collection(db, 'stats'));
      const pathCounts: Record<string, number> = {};
      statsSnap.docs.forEach(doc => {
        const path = doc.data().path || '/';
        pathCounts[path] = (pathCounts[path] || 0) + 1;
      });
      
      const sorted = Object.entries(pathCounts)
        .map(([path, count]) => ({ path, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
      
      setTopPages(sorted);
    };

    fetchTopPages();
    // Simple counts (not real-time for performance in this demo, but could be)
    const fetchCounts = async () => {
      const tracksSnap = await getDocs(collection(db, 'tracks'));
      const eventsSnap = await getDocs(collection(db, 'events'));
      const statsSnap = await getDocs(collection(db, 'stats'));
      
      setStats(prev => ({
        ...prev,
        totalTracks: tracksSnap.size,
        totalEvents: eventsSnap.size,
        totalVisits: statsSnap.size || 1240, // Fallback for demo
      }));
    };

    fetchCounts();
    return () => unsubBookings();
  }, []);

  const statCards = [
    { name: 'Total Visits', value: stats.totalVisits.toLocaleString(), icon: Eye, color: 'text-blue-500', bg: 'bg-blue-500/10', trend: '+12.5%', isUp: true },
    { name: 'New Bookings', value: stats.totalBookings, icon: Mail, color: 'text-purple-500', bg: 'bg-purple-500/10', trend: '+4.3%', isUp: true },
    { name: 'Tracks Live', value: stats.totalTracks, icon: Music, color: 'text-orange-500', bg: 'bg-orange-500/10', trend: '0%', isUp: true },
    { name: 'Upcoming Events', value: stats.totalEvents, icon: Calendar, color: 'text-green-500', bg: 'bg-green-500/10', trend: '-2.1%', isUp: false },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-3 rounded-xl", stat.bg)}>
                <stat.icon className={stat.color} size={24} />
              </div>
              <div className={cn(
                "flex items-center space-x-1 text-xs font-bold px-2 py-1 rounded-full",
                stat.isUp ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
              )}>
                {stat.isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                <span>{stat.trend}</span>
              </div>
            </div>
            <p className="text-zinc-500 text-sm font-medium">{stat.name}</p>
            <h3 className="text-3xl font-bold text-white mt-1">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
        <div className="flex items-center space-x-3 mb-8">
          <Zap className="text-orange-500" size={24} />
          <h3 className="text-xl font-bold text-white">Quick Actions</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/admin/music" className="flex items-center space-x-4 p-4 bg-zinc-950 border border-zinc-800 rounded-2xl hover:border-purple-500 transition-all group">
            <div className="p-3 bg-purple-500/10 rounded-xl text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-all">
              <Plus size={20} />
            </div>
            <span className="font-bold text-sm">Add New Track</span>
          </Link>
          <Link to="/admin/events" className="flex items-center space-x-4 p-4 bg-zinc-950 border border-zinc-800 rounded-2xl hover:border-green-500 transition-all group">
            <div className="p-3 bg-green-500/10 rounded-xl text-green-500 group-hover:bg-green-500 group-hover:text-white transition-all">
              <Plus size={20} />
            </div>
            <span className="font-bold text-sm">Create Event</span>
          </Link>
          <Link to="/admin/videos" className="flex items-center space-x-4 p-4 bg-zinc-950 border border-zinc-800 rounded-2xl hover:border-blue-500 transition-all group">
            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all">
              <Plus size={20} />
            </div>
            <span className="font-bold text-sm">Upload Video</span>
          </Link>
          <Link to="/admin/gallery" className="flex items-center space-x-4 p-4 bg-zinc-950 border border-zinc-800 rounded-2xl hover:border-orange-500 transition-all group">
            <div className="p-3 bg-orange-500/10 rounded-xl text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-all">
              <Plus size={20} />
            </div>
            <span className="font-bold text-sm">Add Gallery Photo</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold text-white">Visitor Analytics</h3>
              <p className="text-zinc-500 text-sm">Traffic overview for the last 7 days</p>
            </div>
            <div className="flex space-x-2">
              <button className="px-4 py-2 bg-zinc-800 text-white text-xs font-bold rounded-lg hover:bg-zinc-700 transition-colors">Week</button>
              <button className="px-4 py-2 bg-zinc-950 text-zinc-500 text-xs font-bold rounded-lg hover:text-white transition-colors">Month</button>
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#71717a" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#71717a" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(value) => `${value}`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="visits" 
                  stroke="#a855f7" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorVisits)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-white">Recent Bookings</h3>
            <Link to="/admin/bookings" className="text-purple-500 text-xs font-bold hover:underline">View All</Link>
          </div>
          <div className="space-y-6">
            {recentBookings.length > 0 ? recentBookings.map((booking) => (
              <div key={booking.id} className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 font-bold flex-shrink-0">
                  {booking.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate">{booking.name}</p>
                  <p className="text-xs text-zinc-500 truncate">{booking.subject}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-zinc-600 font-medium">
                    {booking.createdAt?.toDate ? new Date(booking.createdAt.toDate()).toLocaleDateString() : 'Just now'}
                  </p>
                  <span className="inline-block w-2 h-2 rounded-full bg-orange-500"></span>
                </div>
              </div>
            )) : (
              <p className="text-zinc-500 text-sm text-center py-10">No recent bookings</p>
            )}
          </div>

          <div className="mt-12 pt-8 border-t border-zinc-800">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white">Top Pages</h3>
              <MousePointer2 className="text-zinc-700" size={18} />
            </div>
            <div className="space-y-4">
              {topPages.map((page, i) => (
                <div key={page.path} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-xs font-bold text-zinc-600 w-4">{i + 1}</span>
                    <span className="text-sm text-zinc-300 font-mono truncate max-w-[120px]">{page.path}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="h-1.5 bg-zinc-800 rounded-full w-16 overflow-hidden">
                      <div 
                        className="h-full bg-purple-500" 
                        style={{ width: `${(page.count / (topPages[0]?.count || 1)) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-white">{page.count}</span>
                  </div>
                </div>
              ))}
              {topPages.length === 0 && (
                <p className="text-zinc-500 text-xs text-center py-4">No data yet</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Map Placeholder / Location Tracker */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-xl font-bold text-white">Global Visitor Tracker</h3>
            <p className="text-zinc-500 text-sm">Real-time IP-based geolocation of your audience</p>
          </div>
          <MapIcon className="text-zinc-700" size={32} />
        </div>
        <div className="aspect-[21/9] bg-zinc-950 rounded-2xl border border-zinc-800 flex items-center justify-center relative overflow-hidden">
          {/* This would be a real map in a production app, using a placeholder for now */}
          <div className="absolute inset-0 opacity-20 bg-[url('https://upload.wikimedia.org/wikipedia/commons/e/ec/World_map_blank_without_borders.svg')] bg-center bg-no-repeat bg-contain filter invert" />
          <div className="relative z-10 text-center space-y-4">
            <div className="flex justify-center space-x-2">
              {[1, 2, 3].map(i => (
                <motion.div
                  key={i}
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }}
                  className="w-3 h-3 bg-purple-500 rounded-full shadow-[0_0_15px_rgba(168,85,247,0.5)]"
                />
              ))}
            </div>
            <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Live Tracking Active</p>
          </div>
        </div>
      </div>
    </div>
  );
}
