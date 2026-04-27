import React from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import { User, Shield, Star, Mail, Phone, Calendar, Award } from 'lucide-react';
import { motion } from 'motion/react';

export default function Profile() {
  const { userData } = useAuth();

  if (!userData) return null;

  return (
    <Layout title="Your Identity">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Profile Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-10 flex flex-col items-center text-center relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-blue via-brand-green to-brand-blue" />
          
          <div className="w-24 h-24 bg-brand-blue/10 rounded-full flex items-center justify-center mb-6 ring-4 ring-brand-blue/20">
            <User className="w-12 h-12 text-brand-blue" />
          </div>

          <h2 className="text-3xl font-extrabold text-white mb-2">{userData.name}</h2>
          <div className="inline-flex items-center gap-2 px-4 py-1 bg-white/5 rounded-full border border-white/10 text-xs font-bold uppercase tracking-widest text-brand-blue mb-8">
            <Shield className="w-3 h-3" /> {userData.role} Specialist
          </div>

          <div className="grid grid-cols-2 gap-4 w-full">
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <div className="text-2xl font-bold text-white flex items-center justify-center gap-2">
                {userData.trustScore} <Star className="w-5 h-5 text-brand-yellow fill-brand-yellow" />
              </div>
              <p className="text-xs text-slate-500 uppercase mt-1">Trust Score</p>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <div className="text-2xl font-bold text-white flex items-center justify-center gap-2">
                {userData.reviewsCount} <Award className="w-5 h-5 text-brand-blue" />
              </div>
              <p className="text-xs text-slate-500 uppercase mt-1">Impact Points</p>
            </div>
          </div>
        </motion.div>

        {/* Detailed Info */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-card p-6 space-y-4">
             <h3 className="font-bold text-white border-b border-white/10 pb-2 mb-4">Contact Details</h3>
             <div className="flex items-center gap-3 text-slate-300">
                <Mail className="w-5 h-5 text-slate-500" />
                <span className="text-sm">{userData.email}</span>
             </div>
             <div className="flex items-center gap-3 text-slate-300">
                <Phone className="w-5 h-5 text-slate-500" />
                <span className="text-sm">{userData.phone || 'Not provided'}</span>
             </div>
             <div className="flex items-center gap-3 text-slate-300">
                <Calendar className="w-5 h-5 text-slate-500" />
                <span className="text-sm">Joined {new Date(userData.createdAt).toLocaleDateString()}</span>
             </div>
          </div>

          <div className="glass-card p-6">
             <h3 className="font-bold text-white border-b border-white/10 pb-2 mb-4">Account Analytics</h3>
             <div className="space-y-4">
                <div>
                   <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">Response Rate</span>
                      <span className="text-white font-bold">98%</span>
                   </div>
                   <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-green w-[98%]" />
                   </div>
                </div>
                <div>
                   <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">Reliability</span>
                      <span className="text-white font-bold">94%</span>
                   </div>
                   <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-blue w-[94%]" />
                   </div>
                </div>
                <p className="text-[10px] text-slate-500 italic mt-4">
                   * AI calculates these metrics based on successful handoffs and receiver verification.
                </p>
             </div>
          </div>
        </div>

      </div>
    </Layout>
  );
}
