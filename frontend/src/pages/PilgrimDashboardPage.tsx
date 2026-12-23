import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, CalendarDays, Download, LogIn, LogOut, Plus, Ticket, Trash2 } from 'lucide-react';
import {
  connectCrowdWebSocket,
  fetchCrowdSnapshotApi,
  scanGatePassApi,
  type CrowdSnapshot,
} from '../api/client';
import { useBooking } from '../context/BookingContext';
import { t } from '../data/translations';
import { GhatSlotLogo } from '../components/GhatSlotLogo';
import { LanguageSelector } from '../components/LanguageSelector';
import type { FamilyMember, UserProfile } from '../types';

const GHAT_NAME_TO_ID: Record<string, string> = {
  'kotilingala revu': 'G1',
  'pushkar ghat': 'G2',
  'saraswati ghat': 'G3',
  'gowthami ghat': 'G4',
  'tummalapalli vari revu': 'G5',
  'sri narasimha nagar ghat': 'G6',
  'dowleswaram barrage ghat': 'G7',
  'venkateswara ghat': 'G8',
  'goshpada kshetram': 'G9',
  'subrahmanyeswara ghat': 'G10',
  'nagareswaram ghat': 'G11',
  'purushottapatnam ghat': 'G12',
  'seethanagaram ghat': 'G13',
  'pattiseema ghat': 'G14',
  'vangalapudi ghat': 'G15',
};

const formatIdProof = (member: FamilyMember) => {
  const number = member.idProofNumber.trim();
  if (member.idProofType === 'Aadhaar' && number.length >= 4) return `Aadhaar: XXXX-XXXX-${number.slice(-4)}`;
  return `${member.idProofType}: ${number}`;
};

const toBackendGhatId = (ghatName: string, ghatId?: string) => {
  const direct = (ghatId || '').trim().toUpperCase();
  if (/^G\d{1,2}$/.test(direct)) return direct;

  const normalized = ghatName.trim().toLowerCase();
  for (const [key, id] of Object.entries(GHAT_NAME_TO_ID)) {
    if (normalized.includes(key)) return id;
  }

  return 'G1';
};

