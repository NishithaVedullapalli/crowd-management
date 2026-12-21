import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BadgeCheck, Download, LockKeyhole, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import html2canvas from 'html2canvas';
import { useBooking } from '../context/BookingContext';
import { t } from '../data/translations';
import { Globe2, Waves } from 'lucide-react';
import { GhatSlotLogo } from '../components/GhatSlotLogo';
import type { FamilyMember } from '../types';

const emblemUrl = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Emblem_of_Andhra_Pradesh.svg/240px-Emblem_of_Andhra_Pradesh.svg.png';
const formatIdProof = (member: FamilyMember) => {
  const number = member.idProofNumber.trim();
  if (member.idProofType === 'Aadhaar' && number.length >= 4) {
    return `Aadhaar: XXXX-XXXX-${number.slice(-4)}`;
  }
  return `${member.idProofType}: ${number}`;
};

export default function QRTicketPage() {
  const navigate = useNavigate();
  const passRef = useRef<HTMLDivElement>(null);
  const { confirmedTicket, selectedSlot, lang, setLang, user } = useBooking();
  const [demoActive, setDemoActive] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [emblemFailed, setEmblemFailed] = useState(false);

  useEffect(() => {
    if (!confirmedTicket) navigate('/book', { replace: true });
  }, [confirmedTicket, navigate]);

  if (!confirmedTicket) return null;

  const isActiveByTime = selectedSlot
    ? Date.now() >= new Date(selectedSlot.startTimeISO).getTime() - 30 * 60 * 1000
    : false;
  const qrActive = demoActive || isActiveByTime;

  const downloadPass = async () => {
    if (!passRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(passRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
      });
      const link = document.createElement('a');
      link.download = `GHATSLOT-${confirmedTicket.bookingId}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F0F7F9] px-4 py-6">
      <div className="mx-auto max-w-lg">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            {!emblemFailed ? (
              <img src={emblemUrl} alt="Government of Andhra Pradesh Emblem" className="w-9 h-9 object-contain rounded-full bg-white p-0.5 border border-amber-400/70 shadow-sm shrink-0" onError={() => setEmblemFailed(true)} />
            ) : (
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-amber-400/70 bg-white"><Waves className="h-5 w-5 text-[#0F4C5C]" /></div>
            )}
            <div className="h-6 w-px bg-slate-200" />
            <GhatSlotLogo lang={lang} showSubtitle={false} />
          </div>
          <button type="button" onClick={() => navigate('/book')} className="rounded-full border-2 border-[#0F4C5C] bg-white px-4 py-2 text-sm font-black text-[#072A36]">← {t(lang, 'newBooking')}</button>
          {user && <button type="button" onClick={() => navigate('/dashboard')} className="flex items-center gap-2 rounded-full border-2 border-[#0F4C5C] bg-white px-3 py-2 text-xs font-black text-[#072A36]"><span className="grid h-6 w-6 place-items-center rounded-full bg-[#0F4C5C] text-[10px] text-white">{user.name.charAt(0).toUpperCase()}</span><span className="hidden sm:inline">{t(lang, 'myProfileBookings')}</span></button>}
          <button
            type="button"
            onClick={() => setDemoActive((active) => !active)}
            className={`rounded-full px-3 py-2 text-xs font-black shadow ${demoActive ? 'border border-emerald-700 bg-emerald-600 text-white' : 'border border-[#F58220] bg-[#F58220] text-white'}`}
          >
            {t(lang, 'demoSimulator')}: {demoActive ? t(lang, 'active') : t(lang, 'locked')}
          </button>
          <button type="button" onClick={() => setLang(lang === 'EN' ? 'TE' : 'EN')} className="grid h-10 w-10 place-items-center rounded-full border-2 border-[#0F4C5C] bg-white text-[#072A36]" title={lang === 'EN' ? 'తెలుగు' : 'English'}><Globe2 className="h-5 w-5"/></button>
        </div>

        <div ref={passRef} className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl">
          <header className="bg-[#0F4C5C] px-5 py-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-full border-2 border-[#F58220] bg-white">
                  {!emblemFailed ? <img src={emblemUrl} alt="Andhra Pradesh State Government Emblem" className="h-9 w-9 object-contain" onError={() => setEmblemFailed(true)} /> : <Waves className="h-5 w-5 text-[#0F4C5C]"/>}
                </div>
                <div className="hidden h-7 w-px bg-white/30 sm:block" />
                <div className="rounded-xl bg-white px-2 py-1">
                  <GhatSlotLogo lang={lang} showSubtitle />
                </div>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-white">{t(lang, 'govtName')}</p>
                  <h1 className="text-base font-black text-white">{t(lang, 'pilgrimPass')}</h1>
                </div>
              </div>
              <BadgeCheck className="h-9 w-9 text-[#F58220]" />
            </div>
          </header>

          <div className="p-5">
            <div className="flex flex-col items-center">
              <div className="relative h-52 w-52 rounded-xl border-4 border-amber-400 bg-white p-3">
                <QRCodeSVG value={confirmedTicket.qrToken} size={184} level="H" marginSize={1} />
                {!qrActive && (
                  <div className="absolute inset-0 grid place-items-center rounded-lg bg-slate-950/75 backdrop-blur-md">
                    <div className="text-center text-white">
                      <LockKeyhole className="mx-auto h-9 w-9 text-amber-400" />
                      <p className="mt-2 rounded-full bg-[#F58220] px-3 py-1 text-[10px] font-black text-white">{t(lang, 'qrLocked')}</p>
                    </div>
                  </div>
                )}
              </div>
              {qrActive ? (
                <p className="mt-3 flex items-center gap-1 rounded-full border border-emerald-600 bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800"><ShieldCheck className="h-4 w-4" /> {t(lang, 'qrActive')}</p>
              ) : (
                <p className="mt-3 text-xs font-bold text-slate-600">{t(lang, 'keepPass')}</p>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-y border-dashed border-slate-300 py-4">
              {confirmedTicket.rationCardNumber && <div className="col-span-2"><p className="rounded-lg border border-[#0F4C5C]/30 bg-[#EBF5F7] px-3 py-2 text-xs font-black text-[#072A36]">{t(lang, 'familyRationCardPass')}: {confirmedTicket.rationCardNumber}</p></div>}
              <div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'ghat')}</p><p className="font-black text-[#072A36]">{confirmedTicket.ghatName}</p></div>
              <div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'bookingId')}</p><p className="font-black text-[#072A36]">{confirmedTicket.bookingId}</p></div>
              <div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'date')}</p><p className="font-bold text-slate-900">{new Date(`${confirmedTicket.date}T00:00:00`).toLocaleDateString(lang === 'TE' ? 'te-IN' : 'en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p></div>
              <div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'queueNumber')}</p><p className="font-bold text-slate-900">{confirmedTicket.queueNumber}</p></div>
              <div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'reporting')}</p><p className="font-bold text-slate-900">{confirmedTicket.reportingTime}</p></div>
              <div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'holdingArea')}</p><p className="font-bold text-slate-900">{confirmedTicket.holdingArea}</p></div>
              <div className="col-span-2"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'entryWindow')}</p><p className="font-bold text-slate-900">{confirmedTicket.entryWindow}</p></div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-black text-[#072A36]">{t(lang, 'familySafetyIds')}</p>
              <div className="mt-2 grid gap-2">
                {confirmedTicket.members.map((member, index) => (
                  <div key={member.id} className="grid gap-1 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{member.name || `${t(lang, 'member')} ${index + 1}`}</span>
                      <span className="rounded border border-slate-300 bg-white px-2 py-1 font-mono font-bold text-blue-900">
                        {member.age} · {member.gender}
                      </span>
                    </div>
                    {member.needsAssistance && <span className="text-[10px] font-bold text-[#C85A12]">{t(lang, 'seniorPriority')}</span>}
                    <span className="font-mono text-[10px] font-bold text-[#0F4C5C]">{formatIdProof(member)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <footer className="bg-slate-50 px-5 py-3 text-center text-[10px] font-bold text-slate-500">
            {t(lang, 'verifiedPass')}
          </footer>
        </div>

        <button type="button" disabled={downloading} onClick={downloadPass} className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-[#0F4C5C] bg-[#0F4C5C] px-5 py-3.5 font-black text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-60">
          <Download className="h-5 w-5" /> {downloading ? t(lang, 'preparingPng') : t(lang, 'downloadPass')}
        </button>
      </div>
    </main>
  );
}
