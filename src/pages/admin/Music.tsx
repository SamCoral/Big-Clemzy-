import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, Trash2, Edit2, Search, Music as MusicIcon, X, Save } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Track } from '../../types';
import { useForm } from 'react-hook-form';
import ConfirmationModal from '../../components/ConfirmationModal';

export default function AdminMusic() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrack, setEditingTrack] = useState<Track | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [trackToDelete, setTrackToDelete] = useState<string | null>(null);

  const { register, handleSubmit, reset, setValue } = useForm<Partial<Track>>();

  useEffect(() => {
    const q = query(collection(db, 'tracks'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTracks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Track)));
    });
    return () => unsubscribe();
  }, []);

  const onSubmit = async (data: Partial<Track>) => {
    try {
      if (editingTrack) {
        await updateDoc(doc(db, 'tracks', editingTrack.id), {
          ...data,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'tracks'), {
          ...data,
          createdAt: serverTimestamp(),
        });
      }
      closeModal();
    } catch (err) {
      console.error("Error saving track:", err);
    }
  };

  const handleDelete = async () => {
    if (!trackToDelete) return;
    try {
      await deleteDoc(doc(db, 'tracks', trackToDelete));
      setTrackToDelete(null);
    } catch (err) {
      console.error("Error deleting track:", err);
    }
  };

  const confirmDelete = (id: string) => {
    setTrackToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const openModal = (track?: Track) => {
    if (track) {
      setEditingTrack(track);
      setValue('title', track.title);
      setValue('coverUrl', track.coverUrl);
      setValue('spotifyUrl', track.spotifyUrl);
      setValue('soundcloudUrl', track.soundcloudUrl);
      setValue('releaseDate', track.releaseDate);
    } else {
      setEditingTrack(null);
      reset();
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTrack(null);
    reset();
  };

  const filteredTracks = tracks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
          <input 
            type="text" 
            placeholder="Search tracks..." 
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
          <span>Add New Track</span>
        </button>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-950/50">
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500">Track</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500">Release Date</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500">Platforms</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {filteredTracks.map((track) => (
              <tr key={track.id} className="hover:bg-zinc-800/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-4">
                    <img src={track.coverUrl} alt={track.title} className="w-12 h-12 rounded-lg object-cover" referrerPolicy="no-referrer" />
                    <span className="font-bold text-white">{track.title}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-zinc-400 text-sm">
                  {new Date(track.releaseDate).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  <div className="flex space-x-2">
                    {track.spotifyUrl && <div className="w-2 h-2 rounded-full bg-green-500" title="Spotify" />}
                    {track.soundcloudUrl && <div className="w-2 h-2 rounded-full bg-orange-500" title="SoundCloud" />}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end space-x-2">
                    <button onClick={() => openModal(track)} className="p-2 text-zinc-400 hover:text-purple-500 hover:bg-purple-500/10 rounded-lg transition-all">
                      <Edit2 size={18} />
                    </button>
                    <button onClick={() => confirmDelete(track.id)} className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredTracks.length === 0 && (
          <div className="py-20 text-center space-y-4">
            <MusicIcon size={48} className="mx-auto text-zinc-800" />
            <p className="text-zinc-500">No tracks found. Add your first release!</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Track"
        message="Are you sure you want to delete this track? This action cannot be undone."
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
              {editingTrack ? 'Edit Track' : 'Add New Track'}
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Track Title</label>
                <input {...register('title')} className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Cover Image URL</label>
                <input {...register('coverUrl')} className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Release Date</label>
                <input {...register('releaseDate')} type="date" className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Spotify URL (Optional)</label>
                <input {...register('spotifyUrl')} className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">SoundCloud URL (Optional)</label>
                <input {...register('soundcloudUrl')} className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" />
              </div>
              <div className="md:col-span-2 pt-4">
                <button type="submit" className="w-full py-4 bg-purple-600 text-white font-black uppercase tracking-widest rounded-xl hover:bg-purple-500 transition-all flex items-center justify-center space-x-2">
                  <Save size={20} />
                  <span>Save Track</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
