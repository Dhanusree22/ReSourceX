import React from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { HandHelping, PackageOpen, Zap, ShieldCheck, MapPin, ChevronRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';

export default function Home() {
  const navigate = useNavigate();
  const { userData } = useAuth();

  return (
    <Layout title={`System Overview`}>
      <div className="mb-10 p-8 glass-card bg-slate-900 border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-20">
          <Sparkles className="w-32 h-32 text-brand-blue" />
        </div>
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-3xl font-extrabold text-white mb-4 tracking-tight">
            Connecting Needs with Logistics Priority.
          </h2>
          <p className="text-slate-400 text-lg mb-6 leading-relaxed">
            Welcome, {userData?.name || 'Member'}. SmartFlow AI is currently monitoring <span className="text-brand-blue font-bold">12 nearby suppliers</span> and <span className="text-brand-amber font-bold">8 active requests</span> in your zone.
          </p>
          <div className="flex gap-4">
             <button onClick={() => navigate('/receiver')} className="btn-primary flex items-center gap-2">
               Request Help <ChevronRight className="w-4 h-4" />
             </button>
             <button onClick={() => navigate('/supplier')} className="btn-secondary bg-transparent border-slate-700 text-slate-300 hover:bg-slate-800">
               Supplier Dashboard
             </button>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <motion.div 
          whileHover={{ y: -4 }}
          className="glass-card p-8 flex flex-col items-start"
        >
          <div className="w-12 h-12 bg-emerald-50 rounded-lg flex items-center justify-center mb-6 text-emerald-600 border border-emerald-100">
            <HandHelping className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-3">Resource Supply</h3>
          <p className="text-slate-500 text-sm mb-6 leading-relaxed">
            Register your available inventory. Our AI matching engine optimizes redistribution based on perishability, distance, and critical need scores.
          </p>
          <button 
            onClick={() => navigate('/supplier')}
            className="text-brand-blue font-bold text-sm flex items-center gap-1 hover:gap-2 transition-all mt-auto"
          >
            Manage Provisions <ChevronRight className="w-4 h-4" />
          </button>
        </motion.div>

        <motion.div 
          whileHover={{ y: -4 }}
          className="glass-card p-8 flex flex-col items-start"
        >
          <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-6 text-brand-blue border border-blue-100">
            <PackageOpen className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-3">Community Requests</h3>
          <p className="text-slate-500 text-sm mb-6 leading-relaxed">
            Submit requirements for your local facility or family. Emergency requests are prioritized instantly and broadcast to all active tier-1 providers.
          </p>
          <button 
            onClick={() => navigate('/receiver')}
            className="text-brand-blue font-bold text-sm flex items-center gap-1 hover:gap-2 transition-all mt-auto"
          >
            Create New Request <ChevronRight className="w-4 h-4" />
          </button>
        </motion.div>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="flex items-center gap-4 p-4 border-l-2 border-slate-200">
           <ShieldCheck className="w-5 h-5 text-slate-400" />
           <div>
             <p className="text-sm font-bold text-slate-900">End-to-End Verification</p>
             <p className="text-[10px] text-slate-500 uppercase tracking-widest font-medium">Secured by Match-Verify</p>
           </div>
        </div>
        <div className="flex items-center gap-4 p-4 border-l-2 border-slate-200">
           <MapPin className="w-5 h-5 text-slate-400" />
           <div>
             <p className="text-sm font-bold text-slate-900">Zonal Distribution</p>
             <p className="text-[10px] text-slate-500 uppercase tracking-widest font-medium">Real-time GPS Tracking</p>
           </div>
        </div>
        <div className="flex items-center gap-4 p-4 border-l-2 border-slate-200">
           <Zap className="w-5 h-5 text-slate-400" />
           <div>
             <p className="text-sm font-bold text-slate-900">AI Priority Engine</p>
             <p className="text-[10px] text-slate-500 uppercase tracking-widest font-medium">Gemini 1.5 Pro Analysis</p>
           </div>
        </div>
      </div>
    </Layout>
  );
}
