import { motion } from 'motion/react';
import { Play, ExternalLink, ArrowRight, Calendar, Music, Video } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1493225255756-d9584f8606e9?auto=format&fit=crop&q=80&w=2070" 
            alt="Big Clemzy Hero" 
            className="w-full h-full object-cover opacity-40 scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        </div>

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-6xl md:text-9xl font-black tracking-tighter text-white uppercase leading-none mb-8"
          >
            Big <span className="text-orange-500">Clemzy</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl text-zinc-400 font-medium tracking-wide mb-12 max-w-2xl mx-auto"
          >
            The New Sound of the Streets. High-End Artist, Entertainer, and Visionary.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6"
          >
            <Link 
              to="/music" 
              className="w-full sm:w-auto px-10 py-4 bg-orange-500 text-black font-bold uppercase tracking-widest rounded-full hover:bg-orange-400 transition-all flex items-center justify-center space-x-2 group"
            >
              <span>Listen Now</span>
              <Play size={18} fill="currentColor" />
            </Link>
            <Link 
              to="/booking" 
              className="w-full sm:w-auto px-10 py-4 bg-transparent border-2 border-white text-white font-bold uppercase tracking-widest rounded-full hover:bg-white hover:text-black transition-all flex items-center justify-center space-x-2"
            >
              <span>Book Artist</span>
              <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Bento Grid Featured Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Latest Release */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="md:col-span-2 bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 flex flex-col md:flex-row items-center space-y-8 md:space-y-0 md:space-x-10 group overflow-hidden relative"
          >
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
              <Music size={120} />
            </div>
            <div className="w-full md:w-64 h-64 flex-shrink-0 rounded-2xl overflow-hidden shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=1000" 
                alt="Latest Release" 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex-1 space-y-4">
              <span className="text-orange-500 font-bold uppercase tracking-widest text-xs">Latest Release</span>
              <h2 className="text-4xl font-black text-white uppercase tracking-tight">Midnight Vibes</h2>
              <p className="text-zinc-400 text-lg">Experience the latest single that's taking over the charts. Available on all streaming platforms.</p>
              <div className="flex space-x-4 pt-4">
                <button className="p-3 bg-white text-black rounded-full hover:bg-orange-500 transition-colors">
                  <Play size={20} fill="currentColor" />
                </button>
                <button className="p-3 border border-zinc-700 text-white rounded-full hover:border-white transition-colors">
                  <ExternalLink size={20} />
                </button>
              </div>
            </div>
          </motion.div>

          {/* Next Show */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 flex flex-col justify-between group relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
              <Calendar size={80} />
            </div>
            <div className="space-y-4">
              <span className="text-purple-500 font-bold uppercase tracking-widest text-xs">Upcoming Show</span>
              <h3 className="text-3xl font-black text-white uppercase tracking-tight">London Arena</h3>
              <p className="text-zinc-400">July 15, 2026 • 8:00 PM</p>
            </div>
            <Link to="/events" className="mt-8 flex items-center space-x-2 text-white font-bold uppercase tracking-widest text-sm group-hover:text-purple-500 transition-colors">
              <span>Get Tickets</span>
              <ArrowRight size={16} />
            </Link>
          </motion.div>

          {/* Video Teaser */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 flex flex-col justify-between group relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
              <Video size={80} />
            </div>
            <div className="space-y-4">
              <span className="text-orange-500 font-bold uppercase tracking-widest text-xs">New Video</span>
              <h3 className="text-3xl font-black text-white uppercase tracking-tight">The Journey</h3>
              <p className="text-zinc-400">Official Music Video Out Now.</p>
            </div>
            <Link to="/videos" className="mt-8 flex items-center space-x-2 text-white font-bold uppercase tracking-widest text-sm group-hover:text-orange-500 transition-colors">
              <span>Watch Now</span>
              <ArrowRight size={16} />
            </Link>
          </motion.div>

          {/* Photo Gallery Teaser */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="md:col-span-2 bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 flex flex-col md:flex-row items-center space-y-8 md:space-y-0 md:space-x-10 group overflow-hidden relative"
          >
            <div className="grid grid-cols-2 gap-2 w-full md:w-64 h-64 flex-shrink-0">
              <img src="https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&q=80&w=500" className="w-full h-full object-cover rounded-lg" referrerPolicy="no-referrer" />
              <img src="https://images.unsplash.com/photo-1514525253361-bee8718a74a2?auto=format&fit=crop&q=80&w=500" className="w-full h-full object-cover rounded-lg" referrerPolicy="no-referrer" />
              <img src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=500" className="w-full h-full object-cover rounded-lg" referrerPolicy="no-referrer" />
              <img src="https://images.unsplash.com/photo-1493225255756-d9584f8606e9?auto=format&fit=crop&q=80&w=500" className="w-full h-full object-cover rounded-lg" referrerPolicy="no-referrer" />
            </div>
            <div className="flex-1 space-y-4">
              <span className="text-purple-500 font-bold uppercase tracking-widest text-xs">Visuals</span>
              <h2 className="text-4xl font-black text-white uppercase tracking-tight">Behind The Scenes</h2>
              <p className="text-zinc-400 text-lg">Explore the lifestyle and the creative process through our exclusive photo gallery.</p>
              <Link to="/gallery" className="mt-4 inline-flex items-center space-x-2 text-white font-bold uppercase tracking-widest text-sm hover:text-purple-500 transition-colors">
                <span>View Gallery</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Newsletter / CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="bg-gradient-to-br from-orange-500/20 to-purple-500/20 border border-zinc-800 rounded-[3rem] p-12 md:p-20">
          <h2 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tight mb-6">Join The Movement</h2>
          <p className="text-zinc-400 text-lg mb-10 max-w-xl mx-auto">Get exclusive updates on new music, secret shows, and limited edition merchandise.</p>
          <form className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 max-w-lg mx-auto">
            <input 
              type="email" 
              placeholder="Enter your email" 
              className="w-full bg-zinc-900 border border-zinc-800 text-white px-6 py-4 rounded-full focus:outline-none focus:border-orange-500 transition-colors"
            />
            <button className="w-full sm:w-auto px-10 py-4 bg-white text-black font-bold uppercase tracking-widest rounded-full hover:bg-orange-500 transition-colors">
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
