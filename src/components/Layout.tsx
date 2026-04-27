import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, User, LayoutDashboard, HeartPulse } from 'lucide-react';
import { auth } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
}

const Layout: React.FC<LayoutProps> = ({ children, title }) => {
  const navigate = useNavigate();
  const { userData } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="border-b border-white/10 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
              <HeartPulse className="w-8 h-8 text-brand-blue" />
              <span className="font-bold text-xl tracking-tight hidden sm:block">SmartFlow AI</span>
            </div>
            
            <div className="flex items-center gap-4">
              {userData && (
                <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
                  <User className="w-4 h-4 text-brand-blue" />
                  <span className="text-sm font-medium">{userData.name}</span>
                </div>
              )}
              <button 
                onClick={() => navigate('/profile')}
                className="p-2 hover:bg-white/5 rounded-full transition-colors"
              >
                <LayoutDashboard className="w-5 h-5" />
              </button>
              <button 
                onClick={() => auth.signOut().then(() => navigate('/login'))}
                className="p-2 hover:bg-white/5 rounded-full transition-colors text-brand-red"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="mb-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold tracking-tight text-white">{title}</h1>
        </div>
        {children}
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-slate-500 text-sm">
        &copy; 2026 SmartFlow AI Resource Allocation System. Inspired by Gemini.
      </footer>
    </div>
  );
};

export default Layout;
