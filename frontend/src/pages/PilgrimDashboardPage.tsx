import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Download, LogOut, Plus, Ticket, Trash2, UserRound } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { t } from '../data/translations';
import { GhatSlotLogo } from '../components/GhatSlotLogo';
import type { FamilyMember } from '../types';
import type { UserProfile } from '../types';

const emblemUrl = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Emblem_of_Andhra_Pradesh.svg/240px-Emblem_of_Andhra_Pradesh.svg.png';

const formatIdProof = (member: FamilyMember) => {
  const number = member.idProofNumber.trim();
  if (member.idProofType === 'Aadhaar' && number.length >= 4) return `Aadhaar: XXXX-XXXX-${number.slice(-4)}`;
  return `${member.idProofType}: ${number}`;
};

export default function PilgrimDashboardPage() {
  const navigate = useNavigate();
  const { user, setUser, bookings, cancelBooking, setConfirmedTicket, lang, setLang } = useBooking();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<UserProfile | null>(null);

  if (!user) return null;

  const accountId = `PLG-2027-${user.mobile.replace(/\D/g, '').slice(-4).padStart(4, '0')}`;
  const startEdit = () => {
    setDraft({ ...user });
    setEditing(true);
  };
  const saveEdit = () => {
    if (!draft || !draft.name.trim() || draft.age < 1 || !draft.idProofNumber.trim()) return;
    setUser({ ...draft, name: draft.name.trim(), idProofNumber: draft.idProofNumber.trim() });
    setEditing(false);
  };

  const cancel = (bookingId: string) => {
    if (window.confirm(t(lang, 'cancelConfirm'))) cancelBooking(bookingId);
  };

  return (
    <main className="min-h-screen bg-[#F0F7F9] pb-16">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <button type="button" onClick={() => navigate('/')} className="flex items-center gap-3 bg-white text-left">
            <img src={emblemUrl} alt="Government of Andhra Pradesh Emblem" className="w-9 h-9 object-contain rounded-full bg-white p-0.5 border border-amber-400/70 shadow-sm shrink-0" />
            <div className="h-6 w-px bg-slate-200" />
            <GhatSlotLogo lang={lang} showSubtitle />
          </button>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setLang(lang === 'EN' ? 'TE' : 'EN')} className="rounded-full border-2 border-[#0F4C5C] bg-white px-3 py-2 text-xs font-black text-[#072A36]">{lang === 'EN' ? 'తెలుగు' : 'English'}</button>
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
              <label className="text-xs font-black text-[#072A36]">{lang === 'EN' ? 'Age' : 'వయస్సు'}<input type="number" min="1" max="120" value={draft.age} onChange={(e) => setDraft({ ...draft, age: Number(e.target.value) })} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"/></label>
              <label className="text-xs font-black text-[#072A36]">{t(lang, 'gender')}<select value={draft.gender} onChange={(e) => setDraft({ ...draft, gender: e.target.value as UserProfile['gender'] })} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"><option value="Male">{t(lang, 'male')}</option><option value="Female">{t(lang, 'female')}</option><option value="Other">{t(lang, 'other')}</option></select></label>
              <label className="text-xs font-black text-[#072A36]">{t(lang, 'idProofType')}<select value={draft.idProofType} onChange={(e) => setDraft({ ...draft, idProofType: e.target.value as UserProfile['idProofType'], idProofNumber: '' })} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"><option value="Aadhaar">Aadhaar</option><option value="Voter ID">Voter ID</option><option value="PAN">PAN</option><option value="Passport">Passport</option></select></label>
              <label className="text-xs font-black text-[#072A36]">{t(lang, 'idProofNumber')}<input value={draft.idProofNumber} onChange={(e) => setDraft({ ...draft, idProofNumber: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"/></label>
              <div className="flex items-end gap-2"><button type="button" onClick={saveEdit} className="rounded-full bg-[#0F4C5C] px-5 py-2.5 text-sm font-black text-white">{t(lang, 'save')}</button><button type="button" onClick={() => setEditing(false)} className="rounded-full border-2 border-slate-300 bg-white px-5 py-2.5 text-sm font-black text-[#072A36]">{t(lang, 'back')}</button></div>
            </div>
          ) : null}
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-[#F0F7F9] p-4"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'fullName')}</p><p className="mt-1 font-black text-[#072A36]">{user.name}</p></div>
            <div className="rounded-xl border border-slate-200 bg-[#F0F7F9] p-4"><p className="text-[10px] font-bold text-slate-600">{lang === 'EN' ? 'Age & Gender' : 'వయస్సు & లింగం'}</p><p className="mt-1 font-black text-[#072A36]">{user.age} Years • {lang === 'EN' ? user.gender : user.gender === 'Male' ? 'పురుషుడు' : user.gender === 'Female' ? 'స్త్రీ' : 'ఇతరం'}</p></div>
            <div className="rounded-xl border border-slate-200 bg-[#F0F7F9] p-4"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'registeredMobile')}</p><p className="mt-1 font-black text-[#072A36]">{user.mobile}</p></div>
            <div className="rounded-xl border border-slate-200 bg-[#F0F7F9] p-4"><p className="text-[10px] font-bold text-slate-600">{lang === 'EN' ? 'ID Proof Type & Number' : 'గుర్తింపు కార్డు రకం & నంబర్'}</p><p className="mt-1 font-mono font-black text-[#072A36]">{user.idProofType}: {user.idProofType === 'Aadhaar' && user.idProofNumber.length >= 12 ? `${user.idProofNumber.slice(0, 4)} ${user.idProofNumber.slice(4, 8)} ${user.idProofNumber.slice(-4)}` : user.idProofNumber}</p></div>
            <div className="rounded-xl border border-slate-200 bg-[#F0F7F9] p-4"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'pilgrimAccountId')}</p><p className="mt-1 font-black text-[#072A36]">{accountId}</p></div>
            <div className="rounded-xl border border-slate-200 bg-[#F0F7F9] p-4"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'totalPasses')}</p><p className="mt-1 font-black text-[#072A36]">{bookings.length}</p></div>
          </div>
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
              {bookings.map((booking) => (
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
                    <div className="rounded-xl bg-[#F0F7F9] p-3"><p className="text-[10px] font-bold text-slate-600">{t(lang, 'date')}</p><p className="mt-1 font-bold text-slate-900">{new Date(`${booking.date}T00:00:00`).toLocaleDateString(lang === 'TE' ? 'te-IN' : 'en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p></div>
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
                    {booking.status !== 'CANCELLED' && <button type="button" onClick={() => cancel(booking.bookingId)} className="flex items-center gap-2 rounded-full border-2 border-red-600 bg-white px-4 py-2.5 text-sm font-black text-red-700"><Trash2 className="h-4 w-4"/>{t(lang, 'cancelPass')}</button>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
