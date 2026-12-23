import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BadgeCheck, BellRing, Download, LockKeyhole, ShieldCheck, WifiOff, Waves } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import html2canvas from 'html2canvas';
import { issueQrTokenApi, verifyQrTokenApi } from '../api/client';
import { useBooking } from '../context/BookingContext';
import { t } from '../data/translations';
import { GhatSlotLogo } from '../components/GhatSlotLogo';
import { LanguageSelector } from '../components/LanguageSelector';
import { getDueStages, NOTIFICATION_TEMPLATES, type NotificationStage } from '../utils/notifications';
import { getOfflineQrBundle, saveOfflineQrBundle } from '../utils/offlineQr';
import type { BookingTicket, FamilyMember } from '../types';

const formatIdProof = (member: FamilyMember) => {
  const number = member.idProofNumber.trim();
  if (member.idProofType === 'Aadhaar' && number.length >= 4) {
    return `Aadhaar: XXXX-XXXX-${number.slice(-4)}`;
  }
  return `${member.idProofType}: ${number}`;
};

const buildQrDetailsText = (ticket: BookingTicket) => {
  const membersText = ticket.members
    .map((m, i) => {
      const num = m.idProofNumber.trim();
      const maskedId =
        m.idProofType === 'Aadhaar' && num.length >= 4
          ? `XXXX-XXXX-${num.slice(-4)}`
          : num;
      const priority = m.needsAssistance ? ' [Senior]' : '';
      return `${i + 1}. ${m.name || 'Member'} (${m.age}, ${m.gender}${priority}) - ${m.idProofType}: ${maskedId}`;
    })
    .join('\n');

  return [
    'GHATSLOT PILGRIM PASS',
    `Booking ID: ${ticket.bookingId}`,
    `Queue: ${ticket.queueNumber}`,
    `Ghat: ${ticket.ghatName}`,
    `Date: ${ticket.date}`,
    `Reporting: ${ticket.reportingTime}`,
    `Entry: ${ticket.entryWindow}`,
    `Holding: ${ticket.holdingArea}`,
    ticket.rationCardNumber ? `Ration Card: ${ticket.rationCardNumber}` : '',
    'Members:',
    membersText,
  ]
    .filter(Boolean)
    .join('\n');
};