export default function PilgrimDashboardPage() {
  const navigate = useNavigate();
  const { currentUser: user, updateUser, userBookings: bookings, cancelBooking, setConfirmedTicket, setUser, lang, setLang } = useBooking();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<UserProfile | null>(null);
  const [selectedGhatId, setSelectedGhatId] = useState<string>('G1');
  const [crowdSnapshot, setCrowdSnapshot] = useState<CrowdSnapshot | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [scanBusyId, setScanBusyId] = useState<string | null>(null);
  const [scanNotice, setScanNotice] = useState<string | null>(null);

  useEffect(() => {
    const firstActive = bookings.find((b) => b.status !== 'CANCELLED') || bookings[0];
    if (firstActive) {
      const ghatId = (firstActive as typeof firstActive & { ghatId?: string }).ghatId;
      setSelectedGhatId(toBackendGhatId(firstActive.ghatName || '', ghatId));
    }
  }, [bookings]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setWsConnected(false);

    fetchCrowdSnapshotApi(selectedGhatId)
      .then((res) => {
        if (active && res?.crowd) setCrowdSnapshot(res.crowd);
      })
      .catch(() => {
        // Backend may be offline during local demo.
      });

    let ws: WebSocket | null = null;
    try {
      ws = connectCrowdWebSocket(
        selectedGhatId,
        (msg) => {
          if (!active) return;
          setWsConnected(true);
          if (msg?.data) setCrowdSnapshot(msg.data);
        },
        () => {
          if (active) setWsConnected(false);
        }
      );
      ws.onopen = () => {
        if (active) setWsConnected(true);
      };
      ws.onclose = () => {
        if (active) setWsConnected(false);
      };
    } catch {
      setWsConnected(false);
    }

    return () => {
      active = false;
      ws?.close();
    };
  }, [user, selectedGhatId]);

  if (!user) return null;

  const accountId = `PLG-2027-${user.mobile.replace(/\D/g, '').slice(-4).padStart(4, '0')}`;
  const startEdit = () => {
    setDraft({ ...user });
    setEditing(true);
  };
  const saveEdit = () => {
    if (!draft || !draft.name.trim() || draft.age < 1 || !draft.idProofNumber.trim()) return;
    updateUser({ ...draft, name: draft.name.trim(), idProofNumber: draft.idProofNumber.trim() });
    setEditing(false);
  };

  const cancel = (bookingId: string) => {
    if (window.confirm(t(lang, 'cancelConfirm'))) cancelBooking(bookingId);
  };

  const handleGateScan = async (bookingId: string, ghatName: string, action: 'entry' | 'exit', ghatId?: string) => {
    const resolvedGhatId = toBackendGhatId(ghatName, ghatId);
    setSelectedGhatId(resolvedGhatId);
    setScanBusyId(`${bookingId}:${action}`);
    setScanNotice(null);

    if (!bookingId.startsWith('BKG-')) {
      setScanNotice(`Local pass (${bookingId}) — backend gate scan requires a synced BKG- ticket.`);
      setScanBusyId(null);
      return;
    }

    try {
      const res = await scanGatePassApi({
        booking_id: bookingId,
        gate_id: action === 'entry' ? 'GATE-IN-01' : 'GATE-OUT-01',
        action,
      });
      if (res?.crowd) setCrowdSnapshot(res.crowd);
      setScanNotice(`Gate ${action.toUpperCase()} recorded for ${bookingId}`);
    } catch (err) {
      setScanNotice(err instanceof Error ? err.message : 'Gate scan failed');
    } finally {
      setScanBusyId(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#F0F7F9] pb-20 md:pb-8">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <button type="button" onClick={() => navigate('/')} className="flex items-center bg-white text-left">
            <GhatSlotLogo lang={lang} showSubtitle />
          </button>
          <div className="flex items-center gap-3">
            <LanguageSelector lang={lang} setLang={setLang} />
            <button type="button" onClick={() => { setUser(null); navigate('/'); }} className="rounded-full border border-slate-300 bg-white p-2 text-[#0F4C5C]" title={t(lang, 'logout')}><LogOut className="h-5 w-5"/></button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#0F4C5C] text-2xl font-black text-white">{user.name.charAt(0).toUpperCase()}</div>
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-[#C85A12]">{t(lang, 'profileDetails')}</p>
                <h1 className="mt-1 text-2xl font-black text-[#072A36]">{user.name}</h1>
                {user.age >= 60 && <span className="mt-2 inline-flex rounded-full border border-[#F58220] bg-amber-50 px-3 py-1 text-xs font-black text-[#C85A12]">{t(lang, 'seniorPriority')}</span>}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={startEdit} className="rounded-full border-2 border-[#0F4C5C] bg-white px-5 py-3 text-sm font-black text-[#072A36]">{t(lang, 'editProfile')}</button>
              <button type="button" onClick={() => navigate('/book')} className="flex items-center justify-center gap-2 rounded-full bg-[#F58220] px-5 py-3 text-sm font-black text-white shadow-lg"><Plus className="h-4 w-4"/>{t(lang, 'bookNewSlot')}</button>
            </div>
          </div>
          {editing && draft ? (
            <div className="mt-6 grid gap-3 rounded-2xl border border-[#0F4C5C]/20 bg-[#F0F7F9] p-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-xs font-black text-[#072A36]">{t(lang, 'fullName')}<input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"/></label>
              <label className="text-xs font-black text-[#072A36]">{lang === 'EN' ? 'Age' : lang === 'TE' ? 'వయస్సు' : 'आयु'}<input type="number" min="1" max="120" value={draft.age} onChange={(e) => setDraft({ ...draft, age: Number(e.target.value) })} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"/></label>
              <label className="text-xs font-black text-[#072A36]">{t(lang, 'gender')}<select value={draft.gender} onChange={(e) => setDraft({ ...draft, gender: e.target.value as UserProfile['gender'] })} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"><option value="Male">{t(lang, 'male')}</option><option value="Female">{t(lang, 'female')}</option><option value="Other">{t(lang, 'other')}</option></select></label>
              <label className="text-xs font-black text-[#072A36]">{t(lang, 'idProofType')}<select value={draft.idProofType} onChange={(e) => setDraft({ ...draft, idProofType: e.target.value as UserProfile['idProofType'], idProofNumber: '' })} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"><option value="Aadhaar">Aadhaar</option><option value="Voter ID">Voter ID</option><option value="PAN">PAN</option><option value="Passport">Passport</option></select></label>
              <label className="text-xs font-black text-[#072A36]">{t(lang, 'idProofNumber')}<input value={draft.idProofNumber} onChange={(e) => setDraft({ ...draft, idProofNumber: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"/></label>
              <div className="flex items-end gap-2"><button type="button" onClick={saveEdit} className="rounded-full bg-[#0F4C5C] px-5 py-2.5 text-sm font-black text-white">{t(lang, 'save')}</button><button type="button" onClick={() => setEditing(false)} className="rounded-full border-2 border-slate-300 bg-white px-5 py-2.5 text-sm font-black text-[#072A36]">{t(lang, 'back')}</button></div>
            </div>
          ) : null}
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-[#F0F7F9] p-4"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'fullName')}</p><p className="mt-1 font-black text-[#072A36]">{user.name}</p></div>
            <div className="rounded-xl border border-slate-200 bg-[#F0F7F9] p-4"><p className="text-[10px] font-bold text-slate-600">{lang === 'EN' ? 'Age & Gender' : lang === 'TE' ? 'వయస్సు & లింగం' : 'आयु और लिंग'}</p><p className="mt-1 font-black text-[#072A36]">{user.age} {lang === 'HI' ? 'वर्ष' : lang === 'TE' ? 'ఏళ్లు' : 'Years'} • {lang === 'EN' ? user.gender : lang === 'TE' ? (user.gender === 'Male' ? 'పురుషుడు' : user.gender === 'Female' ? 'స్త్రీ' : 'ఇతరం') : (user.gender === 'Male' ? 'पुरुष' : user.gender === 'Female' ? 'महिला' : 'अन्य')}</p></div>
            <div className="rounded-xl border border-slate-200 bg-[#F0F7F9] p-4"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'registeredMobile')}</p><p className="mt-1 font-black text-[#072A36]">{user.mobile}</p></div>
            <div className="rounded-xl border border-slate-200 bg-[#F0F7F9] p-4"><p className="text-[10px] font-bold text-slate-600">{lang === 'EN' ? 'ID Proof Type & Number' : lang === 'TE' ? 'గుర్తింపు కార్డు రకం & నంబర్' : 'आईडी प्रमाण प्रकार और नंबर'}</p><p className="mt-1 font-mono font-black text-[#072A36]">{user.idProofType}: {user.idProofType === 'Aadhaar' && user.idProofNumber.length >= 12 ? `${user.idProofNumber.slice(0, 4)} ${user.idProofNumber.slice(4, 8)} ${user.idProofNumber.slice(-4)}` : user.idProofNumber}</p></div>
            <div className="rounded-xl border border-slate-200 bg-[#F0F7F9] p-4"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'pilgrimAccountId')}</p><p className="mt-1 font-black text-[#072A36]">{accountId}</p></div>
            <div className="rounded-xl border border-slate-200 bg-[#F0F7F9] p-4"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'totalPasses')}</p><p className="mt-1 font-black text-[#072A36]">{bookings.length}</p></div>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#0F4C5C]" />
              <h2 className="text-lg font-black text-[#072A36]">Live Ghat Crowd ({selectedGhatId})</h2>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-black ${wsConnected ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
              {wsConnected ? 'WS Connected' : 'WS Offline / Polling'}
            </span>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-[#F0F7F9] p-3">
              <p className="text-[10px] font-bold text-slate-600">Current Crowd</p>
              <p className="mt-1 text-xl font-black text-[#072A36]">{crowdSnapshot?.current_count ?? '—'}</p>
            </div>
            <div className="rounded-xl bg-[#F0F7F9] p-3">
              <p className="text-[10px] font-bold text-slate-600">Capacity</p>
              <p className="mt-1 text-xl font-black text-[#072A36]">{crowdSnapshot?.capacity ?? '—'}</p>
            </div>
            <div className="rounded-xl bg-[#F0F7F9] p-3">
              <p className="text-[10px] font-bold text-slate-600">Status</p>
              <p className="mt-1 text-sm font-black uppercase text-[#0F4C5C]">{crowdSnapshot?.status ?? 'Awaiting backend'}</p>
            </div>
          </div>
          {scanNotice && <p className="mt-3 text-xs font-bold text-[#0F4C5C]">{scanNotice}</p>}
        </section>

        <section className="mt-8">
          <h2 className="flex items-center gap-2 text-2xl font-black text-[#072A36]"><Ticket className="h-6 w-6 text-[#F58220]"/>{t(lang, 'myBookings')}</h2>
          {bookings.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <CalendarDays className="mx-auto h-10 w-10 text-[#0F4C5C]"/>
              <p className="mt-3 font-bold text-slate-700">{t(lang, 'noBookings')}</p>
              <button type="button" onClick={() => navigate('/book')} className="mt-5 rounded-full bg-[#F58220] px-6 py-3 text-sm font-black text-white">{t(lang, 'bookFirstSlot')}</button>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {bookings.map((booking) => {
                const bookingGhatId = (booking as typeof booking & { ghatId?: string }).ghatId;
                return (
                  <article key={booking.bookingId} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold text-slate-600">{t(lang, 'bookingId')}</p>
                        <p className="mt-1 font-black text-[#072A36]">{booking.bookingId}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1.5 text-xs font-black text-white ${booking.status === 'CANCELLED' ? 'bg-red-600' : 'bg-emerald-600'}`}>{booking.status === 'CANCELLED' ? t(lang, 'cancelled') : booking.status}</span>
                    </div>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {booking.rationCardNumber && <div className="col-span-full rounded-xl border border-[#0F4C5C]/30 bg-[#EBF5F7] p-3"><p className="text-xs font-black text-[#072A36]">{t(lang, 'familyRationCardPass')}: {booking.rationCardNumber}</p></div>}
                      <div className="rounded-xl bg-[#F0F7F9] p-3"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'ghat')}</p><p className="mt-1 font-black text-[#072A36]">{lang === 'TE' && booking.ghatTeluguName ? booking.ghatTeluguName : booking.ghatName}</p></div>
                      <div className="rounded-xl bg-[#F0F7F9] p-3"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'date')}</p><p className="mt-1 font-bold text-slate-900">{new Date(`${booking.date}T00:00:00`).toLocaleDateString(lang === 'TE' ? 'te-IN' : lang === 'HI' ? 'hi-IN' : 'en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p></div>
                      <div className="rounded-xl bg-[#F0F7F9] p-3"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'reporting')}</p><p className="mt-1 font-bold text-slate-900">{booking.reportingTime}</p></div>
                      <div className="rounded-xl bg-[#F0F7F9] p-3"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'entryWindow')}</p><p className="mt-1 font-bold text-slate-900">{booking.entryWindow}</p></div>
                      <div className="rounded-xl bg-[#F0F7F9] p-3"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'queueNumber')}</p><p className="mt-1 font-bold text-slate-900">{booking.queueNumber}</p></div>
                      <div className={`rounded-xl p-3 ${booking.holdingArea.includes('PRIORITY') ? 'border border-[#F58220] bg-amber-50' : 'bg-[#F0F7F9]'}`}><p className="text-[10px] font-bold text-slate-600">{t(lang, 'holdingArea')}</p><p className="mt-1 font-bold text-slate-900">{booking.holdingArea}</p></div>
                    </div>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {booking.members.map((member, index) => (
                        <div key={member.id} className="rounded-xl border border-slate-200 px-3 py-2 text-xs">
                          <p className="font-black text-[#072A36]">{index + 1}. {member.name}</p>
                          <p className="mt-1 text-slate-700">{member.age} · {member.gender}</p>
                          {member.needsAssistance && <p className="mt-1 text-[10px] font-bold text-[#C85A12]">{t(lang, 'seniorPriority')}</p>}
                          <p className="mt-1 font-mono font-bold text-[#0F4C5C]">{formatIdProof(member)}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {booking.status !== 'CANCELLED' && <button type="button" onClick={() => { setConfirmedTicket(booking); navigate('/ticket'); }} className="flex items-center gap-2 rounded-full bg-[#0F4C5C] px-4 py-2.5 text-sm font-black text-white"><Download className="h-4 w-4"/>{t(lang, 'viewQrPass')}</button>}
                      {booking.status !== 'CANCELLED' && (
                        <>
                          <button
                            type="button"
                            disabled={scanBusyId === `${booking.bookingId}:entry`}
                            onClick={() => handleGateScan(booking.bookingId, booking.ghatName, 'entry', bookingGhatId)}
                            className="flex items-center gap-2 rounded-full border-2 border-emerald-700 bg-emerald-50 px-4 py-2.5 text-sm font-black text-emerald-800 disabled:opacity-60"
                          >
                            <LogIn className="h-4 w-4" /> Gate Entry
                          </button>
                          <button
                            type="button"
                            disabled={scanBusyId === `${booking.bookingId}:exit`}
                            onClick={() => handleGateScan(booking.bookingId, booking.ghatName, 'exit', bookingGhatId)}
                            className="flex items-center gap-2 rounded-full border-2 border-[#0F4C5C] bg-white px-4 py-2.5 text-sm font-black text-[#072A36] disabled:opacity-60"
                          >
                            <LogOut className="h-4 w-4" /> Gate Exit
                          </button>
                        </>
                      )}
                      {booking.status !== 'CANCELLED' && <button type="button" onClick={() => cancel(booking.bookingId)} className="flex items-center gap-2 rounded-full border-2 border-red-600 bg-white px-4 py-2.5 text-sm font-black text-red-700"><Trash2 className="h-4 w-4"/>{t(lang, 'cancelPass')}</button>}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}