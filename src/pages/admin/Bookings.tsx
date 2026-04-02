import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Mail, Trash2, Search, CheckCircle2, Archive, Clock, User } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { cn } from '../../lib/utils';
import { BookingInquiry } from '../../types';
import ConfirmationModal from '../../components/ConfirmationModal';

export default function AdminBookings() {
  const [bookings, setBookings] = useState<BookingInquiry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'reviewed' | 'archived'>('all');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [bookingToDelete, setBookingToDelete] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setBookings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BookingInquiry)));
    });
    return () => unsubscribe();
  }, []);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'bookings', id), { status });
    } catch (err) {
      console.error("Error updating booking status:", err);
    }
  };

  const handleDelete = async () => {
    if (!bookingToDelete) return;
    try {
      await deleteDoc(doc(db, 'bookings', bookingToDelete));
      setBookingToDelete(null);
    } catch (err) {
      console.error("Error deleting booking:", err);
    }
  };

  const confirmDelete = (id: string) => {
    setBookingToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = b.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         b.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         b.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || b.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
          <input 
            type="text" 
            placeholder="Search inquiries..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 text-white pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>
        <div className="flex bg-zinc-900 border border-zinc-800 rounded-xl p-1">
          {(['all', 'pending', 'reviewed', 'archived'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all",
                filter === f ? "bg-purple-600 text-white shadow-lg" : "text-zinc-500 hover:text-white"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filteredBookings.map((booking) => (
          <motion.div
            key={booking.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 flex flex-col md:flex-row gap-8"
          >
            <div className="flex-1 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 font-bold">
                    <User size={20} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{booking.name}</h3>
                    <p className="text-zinc-500 text-sm">{booking.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-zinc-600 font-bold uppercase tracking-widest mb-1">Received</p>
                  <p className="text-sm text-zinc-400">
                    {booking.createdAt?.toDate ? new Date(booking.createdAt.toDate()).toLocaleString() : 'Just now'}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-bold text-purple-500 uppercase tracking-widest">Subject: {booking.subject}</h4>
                <p className="text-zinc-300 leading-relaxed bg-black/30 p-6 rounded-2xl border border-zinc-800/50">
                  {booking.message}
                </p>
              </div>
            </div>

            <div className="md:w-48 flex flex-col justify-between border-t md:border-t-0 md:border-l border-zinc-800 pt-6 md:pt-0 md:pl-8 space-y-4">
              <div className="space-y-4">
                <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-[0.2em]">Status Control</p>
                <div className="space-y-2">
                  <button 
                    onClick={() => handleStatusChange(booking.id, 'reviewed')}
                    className={cn(
                      "w-full flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all",
                      booking.status === 'reviewed' ? "bg-green-500/20 text-green-500 border border-green-500/30" : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                    )}
                  >
                    <CheckCircle2 size={14} />
                    <span>Reviewed</span>
                  </button>
                  <button 
                    onClick={() => handleStatusChange(booking.id, 'archived')}
                    className={cn(
                      "w-full flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all",
                      booking.status === 'archived' ? "bg-zinc-700 text-zinc-300 border border-zinc-600" : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                    )}
                  >
                    <Archive size={14} />
                    <span>Archive</span>
                  </button>
                  <button 
                    onClick={() => handleStatusChange(booking.id, 'pending')}
                    className={cn(
                      "w-full flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all",
                      booking.status === 'pending' ? "bg-orange-500/20 text-orange-500 border border-orange-500/30" : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                    )}
                  >
                    <Clock size={14} />
                    <span>Pending</span>
                  </button>
                </div>
              </div>
              
              <button 
                onClick={() => confirmDelete(booking.id)}
                className="w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg text-xs font-bold text-red-500 hover:bg-red-500/10 transition-all"
              >
                <Trash2 size={14} />
                <span>Delete Inquiry</span>
              </button>
            </div>
          </motion.div>
        ))}

        {filteredBookings.length === 0 && (
          <div className="py-20 text-center space-y-4">
            <Mail size={48} className="mx-auto text-zinc-800" />
            <p className="text-zinc-500">No inquiries found.</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Inquiry"
        message="Are you sure you want to delete this booking inquiry? This action cannot be undone."
      />
    </div>
  );
}
