import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, Trash2, Search, Image as ImageIcon, X, Save } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { GalleryImage } from '../../types';
import { useForm } from 'react-hook-form';
import ConfirmationModal from '../../components/ConfirmationModal';

export default function AdminGallery() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [imageToDelete, setImageToDelete] = useState<string | null>(null);

  const { register, handleSubmit, reset } = useForm<Partial<GalleryImage>>();

  useEffect(() => {
    const q = query(collection(db, 'gallery'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setImages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GalleryImage)));
    });
    return () => unsubscribe();
  }, []);

  const onSubmit = async (data: Partial<GalleryImage>) => {
    try {
      await addDoc(collection(db, 'gallery'), {
        ...data,
        createdAt: serverTimestamp(),
      });
      closeModal();
    } catch (err) {
      console.error("Error saving image:", err);
    }
  };

  const handleDelete = async () => {
    if (!imageToDelete) return;
    try {
      await deleteDoc(doc(db, 'gallery', imageToDelete));
      setImageToDelete(null);
    } catch (err) {
      console.error("Error deleting image:", err);
    }
  };

  const confirmDelete = (id: string) => {
    setImageToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    reset();
  };

  const filteredImages = images.filter(img => img.caption?.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
          <input 
            type="text" 
            placeholder="Search by caption..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 text-white pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-500 transition-all flex items-center justify-center space-x-2"
        >
          <Plus size={20} />
          <span>Add New Photo</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {filteredImages.map((image) => (
          <motion.div
            key={image.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="group relative aspect-square bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden"
          >
            <img src={image.url} alt={image.caption} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-4">
              <button 
                onClick={() => confirmDelete(image.id)}
                className="self-end p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                <Trash2 size={16} />
              </button>
              <p className="text-white text-xs font-medium truncate">{image.caption || 'No caption'}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredImages.length === 0 && (
        <div className="py-20 text-center space-y-4">
          <ImageIcon size={48} className="mx-auto text-zinc-800" />
          <p className="text-zinc-500">No photos found. Upload your first shot!</p>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Photo"
        message="Are you sure you want to delete this photo? This action cannot be undone."
      />

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl relative"
          >
            <button onClick={closeModal} className="absolute top-6 right-6 text-zinc-500 hover:text-white">
              <X size={24} />
            </button>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-8">
              Add New Photo
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Image URL</label>
                <input {...register('url')} className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Caption (Optional)</label>
                <input {...register('caption')} className="w-full bg-black border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500" />
              </div>
              <div className="pt-4">
                <button type="submit" className="w-full py-4 bg-purple-600 text-white font-black uppercase tracking-widest rounded-xl hover:bg-purple-500 transition-all flex items-center justify-center space-x-2">
                  <Save size={20} />
                  <span>Upload Photo</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
