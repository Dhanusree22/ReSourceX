import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LogOut, 
  User, 
  LayoutDashboard, 
  HeartPulse, 
  Activity, 
  Users, 
  Map as MapIcon, 
  AlertTriangle,
  ChevronRight
} from 'lucide-react';
import { auth } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
}

const Layout: React.FC<LayoutProps> = ({ children, title }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userData } = useAuth();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Navigation Bar */}
      <nav className="flex items-center justify-between px-6 py-3 bg-white border-b border-slate-200 shadow-sm z-50 sticky top-0">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 bg-brand-blue rounded-lg flex items-center justify-center text-white font-bold">S</div>
          <span className="text-lg font-bold tracking-tight text-slate-800">SmartFlow AI</span>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden sm:flex gap-2 bg-slate-100 p-1 rounded-full">
            <button 
              onClick={() => navigate('/receiver')}
              className={`px-4 py-1.5 text-xs font-medium rounded-full transition-all ${
                location.pathname === '/receiver' ? 'bg-white shadow-sm text-brand-blue' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Receiver Mode
            </button>
            <button 
              onClick={() => navigate('/supplier')}
              className={`px-4 py-1.5 text-xs font-medium rounded-full transition-all ${
                location.pathname === '/supplier' ? 'bg-white shadow-sm text-brand-blue' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Supplier Mode
            </button>
          </div>
          
          <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
            <div className="text-right hidden xs:block">
              <p className="text-xs font-semibold text-slate-800">{userData?.name || 'User'}</p>
              <p className="text-[10px] text-slate-500">Trust Score: {userData?.trustScore || '100'}%</p>
            </div>
            <button 
              onClick={() => navigate('/profile')}
              className="w-9 h-9 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-300 transition-colors"
            >
              <User className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation */}
        <aside className="w-64 bg-slate-900 text-slate-400 p-4 hidden md:flex flex-col gap-1 overflow-y-auto">
          <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">Navigation</div>
          
          <button 
            onClick={() => navigate('/')}
            className={isActive('/') ? 'sidebar-item-active' : 'sidebar-item'}
          >
            <LayoutDashboard className="w-4 h-4" /> Home
          </button>
          
          <button 
            onClick={() => navigate('/receiver')}
            className={isActive('/receiver') ? 'sidebar-item-active' : 'sidebar-item'}
          >
            <Activity className="w-4 h-4" /> Active Requests
          </button>
          
          <button 
            onClick={() => navigate('/supplier')}
            className={isActive('/supplier') ? 'sidebar-item-active' : 'sidebar-item'}
          >
            <MapIcon className="w-4 h-4" /> Impact Metrics
          </button>

          <div className="mt-6 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">Community</div>
          <button className="sidebar-item"><Users className="w-4 h-4" /> High-Need Zones</button>
          <button className="sidebar-item"><AlertTriangle className="w-4 h-4" /> Local Alerts</button>
          
          <div className="mt-auto pt-6 border-t border-slate-800 flex flex-col gap-2">
            <div className="p-3 bg-red-950/30 border border-red-900/50 rounded-lg">
              <p className="text-[10px] text-red-400 font-bold uppercase mb-2">Immediate Action</p>
              <button 
                onClick={() => navigate('/receiver', { state: { emergency: true } })}
                className="w-full py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded shadow-lg shadow-red-900/40 transition-all flex items-center justify-center gap-2"
              >
                <AlertTriangle className="w-3 h-3" /> EMERGENCY
              </button>
            </div>
            <button 
              onClick={() => auth.signOut().then(() => navigate('/login'))}
              className="sidebar-item text-red-400 hover:bg-red-900/20"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-6xl mx-auto">
            <header className="mb-8 flex items-center justify-between">
              <div>
                <nav className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <span className="hover:text-slate-800 cursor-pointer" onClick={() => navigate('/')}>Dashboard</span>
                  <ChevronRight className="w-3 h-3" />
                  <span className="text-slate-900 font-medium">{title}</span>
                </nav>
                <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                  <span className="w-1 h-6 bg-brand-blue rounded-full"></span>
                  {title}
                </h1>
              </div>
            </header>
            
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
