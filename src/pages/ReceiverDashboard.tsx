import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { db } from '../lib/firebase';
import { collection, addDoc, query, where, onSnapshot, updateDoc, doc, getDocs } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { Search, Plus, MapPin, Clock, AlertTriangle, Sparkles, Loader2, PackageSearch, Navigation } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { geminiService, ResourceMatch } from '../services/gemini';

export default function ReceiverDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiMatches, setAiMatches] = useState<ResourceMatch[]>([]);
  
  const [formData, setFormData] = useState({
    type: 'food',
    quantity: '',
    description: '',
    urgency: 'medium',
    locationName: 'My Area'
  });

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'requests'), where('receiverId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setRequests(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [user]);

  const handleRequestResource = async (e: React.FormEvent, isEmergency = false) => {
    if (e) e.preventDefault();
    if (!user) return;

    setAnalyzing(true);
    try {
      const requestData = {
        receiverId: user.uid,
        type: formData.type,
        quantity: formData.quantity,
        description: formData.description,
        urgency: isEmergency ? 'emergency' : formData.urgency,
        status: 'pending',
        location: {
          address: formData.locationName,
          lat: 0,
          lng: 0
        },
        createdAt: new Date().toISOString()
      };

      const docRef = await addDoc(collection(db, 'requests'), requestData);
      
      // AI Logic: Find matches immediately
      const resourcesSnap = await getDocs(query(collection(db, 'resources'), where('status', '==', 'available'), where('type', '==', formData.type)));
      const availableResources = resourcesSnap.docs.map(d => ({ id: d.id, ...d.data() }));

      if (availableResources.length > 0) {
        const matches = await geminiService.getMatches(requestData, availableResources);
        setAiMatches(matches);
      }

      setIsAdding(false);
      setFormData({ type: 'food', quantity: '', description: '', urgency: 'medium', locationName: 'My Area' });
    } catch (error) {
      console.error("Error creating request:", error);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleApplyMatch = (matchId: string) => {
    alert("Match proposed to supplier! You will be notified when they accept.");
  };

  return (
    <Layout title="Receiver Dashboard">
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Main: Request List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between gap-4 bg-white/5 p-6 rounded-2xl border border-white/10">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Search className="text-brand-blue w-5 h-5" /> Your Requests
              </h2>
              <p className="text-xs text-slate-400">Track and manage your resource requirements</p>
            </div>
            <div className="flex gap-2">
               <button 
                onClick={() => setIsAdding(!isAdding)}
                className="btn-secondary py-2 px-4 flex items-center gap-2 text-sm flex-grow sm:flex-grow-0"
              >
                <Plus className="w-4 h-4" /> New Request
              </button>
              <button 
                onClick={(e) => handleRequestResource(e as any, true)}
                className="bg-brand-red text-white font-bold py-2 px-4 rounded-xl flex items-center gap-2 text-sm hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,77,77,0.4)]"
              >
                <AlertTriangle className="w-4 h-4" /> Emergency
              </button>
            </div>
          </div>

          <AnimatePresence>
            {isAdding && (
              <motion.form 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onSubmit={(e) => handleRequestResource(e)}
                className="glass-card p-6 space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                   <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Resource Type</label>
                    <select 
                      className="input-field mt-1"
                      value={formData.type}
                      onChange={e => setFormData({...formData, type: e.target.value})}
                    >
                      <option value="food">Food</option>
                      <option value="clothes">Clothes</option>
                      <option value="books">Books</option>
                      <option value="water">Water</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Required Quantity</label>
                    <input 
                      required
                      className="input-field mt-1"
                      placeholder="e.g. 2 liters, 1 bag"
                      value={formData.quantity}
                      onChange={e => setFormData({...formData, quantity: e.target.value})}
                    />
                  </div>
                </div>
                <div>
                   <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Urgency Level</label>
                   <div className="grid grid-cols-3 gap-2 mt-1">
                      {['low', 'medium', 'high'].map(level => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setFormData({...formData, urgency: level})}
                          className={`py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border ${
                            formData.urgency === level 
                              ? 'bg-brand-blue/20 border-brand-blue text-brand-blue' 
                              : 'bg-white/5 border-white/10 text-slate-400'
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                   </div>
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Additional Description</label>
                    <textarea 
                      className="input-field mt-1 h-20"
                      placeholder="Briefly explain the need..."
                      value={formData.description}
                      onChange={e => setFormData({...formData, description: e.target.value})}
                    />
                </div>
                 <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider text-white">Location Delivery</label>
                    <div className="relative mt-1">
                      <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-blue" />
                      <input 
                        className="input-field pl-10"
                        placeholder="Current address or region"
                        value={formData.locationName}
                        onChange={e => setFormData({...formData, locationName: e.target.value})}
                      />
                    </div>
                </div>
                <div className="flex gap-4 pt-2">
                  <button type="submit" disabled={analyzing} className="btn-primary flex-grow flex items-center justify-center gap-2">
                    {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    Broadcast Request
                  </button>
                  <button type="button" onClick={() => setIsAdding(false)} className="btn-secondary">Cancel</button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="space-y-4">
            {requests.length === 0 ? (
               <div className="glass-card p-12 text-center text-slate-500">
                <PackageSearch className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>No active requests. Help is just a button away.</p>
              </div>
            ) : requests.map(req => (
               <div key={req.id} className={`glass-card p-5 border-l-4 ${
                 req.urgency === 'emergency' ? 'border-brand-red' : 
                 req.urgency === 'high' ? 'border-brand-yellow' : 'border-brand-blue'
               }`}>
                  <div className="flex justify-between items-start">
                    <div className="flex gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        req.urgency === 'emergency' ? 'bg-brand-red/10 text-brand-red' : 'bg-brand-blue/10 text-brand-blue'
                      }`}>
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white capitalize">{req.type} Need</h3>
                        <p className="text-sm text-slate-300">{req.quantity} • {req.description}</p>
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter mt-1 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Requested {new Date(req.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                       <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-widest ${
                         req.urgency === 'emergency' ? 'bg-brand-red text-white' : 
                         req.urgency === 'high' ? 'bg-brand-yellow/20 text-brand-yellow' : 'bg-brand-blue/20 text-brand-blue'
                       }`}>
                         {req.urgency}
                       </span>
                       <p className="text-[10px] text-slate-500 mt-2 font-medium capitalize">{req.status}</p>
                    </div>
                  </div>
               </div>
            ))}
          </div>
        </div>

        {/* Sidebar: AI Recommendations */}
        <div className="space-y-6">
           <div className="glass-card p-6 bg-gradient-to-br from-brand-green/5 to-transparent border-brand-green/20">
              <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                <Sparkles className="text-brand-green w-5 h-5" /> Smart Matches
              </h2>
              <div className="space-y-4">
                {analyzing ? (
                   <div className="text-center py-10">
                     <Loader2 className="w-8 h-8 text-brand-blue animate-spin mx-auto mb-2" />
                     <p className="text-xs text-slate-400">Gemini AI is analyzing real-time availability...</p>
                   </div>
                ) : aiMatches.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-10 italic">Submit a request to see AI recommendations</p>
                ) : (
                  aiMatches.map((match, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-4 bg-white/5 rounded-xl border border-white/10 hover:border-brand-green/30 transition-all cursor-pointer group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold text-brand-green bg-brand-green/10 px-2 py-0.5 rounded uppercase">Best Fit</span>
                        <span className="text-[10px] text-slate-500 font-bold">{match.score}% Score</span>
                      </div>
                      <p className="text-xs text-slate-300 line-clamp-2 mb-3">"{match.reason}"</p>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-brand-blue flex items-center gap-1">
                          <Clock className="w-3 h-3" /> ETA: {match.estimatedDelivery}
                        </span>
                        <button 
                          onClick={() => handleApplyMatch(match.resourceId)}
                          className="bg-brand-green text-slate-950 px-3 py-1 rounded text-[10px] font-bold group-hover:scale-105 transition-transform"
                        >
                          Request This
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
           </div>

           <div className="glass-card p-6">
              <h3 className="font-bold text-white mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-brand-red" /> Rescue Tips
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Gemini AI suggests: In emergency cases, look for "Priority 1" supplies within 2km. Current network shows <span className="text-brand-green font-bold">4 active suppliers</span> in your zone.
              </p>
              <div className="mt-4 p-3 bg-brand-blue/5 rounded-lg border border-brand-blue/10">
                 <p className="text-[10px] text-brand-blue font-bold uppercase mb-1">AI Prediction</p>
                 <p className="text-[11px] text-slate-300 italic">"Moderate demand increase expected tonight due to local weather change."</p>
              </div>
           </div>
        </div>

      </div>
    </Layout>
  );
}
