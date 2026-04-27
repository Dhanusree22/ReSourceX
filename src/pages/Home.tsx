import React from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { HandHelping, PackageOpen, Zap, ShieldCheck, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';

export default function Home() {
  const navigate = useNavigate();
  const { userData } = useAuth();

  return (
    <Layout title={`Welcome, ${userData?.name?.split(' ')[0] || 'Member'}`}>
      <div className="grid md:grid-cols-2 gap-8 mt-4">
        {/* Supply Option */}
        <motion.div 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/supplier')}
          className="glass-card p-10 cursor-pointer group relative overflow-hidden flex flex-col items-center text-center border-brand-green/20"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <HandHelping className="w-32 h-32 text-brand-green" />
          </div>
          <div className="w-20 h-20 bg-brand-green/20 rounded-3xl flex items-center justify-center mb-6 ring-4 ring-brand-green/10 group-hover:ring-brand-green/30 transition-all">
            <HandHelping className="w-10 h-10 text-brand-green" />
          </div>
          <h2 className="text-3xl font-bold mb-4">I want to Supply</h2>
          <p className="text-slate-400 max-w-sm">
            List available food, clothes, or other essentials. SmartFlow AI will match you with those in urgent need nearby.
          </p>
          <div className="mt-8 flex items-center gap-2 text-brand-green font-bold">
            Start Supplying <Zap className="w-4 h-4" />
          </div>
        </motion.div>

        {/* Receive Option */}
        <motion.div 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/receiver')}
          className="glass-card p-10 cursor-pointer group relative overflow-hidden flex flex-col items-center text-center border-brand-blue/20"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <PackageOpen className="w-32 h-32 text-brand-blue" />
          </div>
          <div className="w-20 h-20 bg-brand-blue/20 rounded-3xl flex items-center justify-center mb-6 ring-4 ring-brand-blue/10 group-hover:ring-brand-blue/30 transition-all">
            <PackageOpen className="w-10 h-10 text-brand-blue" />
          </div>
          <h2 className="text-3xl font-bold mb-4">I want to Receive</h2>
          <p className="text-slate-400 max-w-sm">
            Request resources you need. Our AI prioritizes emergency cases and finds the closest available supply for you.
          </p>
          <div className="mt-8 flex items-center gap-2 text-brand-blue font-bold">
            Request Help <Zap className="w-4 h-4" />
          </div>
        </motion.div>
      </div>

      {/* Trust & Stats Section */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 flex items-start gap-4">
          <div className="p-3 bg-brand-blue/10 rounded-xl text-brand-blue">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-white mb-1">Trust System</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every delivery is verified. Build your trust score (currently {userData?.trustScore || 100}) by helping others.
            </p>
          </div>
        </div>

        <div className="glass-card p-6 flex items-start gap-4">
          <div className="p-3 bg-brand-green/10 rounded-xl text-brand-green">
            <MapPin className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-white mb-1">Local Matching</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Our AI analyzes real-time geolocation to minimize delivery time and energy waste.
            </p>
          </div>
        </div>

        <div className="glass-card p-6 flex items-start gap-4">
          <div className="p-3 bg-brand-red/10 rounded-xl text-brand-red">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-white mb-1">AI Prioritization</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Urgent requests are dynamically ranked by Gemini AI to ensure life-saving aid reaches first.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
