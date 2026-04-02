import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Play, Video as VideoIcon, ExternalLink } from 'lucide-react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Video } from '../../types';

export default function Videos() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'videos'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const videosData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Video));
      setVideos(videosData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Fallback data
  const displayVideos = videos.length > 0 ? videos : (loading ? [] : [
    { id: '1', title: 'The Journey (Official Video)', thumbnailUrl: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?auto=format&fit=crop&q=80&w=1000', videoUrl: '#', platform: 'youtube', releaseDate: '2026-02-15', createdAt: new Date() },
    { id: '2', title: 'Midnight Vibes Live', thumbnailUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&q=80&w=1000', videoUrl: '#', platform: 'youtube', releaseDate: '2026-01-20', createdAt: new Date() },
    { id: '3', title: 'Behind The Scenes: Neon Streets', thumbnailUrl: 'https://images.unsplash.com/photo-1514525253361-bee8718a74a2?auto=format&fit=crop&q=80&w=1000', videoUrl: '#', platform: 'vimeo', releaseDate: '2025-12-30', createdAt: new Date() },
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="space-y-4 mb-12">
        <h1 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none">
          Video Hub
        </h1>
        <p className="text-zinc-400 text-lg max-w-xl">
          Cinematic visuals and exclusive content. Experience the world of Big Clemzy in high definition.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {displayVideos.map((video, index) => (
          <motion.div
            key={video.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="group relative bg-zinc-900/50 border border-zinc-800 rounded-[2rem] overflow-hidden"
          >
            <div className="aspect-video relative overflow-hidden">
              <img 
                src={video.thumbnailUrl} 
                alt={video.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-6 bg-white text-black rounded-full hover:bg-orange-500 transition-colors shadow-2xl transform scale-90 group-hover:scale-100 transition-transform">
                  <Play size={32} fill="currentColor" />
                </button>
              </div>
              <div className="absolute top-6 left-6 px-4 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-bold uppercase tracking-widest text-white border border-white/10">
                {video.platform}
              </div>
            </div>
            <div className="p-8 flex justify-between items-end">
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-white uppercase tracking-tight">{video.title}</h3>
                <p className="text-zinc-500 text-sm">{new Date(video.releaseDate).toLocaleDateString()}</p>
              </div>
              <VideoIcon className="text-zinc-800" size={32} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
