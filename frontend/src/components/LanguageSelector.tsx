import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe2 } from 'lucide-react';
import type { Language } from '../context/BookingContext';

interface LanguageSelectorProps {
  lang: Language;
  setLang: (language: Language) => void;
  compact?: boolean;
}

export function LanguageSelector({ lang, setLang, compact = false }: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeMenu = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', closeMenu);
    return () => document.removeEventListener('mousedown', closeMenu);
  }, []);

  const selectLanguage = (language: Language) => {
    setLang(language);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={compact
          ? 'flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#0F4C5C] bg-white px-3 text-sm font-semibold text-[#072A36]'
          : 'flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#0F4C5C] bg-white px-3 py-2 text-sm font-semibold text-[#072A36]'}
      >
        <Globe2 className="h-4 w-4" />
        <span className="hidden sm:inline">{lang === 'EN' ? 'English' : lang === 'TE' ? 'తెలుగు' : 'हिंदी'}</span>
        <span className="sm:hidden">{lang}</span>
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 min-w-36 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
          <button type="button" role="menuitem" onClick={() => selectLanguage('EN')} className={`flex w-full rounded-lg px-3 py-2 text-left text-sm font-bold ${lang === 'EN' ? 'bg-[#E8F3F5] text-[#0F4C5C]' : 'text-[#072A36] hover:bg-slate-50'}`}>English</button>
          <button type="button" role="menuitem" onClick={() => selectLanguage('TE')} className={`flex w-full rounded-lg px-3 py-2 text-left text-sm font-bold ${lang === 'TE' ? 'bg-[#E8F3F5] text-[#0F4C5C]' : 'text-[#072A36] hover:bg-slate-50'}`}>తెలుగు</button>
          <button type="button" role="menuitem" onClick={() => selectLanguage('HI')} className={`flex w-full rounded-lg px-3 py-2 text-left text-sm font-bold ${lang === 'HI' ? 'bg-[#E8F3F5] text-[#0F4C5C]' : 'text-[#072A36] hover:bg-slate-50'}`}>हिंदी</button>
        </div>
      )}
    </div>
  );
}
