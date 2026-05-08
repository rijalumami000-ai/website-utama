import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Home, Info, Book, Newspaper } from 'lucide-react';
import { cn } from '@/lib/utils';

const BottomNavigation = ({ onOpenAbout }) => {
  const location = useLocation();

  const navItems = [
    { name: 'Home', path: '/', icon: Home, type: 'link' },
    { name: 'Tentang', path: '/tentang', icon: Info, type: 'link' },
    { name: 'Pendidikan', path: '/lembaga', icon: Book, type: 'link' },
    { name: 'Berita', path: '/berita', icon: Newspaper, type: 'link' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[60] bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 rounded-t-[20px] pb-safe-area-bottom shadow-[0_-4px_15px_rgba(0,0,0,0.15)] md:hidden">
      <div className="flex justify-around items-center h-[65px] px-2 max-w-4xl mx-auto relative">
        {navItems.map((item) => {
          const isActive = item.type === 'link' && (
            item.path === '/' 
              ? location.pathname === '/' 
              : location.pathname.startsWith(item.path) || 
                (item.name === 'Pendidikan' && (location.pathname.includes('/lembaga') || location.pathname.includes('/pendidikan')))
          );

          const Icon = item.icon;

          if (item.type === 'button') {
            return (
              <button
                key={item.name}
                onClick={item.action}
                className="flex flex-col items-center justify-center w-full h-full space-y-1 focus:outline-none tap-highlight-transparent group relative z-10"
              >
                <div className="relative p-2 rounded-xl transition-all duration-300 text-blue-100 group-hover:text-white group-hover:scale-110">
                  <Icon className="w-6 h-6" strokeWidth={2} />
                </div>
                <span className="text-[11px] font-bold text-blue-100 group-hover:text-white transition-colors duration-300">
                  {item.name}
                </span>
              </button>
            );
          }

          return (
            <Link
              key={item.name}
              to={item.path}
              className="flex flex-col items-center justify-center w-full h-full space-y-1 focus:outline-none tap-highlight-transparent group relative z-10"
            >
              <div className={cn(
                "relative p-2 rounded-xl transition-all duration-300",
                isActive ? "text-blue-600 bg-white shadow-md scale-110 -translate-y-2" : "text-blue-100 group-hover:text-white group-hover:scale-110"
              )}>
                <Icon className={cn("w-6 h-6", isActive ? "w-6 h-6" : "")} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={cn(
                "text-[11px] font-bold transition-all duration-300",
                isActive ? "text-white opacity-100 -translate-y-1" : "text-blue-100 opacity-80 group-hover:opacity-100"
              )}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNavigation;