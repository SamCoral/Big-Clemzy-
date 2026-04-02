import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, Play, ExternalLink, Music as MusicIcon } from 'lucide-react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Track } from '../../types';

export default function Music() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'tracks'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tracksData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Track));
      setTracks(tracksData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredTracks = tracks.filter(track => 
    track.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Fallback data if Firestore is empty
  const displayTracks = filteredTracks.length > 0 ? filteredTracks : (loading ? [] : [
    { id: '1', title: 'Midnight Vibes', coverUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=1000', releaseDate: '2026-01-01', spotifyUrl: '#', soundcloudUrl: '#', createdAt: new Date() },
    { id: '2', title: 'Neon Streets', coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=1000', releaseDate: '2025-12-15', spotifyUrl: '#', soundcloudUrl: '#', createdAt: new Date() },
    { id: '3', title: 'The Journey', coverUrl: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?auto=format&fit=crop&q=80&w=1000', releaseDate: '2025-11-20', spotifyUrl: '#', soundcloudUrl: '#', createdAt: new Date() },
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 space-y-6 md:space-y-0">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none">
            Discography
          </h1>
          <p className="text-zinc-400 text-lg max-w-xl">
            Explore the complete collection of Big Clemzy's music. From street anthems to melodic vibes.
          </p>
        </div>
        
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
          <input 
            type="text" 
            placeholder="Search tracks..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 text-white pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:border-orange-500 transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {displayTracks.map((track, index) => (
          <motion.div
            key={track.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-zinc-900/50 border border-zinc-800 rounded-3xl overflow-hidden group"
          >
            <div className="aspect-square relative overflow-hidden">
              <img 
                src={track.coverUrl} 
                alt={track.title} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-4">
                <button className="p-4 bg-orange-500 text-black rounded-full hover:bg-orange-400 transition-colors shadow-xl">
                  <Play size={24} fill="currentColor" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-white uppercase tracking-tight">{track.title}</h3>
                  <p className="text-zinc-500 text-sm">{new Date(track.releaseDate).toLocaleDateString()}</p>
                </div>
                <MusicIcon className="text-zinc-700" size={20} />
              </div>
              <div className="flex space-x-3 pt-2">
                {track.spotifyUrl && (
                  <a href={track.spotifyUrl} target="_blank" rel="noopener noreferrer" className="flex-1 py-2 bg-zinc-800 text-white text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-zinc-700 transition-colors text-center flex items-center justify-center space-x-2">
                    <span>Spotify</span>
                    <ExternalLink size={12} />
                  </a>
                )}
                {track.soundcloudUrl && (
                  <a href={track.soundcloudUrl} target="_blank" rel="noopener noreferrer" className="flex-1 py-2 border border-zinc-800 text-zinc-400 text-xs font-bold uppercase tracking-widest rounded-lg hover:border-white hover:text-white transition-colors text-center flex items-center justify-center space-x-2">
                    <span>SoundCloud</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {displayTracks.length === 0 && !loading && (
        <div className="text-center py-20">
          <p className="text-zinc-500 text-lg">No tracks found matching your search.</p>
        </div>
      )}
    </div>
  );
}