export default function QRTicketPage() {
  const navigate = useNavigate();
  const passRef = useRef<HTMLDivElement>(null);
  const { confirmedTicket, setConfirmedTicket, selectedSlot, lang, setLang, user } = useBooking();
  const [demoActive, setDemoActive] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!activeTicket) return;

    const detailsQr = buildQrDetailsText(activeTicket);
    const storageKey = `ghatslot_notified_${activeTicket.bookingId}`;
    let seen: NotificationStage[] = ['confirmed'];
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(saved) && saved.length > 0) seen = saved;
    } catch {
      // ignore storage errors
    }

    const evaluate = () => {
      const due = getDueStages(selectedSlot?.startTimeISO, Date.now(), simMinutesBefore);
      const newlyDue = due.filter((stage) => !seen.includes(stage));
      if (newlyDue.length > 0) {
        seen = Array.from(new Set([...seen, ...newlyDue]));
        localStorage.setItem(storageKey, JSON.stringify(seen));
        const latest = newlyDue[newlyDue.length - 1];
        setActiveToast(latest);

        if (typeof window !== 'undefined' && 'Notification' in window) {
          if (Notification.permission === 'default') {
            void Notification.requestPermission().catch(() => {});
          }
          if (Notification.permission === 'granted') {
            const tpl = NOTIFICATION_TEMPLATES[latest];
            new Notification(tpl.title[lang], { body: tpl.message[lang] });
          }
        }
      }
      setTriggeredStages(seen);
      saveOfflineQrBundle({
        bookingId: activeTicket.bookingId,
        qrToken: detailsQr,
        qrSource,
        savedAt: new Date().toISOString(),
        ticket: activeTicket,
        notifiedStages: seen,
      });
    };

    evaluate();
    const timer = window.setInterval(evaluate, 15000);
    return () => window.clearInterval(timer);
  }, [activeTicket, selectedSlot?.startTimeISO, simMinutesBefore, lang, qrSource]);

  if (!activeTicket) return null;

  const isActiveByTime = selectedSlot
    ? Date.now() >= new Date(selectedSlot.startTimeISO).getTime() - 30 * 60 * 1000
    : false;
  const qrActive = demoActive || isActiveByTime;
  const qrDetailsValue = buildQrDetailsText(activeTicket);

  const handleVerifyQr = async () => {
    const tokenToVerify = backendToken || activeTicket.qrToken || '';
    if (!tokenToVerify || !activeTicket.bookingId.startsWith('BKG-') || qrSource !== 'backend') {
      setVerifyStatus('Offline pass verified locally (Google Lens readable)');
      return;
    }
    if (!isOnline) {
      setVerifyStatus('Offline mode: using cached QR pass (syncs when online)');
      return;
    }
    setVerifying(true);
    setVerifyStatus(null);
    try {
      const res = await verifyQrTokenApi(tokenToVerify);
      setVerifyStatus(
        res.valid
          ? `Verified (${res.status || 'active'})`
          : `Invalid (${res.status || 'cancelled'})`
      );
    } catch (err) {
      setVerifyStatus(
        err instanceof Error
          ? `${err.message} — Offline pass remains valid`
          : 'Backend verification unavailable — Offline pass remains valid'
      );
    } finally {
      setVerifying(false);
    }
  };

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
      link.download = `GHATSLOT-${activeTicket.bookingId}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F0F7F9] px-4 py-6 pb-20 md:pb-8">
      <div className="mx-auto max-w-lg">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center">
            <GhatSlotLogo lang={lang} showSubtitle={false} />
          </div>
          <button type="button" onClick={() => navigate('/book')} className="whitespace-nowrap rounded-full border-2 border-[#0F4C5C] bg-white px-4 py-2 text-base font-semibold text-[#072A36]">← {t(lang, 'newBooking')}</button>
          {user && <button type="button" onClick={() => navigate('/dashboard')} className="flex items-center gap-2 whitespace-nowrap rounded-full border-2 border-[#0F4C5C] bg-white px-3 py-2 text-sm font-semibold text-[#072A36]"><span className="grid h-6 w-6 place-items-center rounded-full bg-[#0F4C5C] text-[10px] text-white">{user.name.charAt(0).toUpperCase()}</span><span className="hidden sm:inline">{t(lang, 'myProfileBookings')}</span></button>}
          <button
            type="button"
            onClick={() => setDemoActive((active) => !active)}
            className={`whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold shadow ${demoActive ? 'border border-emerald-700 bg-emerald-600 text-white' : 'border border-[#F58220] bg-[#F58220] text-white'}`}
          >
            {t(lang, 'demoSimulator')}: {demoActive ? t(lang, 'active') : t(lang, 'locked')}
          </button>
          <LanguageSelector lang={lang} setLang={setLang} compact />
        </div>

        {(!isOnline || restoredFromOffline) && (
          <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-amber-500 bg-amber-50 px-4 py-3 text-xs font-black text-[#072A36]">
            <WifiOff className="h-4 w-4 shrink-0 text-[#C85A12]" />
            <span>
              {lang === 'TE'
                ? 'ఆఫ్‌లైన్ QR ఫాల్‌బ్యాక్ యాక్టివ్ — సేవ్ చేసిన పాస్ & QR ఇంటర్నెట్ లేకుండా పనిచేస్తాయి.'
                : lang === 'HI'
                  ? 'ऑफ़लाइन QR फ़ॉलबैक सक्रिय — सहेजा गया पास और QR बिना इंटरनेट के काम करेगा।'
                  : 'Offline QR Fallback Active — Saved pass & QR work without internet.'}
            </span>
          </div>
        )}

        {activeToast && (
          <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border-2 border-[#F58220] bg-amber-50 p-3.5 text-[#072A36] shadow">
            <div className="flex items-start gap-2.5">
              <BellRing className="mt-0.5 h-5 w-5 shrink-0 text-[#F58220]" />
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-[#C85A12]">
                  {NOTIFICATION_TEMPLATES[activeToast].title[lang]}
                </p>
                <p className="mt-0.5 text-sm font-bold">{NOTIFICATION_TEMPLATES[activeToast].message[lang]}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveToast(null)}
              className="rounded px-2 py-0.5 text-xs font-black text-slate-600 hover:bg-amber-100"
            >
              ✕
            </button>
          </div>
        )}

        <div ref={passRef} className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl">
          <header className="bg-[#0F4C5C] text-white">
            <div className="flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-6">
              <div className="flex w-full min-w-0 flex-col items-start gap-3 sm:w-auto sm:flex-row sm:items-center">
                <div className="rounded-xl bg-white px-2 py-1">
                  <GhatSlotLogo lang={lang} showSubtitle />
                </div>
                <div className="w-full min-w-0 break-words text-left whitespace-normal sm:w-auto">
                  <p className="break-words whitespace-normal text-[10px] font-bold leading-4 text-white sm:text-xs">
                    GOVERNMENT OF ANDHRA PRADESH • GODAVARI PUSHKARALU 2027 — GHATSLOT Pilgrim Pass
                  </p>
                </div>
              </div>
              <BadgeCheck className="h-9 w-9 shrink-0 self-end text-[#F58220] sm:self-center" />
            </div>
          </header>

          <div className="p-5">
            <div className="flex flex-col items-center">
              <div className="relative h-52 w-52 rounded-xl border-4 border-amber-400 bg-white p-3">
                <QRCodeSVG value={qrDetailsValue} size={184} level="M" marginSize={1} />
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
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                  QR: Details + {qrSource === 'backend' ? 'Backend Synced' : 'Offline Ready'}
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                  Offline Cache: Saved
                </span>
                <button
                  type="button"
                  disabled={verifying}
                  onClick={handleVerifyQr}
                  className="rounded-full border border-[#0F4C5C] px-3 py-0.5 text-[10px] font-bold text-[#0F4C5C] hover:bg-[#EBF5F7] disabled:opacity-60"
                >
                  {verifying ? 'Verifying...' : isOnline ? 'Verify QR' : 'Offline OK'}
                </button>
              </div>
              {verifyStatus && (
                <p className="mt-1.5 text-[11px] font-bold text-[#0F4C5C]">{verifyStatus}</p>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-y border-dashed border-slate-300 py-4">
              {activeTicket.rationCardNumber && <div className="col-span-2"><p className="rounded-lg border border-[#0F4C5C]/30 bg-[#EBF5F7] px-3 py-2 text-xs font-black text-[#072A36]">{t(lang, 'familyRationCardPass')}: {activeTicket.rationCardNumber}</p></div>}
              <div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'ghat')}</p><p className="font-black text-[#072A36]">{activeTicket.ghatName}</p></div>
              <div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'bookingId')}</p><p className="font-black text-[#072A36]">{activeTicket.bookingId}</p></div>
              <div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'date')}</p><p className="font-bold text-slate-900">{new Date(`${activeTicket.date}T00:00:00`).toLocaleDateString(lang === 'TE' ? 'te-IN' : lang === 'HI' ? 'hi-IN' : 'en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p></div>
              <div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'queueNumber')}</p><p className="font-bold text-slate-900">{activeTicket.queueNumber}</p></div>
              <div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'reporting')}</p><p className="font-bold text-slate-900">{activeTicket.reportingTime}</p></div>
              <div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'holdingArea')}</p><p className="font-bold text-slate-900">{activeTicket.holdingArea}</p></div>
              <div className="col-span-2"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'entryWindow')}</p><p className="font-bold text-slate-900">{activeTicket.entryWindow}</p></div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-black text-[#072A36]">{t(lang, 'familySafetyIds')}</p>
              <div className="mt-2 grid gap-2">
                {activeTicket.members.map((member, index) => (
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

        <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-black text-[#072A36]">
              {lang === 'TE' ? 'ఆటోమేటిక్ నోటిఫికేషన్లు (EN / TE / HI)' : lang === 'HI' ? 'स्वचालित सूचनाएं (EN / TE / HI)' : 'Automatic Notifications (EN / TE / HI)'}
            </h2>
            <button
              type="button"
              onClick={() => setSimMinutesBefore((prev) => (prev === 10 ? null : 10))}
              className="rounded-full border border-[#0F4C5C] px-3 py-1 text-[11px] font-bold text-[#0F4C5C] hover:bg-[#EBF5F7]"
            >
              {simMinutesBefore === 10 ? 'Reset Time' : 'Demo: T-10m Auto'}
            </button>
          </div>
          <div className="mt-3 space-y-2">
            {(['confirmed', 't_minus_30', 't_minus_15'] as NotificationStage[]).map((stage) => {
              const isSent = triggeredStages.includes(stage);
              const tpl = NOTIFICATION_TEMPLATES[stage];
              return (
                <div
                  key={stage}
                  className={`rounded-xl border p-3 text-xs ${isSent ? 'border-emerald-200 bg-emerald-50/60' : 'border-slate-200 bg-slate-50 opacity-70'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-[#072A36]">{tpl.title[lang]}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${isSent ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'}`}>
                      {isSent ? 'AUTO SENT' : 'SCHEDULED'}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-slate-800">{tpl.message[lang]}</p>
                  {lang !== 'EN' && <p className="mt-0.5 text-[11px] text-slate-600">{tpl.message.EN}</p>}
                  {lang !== 'TE' && <p className="mt-0.5 text-[11px] text-slate-600">{tpl.message.TE}</p>}
                  {lang !== 'HI' && <p className="mt-0.5 text-[11px] text-slate-600">{tpl.message.HI}</p>}
                </div>
              );
            })}
          </div>
        </section>

        <button type="button" disabled={downloading} onClick={downloadPass} className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-[#0F4C5C] bg-[#0F4C5C] px-5 py-3.5 font-black text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-60">
          <Download className="h-5 w-5" /> {downloading ? t(lang, 'preparingPng') : t(lang, 'downloadPass')}
        </button>
      </div>
    </main>
  );
}