import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Compass, Map, MessageSquare, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';

export function Navbar() {
  const { logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/career-paths', icon: Compass, label: 'Explore' },
    { path: '/roadmap', icon: Map, label: 'Roadmap' },
    { path: '/chat', icon: MessageSquare, label: 'Mentor' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <>
      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-lg">
        <div className="glass-card !p-3 !rounded-[2.5rem] flex items-center justify-around shadow-2xl bg-[#fffdf8]/90 backdrop-blur-xl border border-stone-200/80">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "p-3 rounded-full transition-all duration-300 flex flex-col items-center gap-1",
                  isActive ? "bg-amber-100 text-amber-700" : "text-stone-500 hover:text-stone-900 hover:bg-stone-100/50"
                )}
              >
                <Icon size={20} />
                <span className="text-[10px] font-semibold">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop Side Nav */}
      <nav className="hidden md:flex fixed top-0 left-0 h-screen w-64 flex-col bg-[#fffdf8]/80 backdrop-blur-2xl border-r border-stone-200 shadow-xl shadow-stone-200/20 z-50">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-amber-500/30">
            <Compass className="text-white" size={24} />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-stone-900">Guidance</span>
        </div>
        
        <div className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 font-semibold",
                  isActive 
                    ? "bg-amber-50 text-amber-700 border border-amber-200" 
                    : "text-stone-500 hover:bg-stone-50 hover:text-stone-900"
                )}
              >
                <Icon size={22} className={cn(isActive && "text-amber-600")} />
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-stone-200">
          <button
            onClick={logout}
            className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-stone-500 hover:bg-red-50 hover:text-red-600 transition-all duration-300 font-semibold"
          >
            <LogOut size={22} />
            Logout
          </button>
        </div>
      </nav>
    </>
  );
}
