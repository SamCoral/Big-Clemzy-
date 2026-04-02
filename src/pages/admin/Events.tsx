import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, Trash2, Edit2, Search, Calendar as CalendarIcon, X, Save, MapPin } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { cn } from '../../lib/utils';
import { Event } from '../../types';
import { useForm } from 'react-hook-form';
import ConfirmationModal from '../../components/ConfirmationModal';

export default function AdminEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<string | null>(null);

  const { register, handleSubmit, reset, setValue } = useForm<Partial<Event>>();

  useEffect(() => {
    const q = query(collection(db, 'events'), orderBy('date', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setEvents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Event)));
    });
    return () => unsubscribe();
  }, []);

  const onSubmit = async (data: Partial<Event>) => {
    try {
      const eventData = {
        ...data,
        isPast: new Date(data.date!) < new Date(),
      };

      if (editingEvent) {
        await updateDoc(doc(db, 'events', editingEvent.id), {
          ...eventData,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'events'), {
          ...eventData,
          createdAt: serverTimestamp(),
        });
      }
      closeModal();
    } catch (err) {
      console.error("Error saving event:", err);
    }
  };

  const handleDelete = async () => {
    if (!eventToDelete) return;
    try {
      await deleteDoc(doc(db, 'events', eventToDelete));
      setEventToDelete(null);
    } catch (err) {
      console.error("Error deleting event:", err);
    }
  };

  const confirmDelete = (id: string) => {
    setEventToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const openModal = (event?: Event) => {
    if (event) {
      setEditingEvent(event);
      setValue('title', event.title);
      setValue('date', event.date.slice(0, 16)); // Format for datetime-local
      setValue('location', event.location);
      setValue('venue', event.venue);
      setValue('ticketUrl', event.ticketUrl);
    } else {
      setEditingEvent(null);
      reset();
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingEvent(null);
    reset();
  };

  const filteredEvents = events.filter(e => e.title.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
          <input 
            type="text" 
            placeholder="Search events..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 text-white pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>
        <button 
          onClick={() => openModal()}
          className="px-6 py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-500 transition-all flex items-center justify-center space-x-2"
        >
          <Plus size={20} />
          <span>Add New Event</span>
        </button>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-950/50">
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500">Event</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500">Date & Time</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500">Location</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {filteredEvents.map((event) => (
              <tr key={event.id} className={cn(
                "hover:bg-zinc-800/30 transition-colors",
                event.isPast ? "opacity-50" : ""
              )}>
                <td className="px-6 py-4">
                  <span className="font-bold text-white">{event.title}</span>
                  {event.isPast && <span className="ml-2 text-[10px] bg-zinc-800 text-zinc-500 px-2 py-0.5 rounded-full uppercase tracking-tighter">Past</span>}
                </td>
                <td className="px-6 py-4 text-zinc-400 text-sm">
                  {new Date(event.date).toLocaleString()}
                </td>
                <td className="px-6 py-4 text-zinc-400 text-sm">
                  <div className="flex items-center space-x-1">
                    <MapPin size={14} className="text-zinc-600" />
                    <span>{event.location}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end space-x-2">
                    <button onClick={() => openModal(event)} className="p-2 text-zinc-400 hover:text-purple-500 hover:bg-purple-500/10 rounded-lg transition-all">
                      <Edit2 size={18} />
                    </button>
                    <button onClick={() => confirmDelete(event.id)} className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredEvents.length === 0 && (
          <div className="py-20 text-center space-y-4">
            <CalendarIcon size={48} className="mx-auto text-zinc-800" />
            <p className="text-zinc-500">No events found. Schedule your next show!</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Event"
        message="Are you sure you want to delete this event? This action cannot be undone."
      />

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl relative"
          >
            <button onClick={closeModal} className="absolute top-6 right-6 text-zinc-500 hover:text-white">
              <X size={24} />
            </button>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-8">
              {editingEvent ? 'Edit Event' : 'Add New Event'}
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Event Title</label>
                <input {...register('title')} className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Date & Time</label>
                <input {...register('date')} type="datetime-local" className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Venue Name</label>
                <input {...register('venue')} className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Location (City, Country)</label>
                <input {...register('location')} className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Ticket URL (Optional)</label>
                <input {...register('ticketUrl')} className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" />
              </div>
              <div className="md:col-span-2 pt-4">
                <button type="submit" className="w-full py-4 bg-purple-600 text-white font-black uppercase tracking-widest rounded-xl hover:bg-purple-500 transition-all flex items-center justify-center space-x-2">
                  <Save size={20} />
                  <span>Save Event</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
