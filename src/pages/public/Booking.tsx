import { useState } from 'react';
import { motion } from 'motion/react';
import { Send, CheckCircle2, AlertCircle, Mail, User, MessageSquare, Tag } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const bookingSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  subject: z.string().min(5, 'Subject is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type BookingFormData = z.infer<typeof bookingSchema>;

export default function Booking() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema)
  });

  const onSubmit = async (data: BookingFormData) => {
    setIsSubmitting(true);
    setError(null);
    try {
      await addDoc(collection(db, 'bookings'), {
        ...data,
        status: 'pending',
        createdAt: serverTimestamp(),
      });
      setIsSuccess(true);
      reset();
    } catch (err) {
      console.error("Error submitting booking:", err);
      setError("Something went wrong. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
        {/* Info Column */}
        <div className="space-y-12">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none">
              Get In <span className="text-orange-500">Touch</span>
            </h1>
            <p className="text-zinc-400 text-lg max-w-xl">
              For booking inquiries, press requests, or fan messages, please use the form. Our management team will get back to you shortly.
            </p>
          </div>

          <div className="space-y-8">
            <div className="flex items-start space-x-6">
              <div className="p-4 bg-zinc-900 rounded-2xl text-orange-500 border border-zinc-800">
                <Mail size={24} />
              </div>
              <div>
                <h3 className="text-white font-bold uppercase tracking-widest text-sm mb-1">Management</h3>
                <p className="text-zinc-500">mgmt@bigclemzy.com</p>
              </div>
            </div>
            <div className="flex items-start space-x-6">
              <div className="p-4 bg-zinc-900 rounded-2xl text-purple-500 border border-zinc-800">
                <Tag size={24} />
              </div>
              <div>
                <h3 className="text-white font-bold uppercase tracking-widest text-sm mb-1">Press & Media</h3>
                <p className="text-zinc-500">press@bigclemzy.com</p>
              </div>
            </div>
          </div>

          <div className="p-8 bg-gradient-to-br from-zinc-900 to-black border border-zinc-800 rounded-3xl">
            <h4 className="text-white font-bold uppercase tracking-widest text-xs mb-4">Social Presence</h4>
            <div className="flex flex-wrap gap-4">
              {['Instagram', 'Twitter', 'Facebook', 'TikTok'].map(platform => (
                <a key={platform} href="#" className="px-4 py-2 bg-zinc-800 text-zinc-400 rounded-full text-xs font-bold hover:bg-white hover:text-black transition-all">
                  {platform}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Form Column */}
        <div className="relative">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-zinc-900/50 border border-zinc-800 rounded-[2.5rem] p-8 md:p-12"
          >
            {isSuccess ? (
              <div className="text-center py-12 space-y-6">
                <div className="flex justify-center">
                  <div className="w-20 h-20 bg-orange-500/20 text-orange-500 rounded-full flex items-center justify-center">
                    <CheckCircle2 size={48} />
                  </div>
                </div>
                <h2 className="text-3xl font-black text-white uppercase tracking-tight">Message Sent!</h2>
                <p className="text-zinc-400">Thank you for reaching out. We'll be in touch soon.</p>
                <button 
                  onClick={() => setIsSuccess(false)}
                  className="px-10 py-4 bg-white text-black font-bold uppercase tracking-widest rounded-full hover:bg-orange-500 transition-colors"
                >
                  Send Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
                    <input 
                      {...register('name')}
                      type="text" 
                      placeholder="John Doe"
                      className="w-full bg-black border border-zinc-800 text-white pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:border-orange-500 transition-colors"
                    />
                  </div>
                  {errors.name && <p className="text-red-500 text-xs ml-2">{errors.name.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
                    <input 
                      {...register('email')}
                      type="email" 
                      placeholder="john@example.com"
                      className="w-full bg-black border border-zinc-800 text-white pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:border-orange-500 transition-colors"
                    />
                  </div>
                  {errors.email && <p className="text-red-500 text-xs ml-2">{errors.email.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Subject</label>
                  <div className="relative">
                    <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
                    <input 
                      {...register('subject')}
                      type="text" 
                      placeholder="Booking Inquiry"
                      className="w-full bg-black border border-zinc-800 text-white pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:border-orange-500 transition-colors"
                    />
                  </div>
                  {errors.subject && <p className="text-red-500 text-xs ml-2">{errors.subject.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-2">Message</label>
                  <div className="relative">
                    <MessageSquare className="absolute left-4 top-6 text-zinc-600" size={18} />
                    <textarea 
                      {...register('message')}
                      rows={5}
                      placeholder="Tell us more about your inquiry..."
                      className="w-full bg-black border border-zinc-800 text-white pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:border-orange-500 transition-colors resize-none"
                    />
                  </div>
                  {errors.message && <p className="text-red-500 text-xs ml-2">{errors.message.message}</p>}
                </div>

                {error && (
                  <div className="flex items-center space-x-2 text-red-500 bg-red-500/10 p-4 rounded-xl">
                    <AlertCircle size={18} />
                    <p className="text-sm">{error}</p>
                  </div>
                )}

                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-5 bg-orange-500 text-black font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-orange-400 transition-all flex items-center justify-center space-x-3 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send size={20} />
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
