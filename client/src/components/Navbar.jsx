import { Bell, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ title }) => {
  const { user } = useAuth();

  return (
    <header className="glass-dark border-b border-white/5 px-8 py-4 flex items-center justify-between sticky top-0 z-30">
      <div>
        <h2 className="text-white font-bold text-xl">{title}</h2>
        <p className="text-gray-500 text-xs mt-0.5">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center cursor-pointer hover:bg-indigo-500/30 transition-colors">
            <Bell size={16} className="text-indigo-400" />
          </div>
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-pink-500 rounded-full text-white text-[8px] flex items-center justify-center font-bold">3</span>
        </div>
        <div className="flex items-center gap-2 glass px-3 py-1.5 rounded-xl">
          <div className="w-6 h-6 gradient-bg-2 rounded-lg flex items-center justify-center text-white text-xs font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <span className="text-white text-sm font-medium">{user?.name?.split(' ')[0] || 'User'}</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;