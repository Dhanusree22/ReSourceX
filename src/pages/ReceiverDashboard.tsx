import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { db } from '../lib/firebase';
import { collection, addDoc, query, where, onSnapshot, getDocs } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { Search, Plus, MapPin, Clock, AlertTriangle, Sparkles, Loader2, PackageSearch, Navigation, ChevronRight } from 'lucide-react';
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

      await addDoc(collection(db, 'requests'), requestData);
      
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

  return (
    <Layout title="Receiver Network">
      <div className="grid lg:grid-cols-12 gap-8">
        
        {/* New Request Form (Col-span-5) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="glass-card p-6 flex flex-col h-full">
            <h3 className="text-sm font-bold text-slate-800 mb-6 flex items-center gap-2">
              <span className="w-1 h-4 bg-brand-blue rounded-full"></span>New Resource Request
            </h3>
            
            <form onSubmit={(e) => handleRequestResource(e)} className="space-y-5 flex-1">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Resource Type</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-sm focus:border-brand-blue outline-none"
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value})}
                >
                  <option value="food">Fresh Produce / Food</option>
                  <option value="water">Clean Drinking Water</option>
                  <option value="clothes">Winter Clothing</option>
                  <option value="books">Educational Materials</option>
                  <option value="other">Other Necessities</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Quantity</label>
                  <input 
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-sm focus:border-brand-blue outline-none"
                    placeholder="e.g. 10 kg"
                    value={formData.quantity}
                    onChange={e => setFormData({...formData, quantity: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Priority</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-sm font-semibold text-brand-amber focus:border-brand-blue outline-none"
                    value={formData.urgency}
                    onChange={e => setFormData({...formData, urgency: e.target.value})}
                  >
                    <option value="low">Normal</option>
                    <option value="medium">Medium</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Description</label>
                <textarea 
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-sm h-24 resize-none focus:border-brand-blue outline-none"
                  placeholder="Additional context for the AI prioritization model..."
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Delivery Location</label>
                <div className="relative">
                  <Navigation className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input 
                    className="w-full bg-slate-50 border border-slate-200 rounded p-2 pl-8 text-sm focus:border-brand-blue outline-none"
                    placeholder="Enter district or coordinates"
                    value={formData.locationName}
                    onChange={e => setFormData({...formData, locationName: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="submit" 
                  disabled={analyzing}
                  className="flex-1 py-2.5 bg-brand-blue hover:bg-brand-blue-hover text-white rounded font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  Submit & Analyze
                </button>
              </div>
            </form>
          </div>

          <div className="glass-card p-6 border-l-4 border-brand-red">
             <h3 className="text-xs font-bold text-slate-800 mb-2 uppercase tracking-wider flex items-center gap-2">
               <AlertTriangle className="w-4 h-4 text-brand-red" /> Critical Alert
             </h3>
             <p className="text-[11px] text-slate-500 leading-relaxed">
               For life-threatening emergencies, use the global high-priority broadcast button. AI will instantly alert all tier-1 couriers within a 5km radius.
             </p>
          </div>
        </div>

        {/* AI Live Matching (Col-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900 rounded-xl shadow-xl p-6 border border-slate-800 relative overflow-hidden flex flex-col min-h-[400px]">
             <div className="absolute top-0 right-0 p-4 opacity-10">
               <div className="w-32 h-32 border-4 border-brand-blue rounded-full animate-pulse"></div>
             </div>
             
             <div className="flex justify-between items-start mb-6">
               <h2 className="text-sm font-bold text-white flex items-center gap-2 italic">
                 <span className="text-brand-blue">✨ Gemini AI</span> Live Matching Engine
               </h2>
               <span className={`px-2 py-0.5 text-[10px] font-bold border rounded uppercase ${
                 aiMatches.length > 0 ? 'bg-brand-green/20 text-brand-green border-brand-green/30' : 'bg-slate-800 text-slate-500 border-slate-700'
               }`}>
                 {aiMatches.length > 0 ? 'Optimal Match Found' : 'Awaiting Request'}
               </span>
             </div>

             <div className="flex-1 flex flex-col gap-4">
                {analyzing ? (
                   <div className="flex-1 flex flex-col items-center justify-center text-center">
                     <Loader2 className="w-10 h-10 text-brand-blue animate-spin mb-4" />
                     <p className="text-white font-medium italic">Gemini is analyzing zonal inventory levels...</p>
                   </div>
                ) : aiMatches.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-4">
                      {aiMatches.slice(0, 2).map((match, i) => (
                        <div key={i} className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                           <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Recommended Supplier</p>
                           <p className="text-sm font-bold text-white">Hub-ID: {match.resourceId.substring(0, 6)}</p>
                           <div className="flex justify-between items-end mt-3">
                             <span className="text-[10px] text-brand-blue">Match Score: {match.score}%</span>
                             <span className="text-[10px] text-slate-500">ETA: {match.estimatedDelivery}</span>
                           </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-4 bg-brand-blue/10 border border-brand-blue/30 rounded-lg">
                       <p className="text-[10px] text-brand-blue font-bold uppercase mb-2">Strategy Insight</p>
                       <p className="text-xs text-slate-300 leading-relaxed italic">
                         "{aiMatches[0]?.reason}"
                       </p>
                       <div className="mt-4 pt-4 border-t border-white/5">
                          <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Priority Rank</p>
                          <div className="flex items-center gap-2">
                             <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-brand-blue" style={{ width: `${aiMatches[0]?.score}%` }} />
                             </div>
                             <span className="text-[10px] text-white font-bold">{aiMatches[0]?.score}/100</span>
                          </div>
                       </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-500 p-10 py-20">
                     <PackageSearch className="w-16 h-16 mb-4 opacity-20" />
                     <p className="max-w-xs text-sm">Please submit a resource request to activate the AI Matching Engine.</p>
                  </div>
                )}
             </div>

             {aiMatches.length > 0 && (
                <div className="mt-6 flex gap-3">
                  <button className="flex-1 py-2 bg-white text-slate-900 text-xs font-bold rounded shadow-lg hover:bg-slate-100 transition-all">Accept Logistics Match</button>
                  <button className="flex-1 py-2 bg-slate-800 text-white text-xs font-bold rounded border border-slate-700 hover:bg-slate-700 transition-all">Reject / Refresh</button>
                </div>
             )}
          </div>

          <div className="glass-card flex flex-col">
             <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
               <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Active Stream</h3>
               <span className="text-[10px] text-slate-400">Live Updates</span>
             </div>
             <div className="p-4 space-y-3">
                {requests.slice(0, 3).map(req => (
                  <div key={req.id} className="flex gap-3 text-xs p-2 rounded hover:bg-slate-50 transition-colors">
                     <div className={`w-8 h-8 rounded flex items-center justify-center font-bold text-[10px] border ${
                       req.urgency === 'high' ? 'bg-brand-amber/10 text-brand-amber border-brand-amber/20' : 'bg-slate-100 text-slate-600 border-slate-200'
                     }`}>
                       {req.type.substring(0, 2).toUpperCase()}
                     </div>
                     <div className="flex-1">
                        <div className="flex justify-between font-bold text-slate-800">
                           <span>{req.type} Need</span>
                           <span className="text-[9px] uppercase">{req.status}</span>
                        </div>
                        <p className="text-[10px] text-slate-500 truncate max-w-[200px]">{req.description}</p>
                     </div>
                  </div>
                ))}
             </div>
          </div>
        </div>

      </div>
    </Layout>
  );
}
