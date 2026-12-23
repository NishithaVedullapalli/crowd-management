import { CalendarPlus, HelpCircle, Home, Ticket } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

export function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { label: 'Home', path: '/', icon: Home, active: location.pathname === '/' },
    { label: 'Book Slot', path: '/book', icon: CalendarPlus, active: location.pathname === '/book' },
    { label: 'My Pass', path: '/dashboard', icon: Ticket, active: location.pathname === '/dashboard' || location.pathname === '/ticket' },
  ];

  const openHelp = () => {
    navigate('/');
    window.setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  return (
    <nav aria-label="Mobile navigation" className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-4 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      {tabs.map(({ label, path, icon: Icon, active }) => (
        <button
          key={label}
          type="button"
          onClick={() => navigate(path)}
          className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-bold ${active ? 'text-[#0F4C5C]' : 'text-slate-500'}`}
          aria-current={active ? 'page' : undefined}
        >
          <Icon className={`h-5 w-5 ${active ? 'stroke-[2.5]' : ''}`} />
          <span>{label}</span>
        </button>
      ))}
      <button type="button" onClick={openHelp} className="flex min-h-16 flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-bold text-red-700">
        <HelpCircle className="h-5 w-5" />
        <span>SOS / Help</span>
      </button>
    </nav>
  );
}
