import type { Language } from '../context/BookingContext';

interface GhatSlotLogoProps {
  showSubtitle?: boolean;
  lang?: Language;
}

export function GhatSlotLogo({ showSubtitle = true, lang = 'EN' }: GhatSlotLogoProps) {
  const subtitle =
    lang === 'TE'
      ? 'స్మార్ట్ యాత్రికుల దర్శన పోర్టల్'
      : lang === 'HI'
        ? 'स्मार्ट यात्री प्रवाह प्रबंधन'
        : 'Smart Pilgrim Flow Management';

  return (
    <div className="flex items-center gap-2.5" aria-label="GHATSLOT 2027">
      <svg
        width="48"
        height="48"
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-10 w-10 shrink-0 sm:h-12 sm:w-12"
        role="img"
        aria-label="GHATSLOT temple and river emblem"
      >
        <circle cx="22" cy="22" r="20.5" fill="#FFF7ED" stroke="#F59E0B" strokeWidth="1.5" />
        <circle cx="22" cy="17" r="8" fill="#FBBF24" opacity="0.4" />
        <path d="M10 29V27H34V29H10Z" fill="#C2410C" />
        <path d="M13 27V16H31V27H13Z" fill="#F58220" />
        <path d="M16 16V13H28V16H16Z" fill="#E86D16" />
        <path d="M18 13V10.5H26V13H18Z" fill="#C2410C" />
        <path d="M20 10.5V7.5H24V10.5H20Z" fill="#F58220" />
        <path d="M15.5 16H28.5L26.5 13H17.5L15.5 16Z" fill="#FDBA74" />
        <rect x="19" y="18" width="6" height="9" rx="3" fill="#FFF7ED" />
        <rect x="20.5" y="20" width="3" height="7" rx="1.5" fill="#C2410C" />
        <path d="M10 31C14 28.8 17 33.2 21 31C25 28.8 29 33.2 34 30.8V34C29 36.2 25 31.8 21 34C17 36.2 14 31.8 10 34V31Z" fill="#0F4C5C" />
        <path d="M10 34C14 31.8 17 36.2 21 34C25 31.8 29 36.2 34 33.8V37C29 39.2 25 34.8 21 37C17 39.2 14 34.8 10 37V34Z" fill="#14B8A6" />
      </svg>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="whitespace-nowrap text-lg font-extrabold leading-none tracking-tight text-[#072A36]">GHATSLOT</span>
          <span className="rounded-full bg-[#F58220] px-1.5 py-0.5 text-[9px] font-black leading-none text-white">2027</span>
        </div>
        {showSubtitle && (
          <p className="mt-1 hidden whitespace-nowrap text-xs font-bold leading-tight text-slate-600 sm:block">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
