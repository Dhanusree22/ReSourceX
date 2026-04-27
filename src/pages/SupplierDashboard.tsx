import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { db } from '../lib/firebase';
import { collection, addDoc, query, where, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { Package, Plus, MapPin, Clock, Sparkles, Loader2, Users, ChevronRight, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function SupplierDashboard() {
  const { user } = useAuth();
  const [resources, setResources] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [loadingMatches, setLoadingMatches] = useState(false);
  
  const [formData, setFormData] = useState({
    type: 'food',
    quantity: '',
    description: '',
    expiry: '',
    locationName: 'Main Warehouse'
  });

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'resources'), where('supplierId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setResources(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [user]);

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    try {
      const resourceData = {
        supplierId: user.uid,
        type: formData.type,
        quantity: formData.quantity,
        description: formData.description,
        expiry: formData.expiry,
        status: 'available',
        location: { address: formData.locationName, lat: 0, lng: 0 },
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'resources'), resourceData);
      setIsAdding(false);
      setFormData({ type: 'food', quantity: '', description: '', expiry: '', locationName: 'Main Warehouse' });
    } catch (error) {
      console.error("Error adding resource:", error);
    }
  };

  return (
    <Layout title="Logistics Supply">
      <div className="grid lg:grid-cols-12 gap-8">
        
        {/* Resource Inventory (Col-span-8) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="glass-card p-6 flex justify-between items-center bg-white">
            <div>
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Package className="text-brand-blue w-5 h-5" /> Managed Inventory
              </h2>
              <p className="text-xs text-slate-500">Live stock levels across your supply nodes</p>
            </div>
            <button 
              onClick={() => setIsAdding(!isAdding)}
              className="btn-primary flex items-center gap-2 text-sm"
            >
              <Plus className="w-4 h-4" /> Add Inventory
            </button>
          </div>

          <AnimatePresence>
            {isAdding && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="glass-card p-6 border-brand-blue/30"
              >
                <form onSubmit={handleAddResource} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Item Category</label>
                      <select 
                        className="input-field"
                        value={formData.type}
                        onChange={e => setFormData({...formData, type: e.target.value})}
                      >
                        <option value="food">Fresh Food</option>
                        <option value="water">Bottled Water</option>
                        <option value="clothes">Essentials / Clothing</option>
                        <option value="books">Educational</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Stock Quantity</label>
                      <input 
                        required
                        className="input-field"
                        placeholder="e.g. 50 units"
                        value={formData.quantity}
                        onChange={e => setFormData({...formData, quantity: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Storage Location</label>
                      <input 
                        className="input-field"
                        placeholder="Warehouse Name"
                        value={formData.locationName}
                        onChange={e => setFormData({...formData, locationName: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Expiry Period</label>
                      <input 
                        type="date"
                        className="input-field"
                        value={formData.expiry}
                        onChange={e => setFormData({...formData, expiry: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 justify-end pt-2">
                    <button type="button" onClick={() => setIsAdding(false)} className="btn-secondary text-xs">Dismiss</button>
                    <button type="submit" className="btn-primary text-xs">Verify & Publish</button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-3">
            {resources.length === 0 ? (
              <div className="glass-card p-20 text-center text-slate-400 italic bg-slate-50/50">
                <Package className="w-12 h-12 mx-auto mb-4 opacity-10" />
                No active inventory records found.
              </div>
            ) : resources.map(res => (
              <div key={res.id} className="glass-card p-4 flex items-center justify-between border-l-4 border-brand-green">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600 font-bold text-xs">
                    {res.type.substring(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 capitalize">{res.type} Cabinet</h3>
                    <p className="text-[10px] text-slate-500 flex items-center gap-3">
                      <span className="flex items-center gap-1"><Package className="w-3 h-3" /> {res.quantity}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {res.location?.address}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                   <span className="px-2 py-0.5 bg-brand-green/10 text-brand-green text-[9px] font-bold rounded-full uppercase">Stored</span>
                   <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Impact & Insights (Col-span-4) */}
        <div className="lg:col-span-4 space-y-6">
           <div className="bg-slate-900 rounded-xl p-6 text-white border border-slate-800 shadow-xl overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <Users className="w-32 h-32" />
              </div>
              <h3 className="text-xs font-bold text-brand-blue uppercase mb-4 tracking-widest">Global Allocation Model</h3>
              <div className="space-y-4 relative z-10">
                 <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase mb-2">Network Utility</p>
                    <div className="flex items-end gap-1">
                       <span className="text-3xl font-extrabold text-white leading-none">94.2</span>
                       <span className="text-[10px] text-brand-green mb-1 font-bold">+2.1% ↑</span>
                    </div>
                 </div>
                 <div className="pt-4 border-t border-white/5 space-y-3">
                    <div className="flex justify-between items-center text-[10px]">
                       <span className="text-slate-500">Resource Rotation</span>
                       <span className="text-brand-blue">Active</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed italic">
                      "Gemini AI identifies 8 local receivers within 1.5km of Hub-1. Priority dispatch recommended for fresh perishables."
                    </p>
                 </div>
                 <button className="w-full py-2 bg-brand-blue hover:bg-brand-blue-hover rounded text-[10px] font-bold transition-all flex items-center justify-center gap-2 mt-2">
                   <Sparkles className="w-3 h-3" /> Execute Smart Matching
                 </button>
              </div>
           </div>

           <div className="glass-card p-5">
              <div className="flex justify-between items-center mb-4">
                 <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                   <Filter className="w-3 h-3 text-slate-400" /> Zonal Demand
                 </h3>
                 <span className="text-[10px] text-brand-amber font-bold flex items-center gap-1">Live <Clock className="w-2.5 h-2.5" /></span>
              </div>
              <div className="space-y-4">
                 <div>
                    <div className="flex justify-between items-center text-[10px] mb-1 font-medium">
                       <span className="text-slate-600">Fresh Food</span>
                       <span className="text-slate-400">High (88%)</span>
                    </div>
                    <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                       <div className="h-full bg-brand-amber w-[88%]" />
                    </div>
                 </div>
                 <div>
                    <div className="flex justify-between items-center text-[10px] mb-1 font-medium">
                       <span className="text-slate-600">Clean Water</span>
                       <span className="text-slate-400">Normal (42%)</span>
                    </div>
                    <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                       <div className="h-full bg-brand-blue w-[42%]" />
                    </div>
                 </div>
              </div>
           </div>
        </div>

      </div>
    </Layout>
  );
}
