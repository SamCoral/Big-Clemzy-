import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, Shield, ShieldAlert, ShieldCheck, Search, Trash2, Edit2, X, Save } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { UserProfile, UserRole } from '../../types';
import { useAuth } from '../../components/FirebaseProvider';
import ConfirmationModal from '../../components/ConfirmationModal';

export default function AdminUsers() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  const { profile: currentProfile } = useAuth();

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)));
    });
    return () => unsubscribe();
  }, []);

  const handleRoleChange = async (uid: string, role: UserRole) => {
    if (uid === currentProfile?.uid) {
      alert("You cannot change your own role.");
      return;
    }
    try {
      await updateDoc(doc(db, 'users', uid), { role });
    } catch (err) {
      console.error("Error updating user role:", err);
    }
  };

  const handleDelete = async () => {
    if (!userToDelete) return;
    try {
      await deleteDoc(doc(db, 'users', userToDelete));
      setUserToDelete(null);
    } catch (err) {
      console.error("Error deleting user:", err);
    }
  };

  const confirmDelete = (uid: string) => {
    if (uid === currentProfile?.uid) {
      alert("You cannot delete yourself.");
      return;
    }
    setUserToDelete(uid);
    setIsDeleteModalOpen(true);
  };

  const filteredUsers = users.filter(u => 
    u.displayName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'super_admin': return <ShieldAlert className="text-red-500" size={16} />;
      case 'editor': return <ShieldCheck className="text-purple-500" size={16} />;
      case 'moderator': return <Shield className="text-blue-500" size={16} />;
      default: return <Users className="text-zinc-500" size={16} />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
          <input 
            type="text" 
            placeholder="Search users..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 text-white pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-950/50">
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500">User</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500">Role</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500">Joined</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-zinc-500 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {filteredUsers.map((user) => (
              <tr key={user.uid} className="hover:bg-zinc-800/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 font-bold">
                      {user.displayName[0]}
                    </div>
                    <div>
                      <p className="font-bold text-white">{user.displayName}</p>
                      <p className="text-xs text-zinc-500">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-2">
                    {getRoleIcon(user.role)}
                    <select 
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.uid, e.target.value as UserRole)}
                      className="bg-transparent text-zinc-300 text-sm font-medium focus:outline-none cursor-pointer hover:text-white transition-colors capitalize"
                    >
                      <option value="super_admin">Super Admin</option>
                      <option value="editor">Editor</option>
                      <option value="moderator">Moderator</option>
                      <option value="fan">Fan</option>
                    </select>
                  </div>
                </td>
                <td className="px-6 py-4 text-zinc-400 text-sm">
                  {user.createdAt?.toDate ? new Date(user.createdAt.toDate()).toLocaleDateString() : 'Unknown'}
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => confirmDelete(user.uid)}
                    disabled={user.uid === currentProfile?.uid}
                    className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all disabled:opacity-20"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Remove User Profile"
        message="Are you sure you want to remove this user profile? This will not delete their authentication account, but they will lose their roles and permissions."
      />
    </div>
  );
}
