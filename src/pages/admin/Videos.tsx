import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, Trash2, Edit2, Search, Video as VideoIcon, X, Save } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Video } from '../../types';
import { useForm } from 'react-hook-form';
import ConfirmationModal from '../../components/ConfirmationModal';

export default function AdminVideos() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [videoToDelete, setVideoToDelete] = useState<string | null>(null);

  const { register, handleSubmit, reset, setValue } = useForm<Partial<Video>>();

  useEffect(() => {
    const q = query(collection(db, 'videos'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setVideos(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Video)));
    });
    return () => unsubscribe();
  }, []);

  const onSubmit = async (data: Partial<Video>) => {
    try {
      if (editingVideo) {
        await updateDoc(doc(db, 'videos', editingVideo.id), {
          ...data,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'videos'), {
          ...data,
          createdAt: serverTimestamp(),
        });
      }
      closeModal();
    } catch (err) {
      console.error("Error saving video:", err);
    }
  };

  const handleDelete = async () => {
    if (!videoToDelete) return;
    try {
      await deleteDoc(doc(db, 'videos', videoToDelete));
      setVideoToDelete(null);
    } catch (err) {
      console.error("Error deleting video:", err);
    }
  };

  const confirmDelete = (id: string) => {
    setVideoToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const openModal = (video?: Video) => {
    if (video) {
      setEditingVideo(video);
      setValue('title', video.title);
      setValue('thumbnailUrl', video.thumbnailUrl);
      setValue('videoUrl', video.videoUrl);
      setValue('platform', video.platform);
      setValue('releaseDate', video.releaseDate);
    } else {
      setEditingVideo(null);
      reset();
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingVideo(null);
    reset();
  };

  const filteredVideos = videos.filter(v => v.title.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
          <input 
            type="text" 
            placeholder="Search videos..." 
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
          <span>Add New Video</span>
        </button>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-950/50">
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500">Video</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500">Platform</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500">Release Date</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {filteredVideos.map((video) => (
              <tr key={video.id} className="hover:bg-zinc-800/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-4">
                    <img src={video.thumbnailUrl} alt={video.title} className="w-16 h-9 rounded-lg object-cover" referrerPolicy="no-referrer" />
                    <span className="font-bold text-white">{video.title}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 bg-zinc-800 text-zinc-400 text-[10px] font-bold uppercase tracking-widest rounded-full border border-zinc-700">
                    {video.platform}
                  </span>
                </td>
                <td className="px-6 py-4 text-zinc-400 text-sm">
                  {new Date(video.releaseDate).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end space-x-2">
                    <button onClick={() => openModal(video)} className="p-2 text-zinc-400 hover:text-purple-500 hover:bg-purple-500/10 rounded-lg transition-all">
                      <Edit2 size={18} />
                    </button>
                    <button onClick={() => confirmDelete(video.id)} className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredVideos.length === 0 && (
          <div className="py-20 text-center space-y-4">
            <VideoIcon size={48} className="mx-auto text-zinc-800" />
            <p className="text-zinc-500">No videos found. Add your first visual!</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Video"
        message="Are you sure you want to delete this video? This action cannot be undone."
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
              {editingVideo ? 'Edit Video' : 'Add New Video'}
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Video Title</label>
                <input {...register('title')} className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Thumbnail URL</label>
                <input {...register('thumbnailUrl')} className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Release Date</label>
                <input {...register('releaseDate')} type="date" className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Video URL (YouTube/Vimeo)</label>
                <input {...register('videoUrl')} className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Platform</label>
                <select {...register('platform')} className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500">
                  <option value="youtube">YouTube</option>
                  <option value="vimeo">Vimeo</option>
                </select>
              </div>
              <div className="md:col-span-2 pt-4">
                <button type="submit" className="w-full py-4 bg-purple-600 text-white font-black uppercase tracking-widest rounded-xl hover:bg-purple-500 transition-all flex items-center justify-center space-x-2">
                  <Save size={20} />
                  <span>Save Video</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
