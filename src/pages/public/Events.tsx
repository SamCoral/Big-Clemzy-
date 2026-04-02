import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MapPin, Calendar as CalendarIcon, Ticket, Clock } from 'lucide-react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Event } from '../../types';

export default function Events() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'events'), orderBy('date', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const eventsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Event));
      setEvents(eventsData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Fallback data
  const displayEvents = events.length > 0 ? events : (loading ? [] : [
    { id: '1', title: 'London Arena', date: '2026-07-15T20:00:00', location: 'London, UK', venue: 'The O2', ticketUrl: '#', isPast: false, createdAt: new Date() },
    { id: '2', title: 'Summer Festival', date: '2026-08-05T18:00:00', location: 'Paris, France', venue: 'Parc des Princes', ticketUrl: '#', isPast: false, createdAt: new Date() },
    { id: '3', title: 'Club Night', date: '2026-08-20T23:00:00', location: 'Berlin, Germany', venue: 'Berghain', ticketUrl: '#', isPast: false, createdAt: new Date() },
    { id: '4', title: 'World Tour Launch', date: '2026-03-10T20:00:00', location: 'New York, USA', venue: 'Madison Square Garden', isPast: true, createdAt: new Date() },
  ]);

  const upcomingEvents = displayEvents.filter(e => !e.isPast);
  const pastEvents = displayEvents.filter(e => e.isPast);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="space-y-4 mb-16">
        <h1 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none">
          Live Shows
        </h1>
        <p className="text-zinc-400 text-lg max-w-xl">
          Catch Big Clemzy live on stage. Experience the energy, the lights, and the sound.
        </p>
      </div>

      {/* Upcoming Events */}
      <div className="space-y-8 mb-24">
        <h2 className="text-2xl font-bold text-orange-500 uppercase tracking-widest flex items-center space-x-3">
          <span className="w-12 h-[1px] bg-orange-500"></span>
          <span>Upcoming Performances</span>
        </h2>
        
        <div className="grid grid-cols-1 gap-6">
          {upcomingEvents.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 md:p-10 flex flex-col md:flex-row items-center justify-between group hover:border-orange-500/50 transition-colors"
            >
              <div className="flex flex-col md:flex-row items-center md:space-x-10 space-y-6 md:space-y-0 text-center md:text-left">
                <div className="flex flex-col items-center justify-center w-24 h-24 bg-orange-500 text-black rounded-2xl">
                  <span className="text-3xl font-black leading-none">{new Date(event.date).getDate()}</span>
                  <span className="text-xs font-bold uppercase tracking-widest">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-black text-white uppercase tracking-tight group-hover:text-orange-500 transition-colors">
                    {event.title}
                  </h3>
                  <div className="flex flex-wrap justify-center md:justify-start gap-4 text-zinc-400 text-sm">
                    <span className="flex items-center space-x-1">
                      <MapPin size={14} />
                      <span>{event.location} • {event.venue}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Clock size={14} />
                      <span>{new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 md:mt-0 w-full md:w-auto">
                {event.ticketUrl ? (
                  <a href={event.ticketUrl} className="w-full md:w-auto px-8 py-4 bg-white text-black font-bold uppercase tracking-widest rounded-full hover:bg-orange-500 transition-colors flex items-center justify-center space-x-2">
                    <Ticket size={18} />
                    <span>Get Tickets</span>
                  </a>
                ) : (
                  <span className="px-8 py-4 bg-zinc-800 text-zinc-500 font-bold uppercase tracking-widest rounded-full cursor-not-allowed">
                    Sold Out
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Past Events */}
      <div className="space-y-8">
        <h2 className="text-2xl font-bold text-zinc-600 uppercase tracking-widest flex items-center space-x-3">
          <span className="w-12 h-[1px] bg-zinc-800"></span>
          <span>Past Shows</span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 opacity-60">
          {pastEvents.map((event) => (
            <div key={event.id} className="bg-zinc-900/30 border border-zinc-800/50 rounded-2xl p-6 flex items-center space-x-6">
              <div className="text-zinc-500 text-sm font-bold uppercase tracking-tighter w-20">
                {new Date(event.date).getFullYear()}
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-bold text-zinc-300 uppercase">{event.title}</h4>
                <p className="text-zinc-600 text-xs">{event.location} • {event.venue}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
