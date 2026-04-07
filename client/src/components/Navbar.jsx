import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, BookOpen, LogOut, Search } from 'lucide-react';
import AuthContext from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const navLinks = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Subjects', path: '/subjects', icon: BookOpen },
  ];

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-pure-black/80 backdrop-blur-xl border-b border-white/5 h-20">
      <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between">
        <div className="flex items-center gap-12">
          <Link to="/" className="text-2xl font-headings font-bold tracking-[0.3em] text-white">
            PLANUM
          </Link>
          
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link 
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-2 text-xs uppercase tracking-[0.2em] transition-all duration-300 ${isActive ? 'text-nolan-gold font-bold' : 'text-light-gray/60 hover:text-white'}`}
                >
                  <Icon size={16} />
                  {link.name}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 bg-white/5 px-4 py-2 border border-white/10">
            <span className="text-[10px] uppercase tracking-widest text-nolan-gold opacity-60">Status: Active</span>
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]"></span>
            <span className="text-xs font-semibold text-white uppercase tracking-widest">{user?.name}</span>
          </div>
          
          <button 
            onClick={logout}
            className="flex items-center gap-2 text-xs uppercase tracking-widest text-white hover:text-red-500 transition-colors duration-300"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Terminate</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
