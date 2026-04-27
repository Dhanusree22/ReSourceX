import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { db } from '../lib/firebase';
import { collection, addDoc, query, where, onSnapshot, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { Package, Plus, MapPin, Clock, CheckCircle, Users, Sparkles, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { geminiService } from '../services/gemini';

export default function SupplierDashboard() {
  const { user } = useAuth();
  const [resources, setResources] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [loadingMatches, setLoadingMatches] = useState(false);
  
  const [formData, setFormData] = useState({
    type: 'food',
    quantity: '',
    description: '',
    expiry: '',
    locationName: 'Current Location'
  });

  // Fetch supplier's resources
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'resources'), where('supplierId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const res = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setResources(res);
    });

    // Fetch matches where this user is the supplier
    const mq = query(collection(db, 'matches'), where('supplierId', '==', user.uid));
    const uMatches = onSnapshot(mq, (snapshot) => {
      setMatches(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => { unsubscribe(); uMatches(); };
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
        location: {
          address: formData.locationName,
          lat: 0, // Mock
          lng: 0  // Mock
        },
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'resources'), resourceData);
      setIsAdding(false);
      setFormData({ type: 'food', quantity: '', description: '', expiry: '', locationName: 'Current Location' });
      
      // AI could trigger here to find matches immediately, but we'll simulate it via the matching logic
    } catch (error) {
      console.error("Error adding resource:", error);
    }
  };

  const handleAIIdentifyMatches = async (resourceId: string) => {
    setLoadingMatches(true);
    // 1. Fetch relevant pending requests
    // 2. Pass to Gemini
    // 3. Create proposed matches
    try {
      // Small delay to simulate AI thinking
      await new Promise(r => setTimeout(r, 1500));
      // In a real app, we'd query Firestore for pending requests of the same type
      // For this prototype, we'll inform the user that Gemini is scanning
      alert("AI is scanning for nearby receivers based on urgency and distance...");
    } finally {
      setLoadingMatches(false);
    }
  };

  return (
    <Layout title="Supplier Dashboard">
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Col: Management */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/10">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Package className="text-brand-green w-5 h-5" /> Your Supplies
              </h2>
              <p className="text-xs text-slate-400">Manage items you are providing to the community</p>
            </div>
            <button 
              onClick={() => setIsAdding(!isAdding)}
              className="btn-primary py-2 px-4 flex items-center gap-2 text-sm"
            >
              <Plus className="w-4 h-4" /> Add Item
            </button>
          </div>

          <AnimatePresence>
            {isAdding && (
              <motion.form 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleAddResource}
                className="glass-card p-6 space-y-4 overflow-hidden"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Type</label>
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
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quantity</label>
                    <input 
                      required
                      className="input-field mt-1"
                      placeholder="e.g. 5kg, 3 sets"
                      value={formData.quantity}
                      onChange={e => setFormData({...formData, quantity: e.target.value})}
                    />
                  </div>
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Description</label>
                    <textarea 
                      className="input-field mt-1 h-20"
                      placeholder="Details about the resource..."
                      value={formData.description}
                      onChange={e => setFormData({...formData, description: e.target.value})}
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Expiry (optional)</label>
                    <input 
                      type="date"
                      className="input-field mt-1"
                      value={formData.expiry}
                      onChange={e => setFormData({...formData, expiry: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Location</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input 
                        className="input-field mt-1 pl-10"
                        placeholder="Address or area"
                        value={formData.locationName}
                        onChange={e => setFormData({...formData, locationName: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex gap-4 pt-2">
                  <button type="submit" className="btn-primary flex-grow">Publish to Network</button>
                  <button type="button" onClick={() => setIsAdding(false)} className="btn-secondary">Cancel</button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="space-y-4">
            {resources.length === 0 ? (
              <div className="glass-card p-12 text-center text-slate-500">
                <Package className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>No resources added yet. Start by adding one above.</p>
              </div>
            ) : resources.map(res => (
              <div key={res.id} className="glass-card p-5 flex items-center justify-between border-l-4 border-brand-green">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-brand-green/10 rounded-xl flex items-center justify-center text-brand-green">
                    <Package className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white capitalize">{res.type} - {res.quantity}</h3>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3" /> {res.location?.address} • <Clock className="w-3 h-3" /> Added {new Date(res.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                    res.status === 'available' ? 'bg-brand-green/10 text-brand-green' : 'bg-brand-yellow/10 text-brand-yellow'
                  }`}>
                    {res.status}
                  </span>
                  <button 
                    onClick={() => handleAIIdentifyMatches(res.id)}
                    className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-brand-blue group"
                    title="Find matches using AI"
                  >
                    {loadingMatches ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5 group-hover:scale-110 transition-transform" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: AI Insights & Matches */}
        <div className="space-y-6">
          <div className="glass-card p-6 bg-gradient-to-br from-brand-blue/5 to-transparent border-brand-blue/20">
            <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
              <Sparkles className="text-brand-blue w-5 h-5" /> AI Matcher
            </h2>
            <div className="space-y-4">
              {matches.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-10 h-10 text-slate-700 mx-auto mb-2" />
                  <p className="text-sm text-slate-400 italic">Finding connections... AI will alert you when a perfect match is found.</p>
                </div>
              ) : matches.map(match => (
                <div key={match.id} className="p-4 bg-white/5 rounded-xl border border-white/10 hover:border-brand-blue/30 transition-all">
                   <div className="flex justify-between items-start mb-2">
                     <span className="text-xs font-bold text-brand-blue bg-brand-blue/10 px-2 py-0.5 rounded">Match Found</span>
                     <span className="text-xs text-slate-500">{match.aiScore}% Match</span>
                   </div>
                   <h4 className="font-bold text-sm">Receiver ID: {match.receiverId.substring(0, 8)}...</h4>
                   <p className="text-[11px] text-slate-400 mt-1 italic">"Match based on urgent need for food in downtown area."</p>
                   <button className="btn-primary w-full mt-3 text-[11px] py-1.5 bh-brand-green">Accept Delivery</button>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="font-bold text-white mb-3">Community Need Score</h3>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-brand-yellow w-3/4 rounded-full shadow-[0_0_10px_rgba(255,204,0,0.5)]"></div>
            </div>
            <p className="text-xs text-slate-400">High demand detected for <span className="text-white font-medium">Water & Food</span> in your 5km radius. AI suggests prioritizing these items.</p>
          </div>
        </div>

      </div>
    </Layout>
  );
}
