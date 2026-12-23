import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, ChevronDown, Clock3, Contact, Eye, EyeOff, Globe2, LifeBuoy, LockKeyhole, Mail, MapPin, MonitorCog, Phone, QrCode, Radio, ShieldAlert, Sparkles, Users, Waves, X } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { t } from '../data/translations';
import { GhatSlotLogo } from '../components/GhatSlotLogo';
import { LanguageSelector } from '../components/LanguageSelector';
import type { FamilyMember, UserProfile } from '../types';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, setUser, setMembers, lang, setLang, registerAccount, findRegisteredAccount } = useBooking();
  const [authOpen, setAuthOpen] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [age, setAge] = useState<number | ''>('');
  const [gender, setGender] = useState<UserProfile['gender'] | ''>('');
  const [idProofType, setIdProofType] = useState<UserProfile['idProofType']>('Aadhaar');
  const [idProofNumber, setIdProofNumber] = useState('');

  const features = [
    { icon: Clock3, title: t(lang, 'featureDynamic') },
    { icon: Radio, title: t(lang, 'featureCrowd') },
    { icon: Sparkles, title: t(lang, 'smartRecommended') },
    { icon: QrCode, title: lang === 'EN' ? 'QR Pass & Verification' : lang === 'TE' ? 'QR పాస్ & ధృవీకరణ' : 'QR पास और सत्यापन' },
    { icon: ShieldAlert, title: t(lang, 'featureEmergency') },
    { icon: Globe2, title: t(lang, 'featureMultilingual') },
    { icon: Users, title: lang === 'EN' ? 'Family Safety' : lang === 'TE' ? 'కుటుంబ భద్రత' : 'पारिवारिक सुरक्षा' },
    { icon: MonitorCog, title: lang === 'EN' ? 'Government Dashboard' : lang === 'TE' ? 'ప్రభుత్వ డాష్బోర్డ్' : 'सरकारी डैशबोर्ड' },
  ];

  const faqs = [
    { question: t(lang, 'faq1Question'), answer: t(lang, 'faq1Answer') },
    { question: t(lang, 'faq2Question'), answer: t(lang, 'faq2Answer') },
    { question: t(lang, 'faq3Question'), answer: t(lang, 'faq3Answer') },
    { question: t(lang, 'faq4Question'), answer: t(lang, 'faq4Answer') },
    { question: t(lang, 'faq5Question'), answer: t(lang, 'faq5Answer') },
    { question: t(lang, 'faq6Question'), answer: t(lang, 'faq6Answer') },
  ];

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^[6-9]\d{9}$/.test(mobile)) { setError(t(lang, 'validMobile')); return; }
    if (!/^\d{4}$/.test(pin)) { setError(t(lang, 'validPin')); return; }
    if (isSignup) {
      if (!/^\d{4}$/.test(confirmPin) || pin !== confirmPin) {
        setError(lang === 'EN' ? '4-digit passwords do not match.' : lang === 'TE' ? '4-అంకెల పాస్‌వర్డ్‌లు సరిపోలడం లేదు.' : '4-अंकीय पासवर्ड मेल नहीं खाते।');
        return;
      }
      if (findRegisteredAccount(mobile)) {
        setError(lang === 'EN' ? 'Mobile number already registered. Please use Login.' : lang === 'TE' ? 'మొబైల్ నంబర్ ఇప్పటికే నమోదు చేయబడింది. దయచేసి లాగిన్ ఉపయోగించండి.' : 'मोबाइल नंबर पहले से पंजीकृत है। कृपया लॉगिन करें।');
        return;
      }
    } else {
      const account = findRegisteredAccount(mobile);
      if (!account) {
        setError(lang === 'EN' ? 'Account not found. Please register first.' : lang === 'TE' ? 'ఖాతా కనుగొనబడలేదు. దయచేసి ముందుగా నమోదు చేసుకోండి.' : 'खाता नहीं मिला। कृपया पहले पंजीकरण करें।');
        return;
      }
      if (account.pin !== pin) {
        setPin('');
        setError(lang === 'EN' ? 'Incorrect 4-digit password. Please try again.' : lang === 'TE' ? 'తప్పు 4-అంకెల పాస్‌వర్డ్. దయచేసి మళ్లీ ప్రయత్నించండి.' : 'गलत 4-अंकीय पासवर्ड। कृपया फिर प्रयास करें।');
        return;
      }
    }
    if (isSignup && (!name.trim() || age === '' || !gender || !idProofNumber.trim())) {
      setError(lang === 'EN' ? 'Complete all registration details.' : lang === 'TE' ? 'దయచేసి అన్ని నమోదు వివరాలను పూర్తి చేయండి.' : 'कृपया सभी पंजीकरण विवरण पूरा करें।');
      return;
    }
    const loginAccount = !isSignup ? findRegisteredAccount(mobile) : undefined;
    const profileAge = isSignup ? Number(age) : (loginAccount?.age || 32);
    const profileGender = isSignup ? gender as UserProfile['gender'] : (loginAccount?.gender || 'Male');
    const profileIdProofType = isSignup ? idProofType : (loginAccount?.idProofType || 'Aadhaar');
    const profileIdProofNumber = isSignup ? idProofNumber.trim() : (loginAccount?.idProofNumber || '');
    const profile: UserProfile = {
      name: isSignup ? name.trim() : (loginAccount?.name || `Pilgrim (${mobile.slice(-4)})`),
      mobile,
      mobileNumber: mobile.replace(/\D/g, '').slice(-10),
      pin,
      age: profileAge,
      gender: profileGender,
      idProofType: profileIdProofType,
      idProofNumber: profileIdProofNumber,
    };
    if (isSignup && !registerAccount(profile)) return;
    setUser(profile);
    setMembers([{ id: 'M-01', name: profile.name, age: profile.age, gender: profile.gender, needsAssistance: profile.age >= 60, idProofType: profile.idProofType, idProofNumber: profile.idProofNumber }]);
    setAuthOpen(false);
    navigate('/book');
  };

  return (
    <main className="min-h-screen bg-mist text-slate-900">
      <header className="bg-white">
        <div className="bg-[#0F4C5C] px-4 py-1.5 text-center text-[11px] font-semibold text-white">{t(lang, 'govtName')}</div>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3 lg:px-8">
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center bg-white text-left">
            <GhatSlotLogo lang={lang} showSubtitle />
          </button>
          <nav className="hidden items-center gap-6 text-base font-semibold text-[#072A36] lg:flex">
            <a href="#home" className="whitespace-nowrap text-[#0F4C5C]">{t(lang, 'home')}</a>
            <a href="#about" className="whitespace-nowrap hover:text-[#0F4C5C]">{t(lang, 'about')}</a>
            <a href="#features" className="whitespace-nowrap hover:text-[#0F4C5C]">{t(lang, 'features')}</a>
            <a href="#faqs" className="whitespace-nowrap hover:text-[#0F4C5C]">{t(lang, 'faqs')}</a>
            <a href="#contact" className="whitespace-nowrap hover:text-[#0F4C5C]">{t(lang, 'contact')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <LanguageSelector lang={lang} setLang={setLang} compact />
            {user ? (
              <button type="button" onClick={() => navigate('/dashboard')} className="hidden items-center gap-2 whitespace-nowrap rounded-full border-2 border-[#0F4C5C] bg-white px-3 py-2 text-sm font-semibold text-[#072A36] sm:flex">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0F4C5C] text-xs text-white">{user.name.charAt(0).toUpperCase()}</span>
                <span className="hidden md:inline">{user.name}</span>
                <span className="hidden lg:inline">{t(lang, 'myProfileBookings')}</span>
              </button>
            ) : (
              <button type="button" onClick={() => { setIsSignup(false); setAuthOpen(true); }} className="whitespace-nowrap rounded-full bg-[#0F4C5C] px-2.5 py-2 text-xs font-semibold text-white sm:px-5 sm:py-2.5 sm:text-base">{t(lang, 'login')}</button>
            )}
          </div>
        </div>
      </header>

      <section
        id="home"
        className="relative min-h-[520px] overflow-hidden bg-cover bg-center flex items-center lg:min-h-[580px]"
        style={{ backgroundImage: "url('https://t3.ftcdn.net/jpg/04/26/24/84/360_F_426248424_2kgUreoZqiys3O5gkUn9pEvEUIarBHj3.jpg')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#072A36]/95 via-[#072A36]/85 to-transparent" />
        <div className="relative z-10 w-full">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 lg:py-12">
            <div className="max-w-3xl rounded-3xl border border-white/15 bg-[#072A36]/35 px-6 py-8 shadow-2xl backdrop-blur-[2px] sm:px-8">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-[#072A36]/80 px-4 py-2 text-xs font-bold text-white shadow-sm"><CalendarDays className="h-4 w-4 text-amber-300" />{t(lang, 'heroDate')}</div>
              <h1 className="max-w-2xl text-4xl font-black leading-[1.08] tracking-tight text-white drop-shadow-lg sm:text-6xl">{t(lang, 'heroTitle')}</h1>
              <p className="mt-3 text-xl font-black text-amber-300 drop-shadow sm:text-2xl">{t(lang, 'heroSubtitle')}</p>
              <div className="mt-6 inline-flex rounded-full border border-white/25 bg-[#0F4C5C]/95 px-5 py-2.5 text-sm font-bold text-white shadow-lg">{t(lang, 'heroTagline')}</div>
              <div className="mt-8"><button type="button" onClick={() => { setIsSignup(true); setAuthOpen(true); }} className="rounded-full bg-[#F58220] px-7 py-4 text-base font-black text-white shadow-xl ring-1 ring-amber-200/40 transition hover:bg-[#d96f12]">{t(lang, 'bookBath')}</button></div>
            </div>
          </div>
          <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-8">
            <div className="grid rounded-2xl border border-white/30 bg-[#072A36]/85 shadow-xl backdrop-blur-sm sm:grid-cols-2 lg:grid-cols-4">
              {[[Clock3, t(lang, 'featureDynamic')], [Radio, t(lang, 'featureCrowd')], [LifeBuoy, t(lang, 'featureEmergency')], [Globe2, t(lang, 'featureMultilingual')]].map(([Icon, title], index) => {
                const HighlightIcon = Icon as React.ElementType;
                return <div key={String(title)} className={`flex items-center gap-3 px-5 py-4 ${index ? 'border-t border-white/15 sm:border-t-0 sm:border-l' : ''}`}><div className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-amber-300"><HighlightIcon className="h-5 w-5"/></div><p className="text-xs font-black text-white">{String(title)}</p></div>;
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="scroll-mt-24 bg-white px-4 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="overflow-hidden rounded-3xl border border-[#0F4C5C]/20 border-l-4 border-l-[#0F4C5C] bg-sky-50/70 shadow-sm">
            <div className="px-6 py-8 sm:px-10 sm:py-10">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#C85A12]">GHATSLOT 2027</p>
              <h2 className="mt-3 text-3xl font-black text-[#072A36] sm:text-4xl">{t(lang, 'aboutTitle')}</h2>
              <div className="mt-6 space-y-4 text-base leading-7 text-slate-800 sm:text-lg">
                <p>{t(lang, 'aboutLine1')}</p>
                <p>{t(lang, 'aboutLine2')}</p>
                <p>{t(lang, 'aboutLine3')}</p>
                <p>{t(lang, 'aboutLine4')}</p>
                <p>{t(lang, 'aboutLine5')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="relative overflow-hidden bg-[#F0F7F9] px-4 py-14 sm:px-8 sm:py-20">
        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center"><p className="text-xs font-black uppercase tracking-[0.2em] text-[#C85A12]">GHATSLOT Digital Services</p><h2 className="mt-3 text-3xl font-black text-[#072A36] sm:text-4xl">{t(lang, 'featureTitle')}</h2><p className="mt-4 text-sm leading-7 text-slate-700 sm:text-base">{t(lang, 'featureSubtitle')}</p></div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{features.map(({ icon: Icon, title }) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="grid h-12 w-12 place-items-center rounded-xl bg-[#F0F7F9] text-[#0F4C5C]"><Icon className="h-6 w-6"/></div><h3 className="mt-5 font-black text-[#072A36]">{title}</h3><div className="mt-4 h-1 w-9 rounded-full bg-[#F58220]"/></article>)}</div>
        </div>
      </section>

      <section id="faqs" className="scroll-mt-24 bg-[#F2F7F9] px-4 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#C85A12]">GHATSLOT 2027</p>
            <h2 className="mt-3 text-3xl font-black text-[#072A36] sm:text-4xl">{t(lang, 'faqTitle')}</h2>
          </div>
          <div className="mt-8 space-y-3">
            {faqs.map((faq, index) => {
              const expanded = openFaq === index;
              return (
                <article key={faq.question} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(expanded ? null : index)}
                    aria-expanded={expanded}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[#072A36] sm:px-6 sm:py-5"
                  >
                    <span className="font-black">{faq.question}</span>
                    <ChevronDown className={`h-5 w-5 shrink-0 text-[#0F4C5C] transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
                  </button>
                  {expanded && <div className="border-t border-slate-200 px-5 py-4 text-sm leading-7 text-slate-700 sm:px-6 sm:text-base">{faq.answer}</div>}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 bg-[#F2F7F9] px-4 py-14 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-7xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="text-center">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#C85A12]">GHATSLOT 2027</p>
            <h2 className="mt-3 text-3xl font-black text-[#072A36] sm:text-4xl">{t(lang, 'contactTitle')}</h2>
            <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-slate-700 sm:text-base">{t(lang, 'contactSubtitle')}</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 bg-sky-50/50 p-5">
              <div className="grid h-12 w-12 place-items-center rounded-full bg-[#0F4C5C] text-white"><Phone className="h-5 w-5"/></div>
              <h3 className="mt-4 font-black text-[#072A36]">{t(lang, 'helplineCardTitle')}</h3>
              <div className="mt-3 space-y-2 text-sm text-slate-700">
                <a href="tel:18004252027" className="block font-black text-[#0F4C5C] underline underline-offset-2">1800-425-2027 <span className="font-bold text-slate-600">({t(lang, 'tollFree')})</span></a>
                <a href="tel:112" className="block font-black text-[#0F4C5C] underline underline-offset-2">112 <span className="font-bold text-slate-600">({t(lang, 'emergencyControlRoom')})</span></a>
              </div>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-sky-50/50 p-5">
              <div className="grid h-12 w-12 place-items-center rounded-full bg-[#0F4C5C] text-white"><Mail className="h-5 w-5"/></div>
              <h3 className="mt-4 font-black text-[#072A36]">{t(lang, 'supportEmailCardTitle')}</h3>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a href="mailto:support@ghatslot2027.ap.gov.in" className="break-all text-sm font-black text-[#0F4C5C] underline underline-offset-2">support@ghatslot2027.ap.gov.in</a>
                <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{t(lang, 'demoMail')}</span>
              </div>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-sky-50/50 p-5">
              <div className="grid h-12 w-12 place-items-center rounded-full bg-[#0F4C5C] text-white"><MapPin className="h-5 w-5"/></div>
              <h3 className="mt-4 font-black text-[#072A36]">{t(lang, 'controlRoomCardTitle')}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-700">{t(lang, 'controlRoomAddress')}</p>
            </article>
          </div>
        </div>
      </section>

      <footer className="bg-[#0F4C5C] px-4 py-7 text-center text-white"><Waves className="mx-auto h-7 w-7 text-[#F58220]"/><p className="mt-2 font-black">{t(lang, 'footerTogether')}</p><p className="mt-2 text-xs text-white">{t(lang, 'helpline')}</p></footer>

      {authOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#072A36]/70 px-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between"><div><p className="text-xs font-black uppercase tracking-widest text-[#C85A12]">GHATSLOT 2027</p><h2 className="mt-1 text-2xl font-black text-[#072A36]">{isSignup ? t(lang, 'newRegistration') : t(lang, 'pilgrimLogin')}</h2></div><button type="button" onClick={() => setAuthOpen(false)} aria-label={t(lang, 'close')} className="rounded-full border-2 border-[#0F4C5C] bg-white p-2 text-[#072A36]"><X className="h-5 w-5"/></button></div>
            <div className="mt-5 grid grid-cols-2 rounded-xl bg-[#F0F7F9] p-1"><button type="button" onClick={() => setIsSignup(false)} className={`rounded-lg py-2.5 text-sm font-black ${!isSignup ? 'bg-[#0F4C5C] text-white' : 'border border-[#0F4C5C] bg-white text-[#072A36]'}`}>{t(lang, 'login')}</button><button type="button" onClick={() => setIsSignup(true)} className={`rounded-lg py-2.5 text-sm font-black ${isSignup ? 'bg-[#0F4C5C] text-white' : 'border border-[#0F4C5C] bg-white text-[#072A36]'}`}>{t(lang, 'register')}</button></div>
            <form onSubmit={submit} className="mt-5 space-y-4">
              {isSignup && (
                <>
                  <label className="block text-xs font-black text-[#072A36]">{t(lang, 'fullName')}<div className="mt-1.5 flex items-center rounded-xl border border-slate-300 bg-white px-3"><Contact className="h-4 w-4 text-slate-500"/><input value={name} onChange={(e) => setName(e.target.value)} className="w-full border-0 bg-white px-3 py-3 text-sm text-slate-900 outline-none placeholder-slate-400" placeholder={lang === 'EN' ? 'Enter full name' : lang === 'TE' ? 'పూర్తి పేరు నమోదు చేయండి' : 'पूरा नाम दर्ज करें'}/></div></label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs font-black text-[#072A36]">{lang === 'EN' ? 'Age' : lang === 'TE' ? 'వయస్సు' : 'आयु'}<input type="number" min="1" max="120" value={age} onChange={(e) => setAge(e.target.value === '' ? '' : Number(e.target.value))} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900"/></label>
                    <label className="text-xs font-black text-[#072A36]">{t(lang, 'gender')}<select value={gender} onChange={(e) => setGender(e.target.value as UserProfile['gender'])} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900"><option value="">Select</option><option value="Male">{t(lang, 'male')}</option><option value="Female">{t(lang, 'female')}</option><option value="Other">{t(lang, 'other')}</option></select></label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs font-black text-[#072A36]">{t(lang, 'idProofType')}<select value={idProofType} onChange={(e) => setIdProofType(e.target.value as UserProfile['idProofType'])} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900"><option value="Aadhaar">Aadhaar</option><option value="Voter ID">Voter ID</option><option value="PAN">PAN</option><option value="Passport">Passport</option></select></label>
                    <label className="text-xs font-black text-[#072A36]">{t(lang, 'idProofNumber')}<input value={idProofNumber} onChange={(e) => setIdProofNumber(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900" placeholder={idProofType === 'Aadhaar' ? (lang === 'EN' ? '12-digit Aadhaar' : lang === 'TE' ? '12 అంకెల ఆధార్' : '12-अंकीय आधार') : t(lang, 'idProofNumber')}/></label>
                  </div>
                </>
              )}
              <label className="block text-xs font-black text-[#072A36]">{t(lang, 'mobile')}<div className="mt-1.5 flex items-center rounded-xl border border-slate-300 bg-white px-3"><Phone className="h-4 w-4 text-slate-500"/><input inputMode="numeric" maxLength={10} value={mobile} onChange={(e) => { setMobile(e.target.value.replace(/\D/g, '')); setError(''); }} className="w-full border-0 bg-white px-3 py-3 text-sm text-slate-900 outline-none placeholder-slate-400" placeholder="9876543210"/></div></label>
              <label className="block text-xs font-black text-[#072A36]">{isSignup ? t(lang, 'createPassword') : t(lang, 'pin')}<div className="mt-1.5 flex items-center rounded-xl border border-slate-300 bg-white px-3"><LockKeyhole className="h-4 w-4 text-slate-500"/><input type={showPassword ? 'text' : 'password'} inputMode="numeric" maxLength={4} value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, '').slice(0, 4)); setError(''); }} className="w-full border-0 bg-white px-3 py-3 text-sm text-slate-900 outline-none placeholder-slate-400" placeholder={t(lang, 'passwordPlaceholder')}/><button type="button" onClick={() => setShowPassword((visible) => !visible)} className="p-1 text-slate-500" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}</button></div></label>
              {isSignup && <label className="block text-xs font-black text-[#072A36]">{t(lang, 'confirmPassword')}<div className="mt-1.5 flex items-center rounded-xl border border-slate-300 bg-white px-3"><LockKeyhole className="h-4 w-4 text-slate-500"/><input type={showPassword ? 'text' : 'password'} inputMode="numeric" maxLength={4} value={confirmPin} onChange={(e) => { setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4)); setError(''); }} className="w-full border-0 bg-white px-3 py-3 text-sm text-slate-900 outline-none placeholder-slate-400" placeholder={t(lang, 'passwordPlaceholder')}/></div></label>}
              {!isSignup && <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600">Demo: 9876543210 / Password: 2027</p>}
              {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">{error}</p>}
              <button type="submit" className="w-full rounded-full bg-[#F58220] py-3.5 font-black text-white">{t(lang, 'continueBooking')}</button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};
