import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Accessibility, AlertTriangle, CalendarDays, Check, ChevronLeft, Clock3, LogOut, MapPin, Plus, Search, ShieldAlert, Trash2, Users, Waves } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { t } from '../data/translations';
import { GhatSlotLogo } from '../components/GhatSlotLogo';
import { LanguageSelector } from '../components/LanguageSelector';
import type { FamilyMember, GhatInfo, TimeSlot } from '../types';

const formatIdProof = (member: FamilyMember) => {
  const number = member.idProofNumber.trim();
  if (member.idProofType === 'Aadhaar' && number.length >= 4) {
    return `Aadhaar: XXXX-XXXX-${number.slice(-4)}`;
  }
  return `${member.idProofType}: ${number}`;
};
const dates = [
  { date: '2027-06-26', en: '26 Jun', te: '26 జూన్', hi: '26 जून', dayEn: 'Sat', dayTe: 'శని', dayHi: 'शनि' },
  { date: '2027-06-27', en: '27 Jun', te: '27 జూన్', hi: '27 जून', dayEn: 'Sun', dayTe: 'ఆది', dayHi: 'रवि' },
  { date: '2027-06-28', en: '28 Jun', te: '28 జూన్', hi: '28 जून', dayEn: 'Mon', dayTe: 'సోమ', dayHi: 'सोम' },
  { date: '2027-06-29', en: '29 Jun', te: '29 జూన్', hi: '29 जून', dayEn: 'Tue', dayTe: 'మంగళ', dayHi: 'मंगल' },
  { date: '2027-06-30', en: '30 Jun', te: '30 జూన్', hi: '30 जून', dayEn: 'Wed', dayTe: 'బుధ', dayHi: 'बुध' },
  { date: '2027-07-01', en: '1 Jul', te: '1 జూలై', hi: '1 जुलाई', dayEn: 'Thu', dayTe: 'గురు', dayHi: 'गुरु' },
  { date: '2027-07-02', en: '2 Jul', te: '2 జూలై', hi: '2 जुलाई', dayEn: 'Fri', dayTe: 'శుక్ర', dayHi: 'शुक्र' },
  { date: '2027-07-03', en: '3 Jul', te: '3 జూలై', hi: '3 जुलाई', dayEn: 'Sat', dayTe: 'శని', dayHi: 'शनि' },
  { date: '2027-07-04', en: '4 Jul', te: '4 జూలై', hi: '4 जुलाई', dayEn: 'Sun', dayTe: 'ఆది', dayHi: 'रवि' },
  { date: '2027-07-05', en: '5 Jul', te: '5 జూలై', hi: '5 जुलाई', dayEn: 'Mon', dayTe: 'సోమ', dayHi: 'सोम' },
  { date: '2027-07-06', en: '6 Jul', te: '6 జూలై', hi: '6 जुलाई', dayEn: 'Tue', dayTe: 'మంగళ', dayHi: 'मंगल' },
  { date: '2027-07-07', en: '7 Jul', te: '7 జూలై', hi: '7 जुलाई', dayEn: 'Wed', dayTe: 'బుధ', dayHi: 'बुध' },
];

const ghats: GhatInfo[] = [
  { id: 'G1', name: 'Kotilingala Revu', hindiName: 'कोटिलिंगला रेवु', teluguName: 'కోటిలింగాల రేవు', location: 'Central Heritage Zone, Rajahmundry', zone: 'Rajamahendravaram', village: 'Rajamahendravaram', villageTe: 'రాజమహేంద్రవరం', totalCapacity: 1500, availableVacancy: 1120, isRecommended: true },
  { id: 'G2', name: 'Pushkar Ghat', hindiName: 'पुष्कर घाट', teluguName: 'పుష్కర్ ఘాట్', location: 'Main Station Road, Rajahmundry', zone: 'Rajamahendravaram', village: 'Rajamahendravaram', villageTe: 'రాజమహేంద్రవరం', totalCapacity: 2000, availableVacancy: 310, isRecommended: false },
  { id: 'G3', name: 'Saraswati Ghat', hindiName: 'सरस्वती घाट', teluguName: 'సరస్వతి ఘాట్', location: 'South Temple Zone, Rajahmundry', zone: 'Rajamahendravaram', village: 'Rajamahendravaram', villageTe: 'రాజమహేంద్రవరం', totalCapacity: 1000, availableVacancy: 0, isRecommended: false },
  { id: 'G4', name: 'Gowthami Ghat', hindiName: 'गौतमी घाट', teluguName: 'గౌతమి ఘాట్', location: 'North Bank, Rajahmundry', zone: 'Rajamahendravaram', village: 'Rajamahendravaram', villageTe: 'రాజమహేంద్రవరం', totalCapacity: 1400, availableVacancy: 960, isRecommended: true },
  { id: 'G5', name: 'Tummalapalli Vari Revu', hindiName: 'तुम्मलापल्ली वरि रेवु', teluguName: 'తుమ్మలపల్లి వారి రేవు', location: 'Old Town Riverfront, Rajahmundry', zone: 'Rajamahendravaram', village: 'Rajamahendravaram', villageTe: 'రాజమహేంద్రవరం', totalCapacity: 900, availableVacancy: 540, isRecommended: false },
  { id: 'G6', name: 'Sri Narasimha Nagar Ghat', hindiName: 'श्री नरसिंह नगर घाट', teluguName: 'శ్రీ నరసింహ నగర్ ఘాట్', location: 'North-East Bank, Rajahmundry', zone: 'Rajamahendravaram', village: 'Rajamahendravaram', villageTe: 'రాజమహేంద్రవరం', totalCapacity: 850, availableVacancy: 480, isRecommended: false },
  { id: 'G7', name: 'Dowleswaram Barrage Ghat', hindiName: 'धोलेश्वरम बैरेज घाट', teluguName: 'ధవళేశ్వరం బ్యారేజ్ ఘాట్', location: 'Sir Arthur Cotton Barrage Zone', zone: 'Rajamahendravaram', village: 'Dowleswaram', villageTe: 'ధవళేశ్వరం', totalCapacity: 1600, availableVacancy: 420, isRecommended: false },
  { id: 'G8', name: 'Venkateswara Ghat', hindiName: 'वेंकटेश्वर घाट', teluguName: 'వెంకటేశ్వర ఘాట్', location: 'Temple Precinct, Rajahmundry', zone: 'Rajamahendravaram', village: 'Rajamahendravaram', villageTe: 'రాజమహేంద్రవరం', totalCapacity: 950, availableVacancy: 620, isRecommended: false },
  { id: 'G9', name: 'Goshpada Kshetram', hindiName: 'गोश्पद क्षेत्रम्', teluguName: 'గోష్పాద క్షేత్రం - ప్రధాన కొవ్వూరు ఘాట్', location: 'Main Kovvur Ghat, West Bank', zone: 'Kovvur', village: 'Kovvur', villageTe: 'కొవ్వూరు', totalCapacity: 1800, availableVacancy: 1290, isRecommended: true },
  { id: 'G10', name: 'Subrahmanyeswara Ghat', hindiName: 'सुब्रह्मण्येश्वर घाट', teluguName: 'సుబ్రహ్మణ్యేశ్వర ఘాట్', location: 'Kovvur Temple Bank', zone: 'Kovvur', village: 'Kovvur', villageTe: 'కొవ్వూరు', totalCapacity: 900, availableVacancy: 580, isRecommended: false },
  { id: 'G11', name: 'Nagareswaram Ghat', hindiName: 'नगरेश्वरम घाट', teluguName: 'నగరేశ్వరం ఘాట్', location: 'Kovvur Heritage Bank', zone: 'Kovvur', village: 'Kovvur', villageTe: 'కొవ్వూరు', totalCapacity: 850, availableVacancy: 210, isRecommended: false },
  { id: 'G12', name: 'Purushottapatnam Ghat', hindiName: 'पुरुषोत्तपट्नम घाट', teluguName: 'పురుషోత్తపట్నం ఘాట్', location: 'Polavaram Route Bank', zone: 'Nearby', village: 'Purushottapatnam', villageTe: 'పురుషోత్తపట్నం', totalCapacity: 1100, availableVacancy: 830, isRecommended: true },
  { id: 'G13', name: 'Seethanagaram Ghat', hindiName: 'सीतानगरम घाट', teluguName: 'సీతానగరం ఘాట్', location: 'Seethanagaram Riverfront', zone: 'Nearby', village: 'Seethanagaram', villageTe: 'సీతానగరం', totalCapacity: 950, availableVacancy: 670, isRecommended: false },
  { id: 'G14', name: 'Pattiseema Ghat', hindiName: 'पत्तिसीमा घाट', teluguName: 'పట్టిసీమ ఘాట్', location: 'Pattiseema Temple Island Ferry Zone', zone: 'Nearby', village: 'Pattiseema', villageTe: 'పట్టిసీమ', totalCapacity: 1200, availableVacancy: 790, isRecommended: false },
  { id: 'G15', name: 'Vangalapudi Ghat', hindiName: 'वंगालपुडी घाट', teluguName: 'వంగలపూడి ఘాట్', location: 'Vangalapudi Village Bank', zone: 'Nearby', village: 'Vangalapudi', villageTe: 'వంగలపూడి', totalCapacity: 800, availableVacancy: 590, isRecommended: false },
];

const slots: TimeSlot[] = [
  { id: 'S1', reportingTime: '04:15 AM', entryWindow: '04:30 - 05:00 AM', startTimeISO: '2027-06-28T04:30:00', remainingCapacity: 180, sessionLabel: 'Morning' },
  { id: 'S2', reportingTime: '05:15 AM', entryWindow: '05:30 - 06:00 AM', startTimeISO: '2027-06-28T05:30:00', remainingCapacity: 145, sessionLabel: 'Morning' },
  { id: 'S3', reportingTime: '06:15 AM', entryWindow: '06:30 - 07:00 AM', startTimeISO: '2027-06-28T06:30:00', remainingCapacity: 90, sessionLabel: 'Morning' },
  { id: 'S4', reportingTime: '07:15 AM', entryWindow: '07:30 - 08:00 AM', startTimeISO: '2027-06-28T07:30:00', remainingCapacity: 65, sessionLabel: 'Morning' },
  { id: 'S5', reportingTime: '08:15 AM', entryWindow: '08:30 - 09:00 AM', startTimeISO: '2027-06-28T08:30:00', remainingCapacity: 0, sessionLabel: 'Morning' },
  { id: 'S6', reportingTime: '09:15 AM', entryWindow: '09:30 - 10:00 AM', startTimeISO: '2027-06-28T09:30:00', remainingCapacity: 40, sessionLabel: 'Morning' },
  { id: 'S7', reportingTime: '10:45 AM', entryWindow: '11:00 - 11:30 AM', startTimeISO: '2027-06-28T11:00:00', remainingCapacity: 210, sessionLabel: 'Afternoon' },
  { id: 'S8', reportingTime: '12:15 PM', entryWindow: '12:30 - 01:00 PM', startTimeISO: '2027-06-28T12:30:00', remainingCapacity: 240, sessionLabel: 'Afternoon' },
  { id: 'S9', reportingTime: '02:15 PM', entryWindow: '02:30 - 03:00 PM', startTimeISO: '2027-06-28T14:30:00', remainingCapacity: 260, sessionLabel: 'Afternoon' },
  { id: 'S10', reportingTime: '03:45 PM', entryWindow: '04:00 - 04:30 PM', startTimeISO: '2027-06-28T16:00:00', remainingCapacity: 175, sessionLabel: 'Evening' },
  { id: 'S11', reportingTime: '04:45 PM', entryWindow: '05:00 - 05:30 PM', startTimeISO: '2027-06-28T17:00:00', remainingCapacity: 110, sessionLabel: 'Evening' },
  { id: 'S12', reportingTime: '05:45 PM', entryWindow: '06:00 - 06:30 PM', startTimeISO: '2027-06-28T18:00:00', remainingCapacity: 85, sessionLabel: 'Evening' },
];

export const BookingFlowPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang, setLang, currentUser: user, setUser, userBookings, selectedDate, setSelectedDate, selectedGhat, setSelectedGhat, selectedSlot, setSelectedSlot, members, setMembers, setConfirmedTicket, addBooking, isAadhaarAlreadyBooked, hasPersonAlreadyBooked, rationCardNumber, setRationCardNumber } = useBooking();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [sosVisible, setSosVisible] = useState(false);
  const [ghatSearch, setGhatSearch] = useState('');
  const [selectedVillage, setSelectedVillage] = useState<string>('');
  const [villageSearch, setVillageSearch] = useState('');
  const [slotFilter, setSlotFilter] = useState<'ALL' | 'Morning' | 'Afternoon' | 'Evening'>('ALL');
  const [bookingMode, setBookingMode] = useState<'INDIVIDUAL' | 'RATION'>('INDIVIDUAL');
  const [rationError, setRationError] = useState('');
  const [aadhaarErrors, setAadhaarErrors] = useState<Record<string, string>>({});
  const accountHasBooking = userBookings.some((booking) => booking.status !== 'CANCELLED');

  const stepLabels = [t(lang, 'stepDate'), t(lang, 'stepGhat'), t(lang, 'stepSlot'), t(lang, 'stepFamily'), t(lang, 'stepConfirm')];

  const addMember = () => {
    if (members.length < 6) setMembers([...members, {
      id: `M-${members.length + 1}`,
      name: '',
      age: '',
      gender: '',
      needsAssistance: false,
      idProofType: bookingMode === 'RATION' ? 'Ration Card' : 'Aadhaar',
      idProofNumber: bookingMode === 'RATION' ? rationCardNumber : '',
    }]);
  };
  const removeMember = (index: number) => { if (members.length > 1) setMembers(members.filter((_, i) => i !== index)); };
  const validateAadhaarMembers = (memberList: FamilyMember[]) => {
    const counts = new Map<string, number>();
    memberList.forEach((member) => {
      if (member.idProofType?.toLowerCase() !== 'aadhaar') return;
      const normalized = member.idProofNumber.replace(/\D/g, '');
      if (normalized.length === 12) counts.set(normalized, (counts.get(normalized) || 0) + 1);
    });

    const errors: Record<string, string> = {};
    memberList.forEach((member) => {
      if (member.idProofType?.toLowerCase() !== 'aadhaar') return;
      const normalized = member.idProofNumber.replace(/\D/g, '');
      if (normalized.length !== 12) return;
      if ((counts.get(normalized) || 0) > 1) {
        errors[member.id] = t(lang, 'aadhaarDuplicateInGroup');
      } else if (isAadhaarAlreadyBooked(normalized)) {
        errors[member.id] = t(lang, 'aadhaarAlreadyBooked');
      } else {
        const idCheck = hasPersonAlreadyBooked({
          idType: member.idProofType,
          idNumber: member.idProofNumber,
        });
        if (idCheck.blocked && idCheck.reason === 'id') errors[member.id] = t(lang, 'personAlreadyBooked');
      }
    });
    memberList.forEach((member) => {
      if (member.idProofType?.toLowerCase() === 'aadhaar' || !member.idProofNumber.trim()) return;
      const idCheck = hasPersonAlreadyBooked({
        idType: member.idProofType,
        idNumber: member.idProofNumber,
      });
      if (idCheck.blocked && idCheck.reason === 'id') {
        errors[member.id] = t(lang, 'personAlreadyBooked');
      }
    });
    return errors;
  };

  const updateMember = (index: number, patch: Partial<FamilyMember>) => {
    const updatedMembers = members.map((member, i) => {
      if (i !== index) return member;
      const updated = { ...member, ...patch };
      if ('age' in patch) updated.needsAssistance = updated.age !== '' && Number(updated.age) >= 60;
      return updated;
    });
    setMembers(updatedMembers);
    setAadhaarErrors(validateAadhaarMembers(updatedMembers));
  };
  const detailsValid = members.every((m) => m.name.trim() && m.age !== '' && m.gender && m.idProofNumber.trim())
    && (bookingMode === 'INDIVIDUAL' || rationCardNumber.trim().length >= 8);

  const goNext = () => {
    if (accountHasBooking) return;
    if ((step === 1 && !selectedDate) || (step === 2 && !selectedGhat) || (step === 3 && !selectedSlot) || (step === 4 && !detailsValid)) return;
    if (step === 4) {
      const errors = validateAadhaarMembers(members);
      setAadhaarErrors(errors);
      if (Object.keys(errors).length > 0) return;
    }
    if (step < 5) setStep((step + 1) as 2 | 3 | 4 | 5);
  };
  const fetchRationFamily = () => {
    const cardNumber = rationCardNumber.trim();
    if (cardNumber.length < 8) {
      setRationError(t(lang, 'rationCardMin'));
      return;
    }
    setRationError('');
    setMembers([
      { id: 'M-01', name: user?.name || 'Family Head', age: user?.age || 42, gender: user?.gender || 'Male', needsAssistance: (user?.age || 42) >= 60, idProofType: 'Ration Card', idProofNumber: cardNumber },
      { id: 'M-02', name: lang === 'EN' ? 'Family Member 1' : lang === 'TE' ? 'కుటుంబ సభ్యుడు 1' : 'परिवार सदस्य 1', age: 38, gender: 'Female', needsAssistance: false, idProofType: 'Ration Card', idProofNumber: cardNumber },
      { id: 'M-03', name: lang === 'EN' ? 'Family Member 2' : lang === 'TE' ? 'కుటుంబ సభ్యుడు 2' : 'परिवार सदस्य 2', age: 16, gender: 'Male', needsAssistance: false, idProofType: 'Ration Card', idProofNumber: cardNumber },
      { id: 'M-04', name: lang === 'EN' ? 'Family Member 3' : lang === 'TE' ? 'కుటుంబ సభ్యుడు 3' : 'परिवार सदस्य 3', age: 68, gender: 'Female', needsAssistance: true, idProofType: 'Ration Card', idProofNumber: cardNumber },
    ]);
  };
  const confirm = () => {
    if (accountHasBooking) return;
    if (!selectedGhat || !selectedSlot) return;
    const errors = validateAadhaarMembers(members);
    setAadhaarErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStep(4);
      return;
    }
    const random = Math.floor(1000 + Math.random() * 9000);
    const ticket = { bookingId: `GS-2027-${random}`, userMobile: (user?.mobileNumber || user?.mobile || '9876543210').replace(/\D/g, '').slice(-10), qrToken: `GHATSLOT|${selectedGhat.id}|${selectedDate}|${selectedSlot.id}|${random}`, ghatName: selectedGhat.name, ghatTeluguName: selectedGhat.teluguName, date: selectedDate, reportingTime: selectedSlot.reportingTime, entryWindow: selectedSlot.entryWindow, queueNumber: `${selectedGhat.id}-${String(random).slice(-4)}`, holdingArea: members.some((m) => m.needsAssistance) ? `${selectedGhat.id}-PRIORITY` : `${selectedGhat.id}-H1`, members, rationCardNumber: bookingMode === 'RATION' ? rationCardNumber.trim() : undefined, status: 'CONFIRMED' as const };
    if (!addBooking(ticket)) {
      setAadhaarErrors(validateAadhaarMembers(members));
      setStep(4);
      return;
    }
    setConfirmedTicket(ticket);
    navigate('/ticket');
  };

  const filteredGhats = ghats.filter((ghat) => {
    const matchesVillage = !selectedVillage || ghat.village === selectedVillage;
    const search = ghatSearch.trim().toLowerCase();
    const matchesSearch = !search || ghat.name.toLowerCase().includes(search) || ghat.teluguName.includes(search) || ghat.location.toLowerCase().includes(search);
    return matchesVillage && matchesSearch;
  });
  const villages = ghats.reduce<Array<{ village: string; villageTe: string; count: number }>>((result, ghat) => {
    const existing = result.find((item) => item.village === ghat.village);
    if (existing) existing.count += 1;
    else result.push({ village: ghat.village, villageTe: ghat.villageTe, count: 1 });
    return result;
  }, []);
  const filteredSlots = slots.filter((slot) => slotFilter === 'ALL' || slot.sessionLabel === slotFilter);

  return (
    <main className="min-h-screen bg-[#F0F7F9] pb-20 md:pb-8">
      {accountHasBooking && (
        <div className="border-b border-red-700 bg-red-50 px-4 py-4 text-red-900">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p className="flex items-start gap-2 text-sm font-black"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-700"/>{t(lang, 'accountAlreadyBooked')}</p>
            <button type="button" onClick={() => navigate('/dashboard')} className="whitespace-nowrap rounded-full border-2 border-red-700 bg-white px-4 py-2 text-sm font-black text-red-700">{t(lang, 'viewExistingPass')}</button>
          </div>
        </div>
      )}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <button type="button" onClick={() => navigate('/')} className="flex items-center bg-white text-left">
            <GhatSlotLogo lang={lang} showSubtitle />
          </button>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setSosVisible(true)} className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-red-700 bg-red-600 px-3 py-2 text-sm font-semibold text-white"><ShieldAlert className="h-4 w-4"/>{t(lang, 'emergencySos')}</button>
            <div className="hidden sm:block"><LanguageSelector lang={lang} setLang={setLang} /></div>
            {user && <button type="button" onClick={() => navigate('/dashboard')} className="hidden items-center gap-2 whitespace-nowrap rounded-full border-2 border-[#0F4C5C] bg-white px-3 py-2 text-sm font-semibold text-[#072A36] lg:flex"><span className="grid h-6 w-6 place-items-center rounded-full bg-[#0F4C5C] text-[10px] text-white">{user.name.charAt(0).toUpperCase()}</span><span>{t(lang, 'myProfileBookings')}</span></button>}
            <button type="button" onClick={() => { setUser(null); navigate('/'); }} className="rounded-full border border-slate-300 bg-white p-2 text-[#0F4C5C]" title={t(lang, 'logout')}><LogOut className="h-5 w-5"/></button>
          </div>
        </div>
      </header>
      {sosVisible && <div className="bg-red-600 px-4 py-3 text-center text-sm font-bold text-white"><span className="inline-flex items-center gap-2"><AlertTriangle className="h-4 w-4"/>{t(lang, 'sosSent')}</span><button type="button" onClick={() => setSosVisible(false)} className="ml-3 rounded-full border border-white bg-white px-3 py-1 text-xs font-black text-red-700">{t(lang, 'dismiss')}</button></div>}

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-start justify-between overflow-x-auto px-1">
          {stepLabels.map((label, index) => {
            const number = index + 1;
            return <React.Fragment key={label}><button type="button" onClick={() => number < step && setStep(number as 1 | 2 | 3 | 4)} className="flex min-w-[82px] flex-col items-center gap-2 text-center sm:min-w-[120px]"><span className={`grid h-9 w-9 place-items-center rounded-full text-sm font-black ${number <= step ? 'bg-[#0F4C5C] text-white' : 'border-2 border-[#0F4C5C] bg-white text-[#072A36]'}`}>{number < step ? <Check className="h-5 w-5"/> : number}</span><span className={`text-[10px] font-black sm:text-xs ${number === step ? 'text-[#072A36]' : 'text-slate-600'}`}>{number}. {label}</span></button>{index < 4 && <div className={`mt-[18px] h-[2px] min-w-3 flex-1 ${number < step ? 'bg-[#0F4C5C]' : 'bg-slate-300'}`}/>}</React.Fragment>;
          })}
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(300px,.75fr)]">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            {step === 1 && <>
              <h2 className="flex items-center gap-2 text-lg font-black text-[#072A36]"><CalendarDays className="h-5 w-5 text-[#F58220]"/>{t(lang, 'selectDate')}</h2>
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">{dates.map((date) => <button key={date.date} type="button" onClick={() => setSelectedDate(date.date)} className={`rounded-xl border px-2 py-3 text-center ${selectedDate === date.date ? 'border-[#0F4C5C] bg-[#0F4C5C] text-white' : 'border-slate-300 bg-white text-[#072A36]'}`}><span className="block text-sm font-black">{lang === 'EN' ? date.en : lang === 'TE' ? date.te : date.hi}</span><span className={`mt-1 block text-[10px] font-bold ${selectedDate === date.date ? 'text-white' : 'text-slate-600'}`}>{lang === 'EN' ? date.dayEn : lang === 'TE' ? date.dayTe : date.dayHi}</span></button>)}</div>
            </>}
            {step === 2 && <>
              <h2 className="flex items-center gap-2 text-lg font-black text-[#072A36]"><MapPin className="h-5 w-5 text-[#F58220]"/>{t(lang, 'chooseGhat')}</h2>
              <p className="mt-4 text-xs font-black text-[#072A36]">{t(lang, 'selectVillage')}</p>
              <div className="mt-2 flex items-center rounded-xl border border-slate-300 bg-white px-3">
                <Search className="h-4 w-4 text-slate-500"/>
                <input value={villageSearch} onChange={(e) => setVillageSearch(e.target.value)} className="w-full border-0 bg-white px-3 py-3 text-sm text-slate-900 outline-none placeholder-slate-400" placeholder={t(lang, 'searchVillage')} />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {villages.filter((item) => {
                  const search = villageSearch.trim().toLowerCase();
                  return !search || item.village.toLowerCase().includes(search) || item.villageTe.includes(search);
                }).map((item) => (
                  <button key={item.village} type="button" onClick={() => {
                    if (selectedVillage !== item.village) setSelectedGhat(null);
                    setSelectedVillage(item.village);
                    setGhatSearch('');
                  }} className={`rounded-xl border p-3 text-left ${selectedVillage === item.village ? 'border-[#0F4C5C] bg-[#0F4C5C] text-white shadow-md' : 'border-slate-300 bg-white text-[#072A36]'}`}>
                    <div className="flex items-center gap-2"><MapPin className={`h-4 w-4 ${selectedVillage === item.village ? 'text-amber-300' : 'text-[#F58220]'}`} /><span className="text-xs font-black">{lang === 'EN' ? item.village : lang === 'TE' ? item.villageTe : item.village === 'Rajamahendravaram' ? 'राजमहेंद्रवरम' : item.village === 'Kovvur' ? 'कोव्वूर' : item.village === 'Purushottapatnam' ? 'पुरुषोत्तपट्नम' : item.village === 'Seethanagaram' ? 'सीतानगरम' : item.village === 'Pattiseema' ? 'पत्तिसीमा' : item.village === 'Vangalapudi' ? 'वंगालपुडी' : item.village === 'Dowleswaram' ? 'धोलेश्वरम' : item.village}</span></div>
                    <span className={`mt-2 block text-[10px] font-bold ${selectedVillage === item.village ? 'text-white' : 'text-slate-600'}`}>{item.count} {item.count === 1 ? t(lang, 'ghatCountOne') : t(lang, 'ghatCount')}</span>
                  </button>
                ))}
              </div>

              <div className="mt-5 border-t border-slate-200 pt-4">
                <p className="text-xs font-black text-[#072A36]">{selectedVillage ? t(lang, 'selectGhatInVillage').replace('{village}', lang === 'EN' ? selectedVillage : lang === 'TE' ? (villages.find((item) => item.village === selectedVillage)?.villageTe || selectedVillage) : (selectedVillage === 'Rajamahendravaram' ? 'राजमहेंद्रवरम' : selectedVillage === 'Kovvur' ? 'कोव्वूर' : selectedVillage)) : t(lang, 'selectGhatPrompt')}</p>
                {!selectedVillage ? (
                  <div className="mt-3 rounded-xl border border-dashed border-[#0F4C5C]/40 bg-[#F2F7F9] px-4 py-8 text-center text-sm font-bold text-slate-700">{t(lang, 'chooseVillagePrompt')}</div>
                ) : (
                  <>
                    <div className="mt-3 flex items-center rounded-xl border border-slate-300 bg-white px-3">
                      <Search className="h-4 w-4 text-slate-500"/>
                      <input value={ghatSearch} onChange={(e) => setGhatSearch(e.target.value)} className="w-full border-0 bg-white px-3 py-3 text-sm text-slate-900 outline-none placeholder-slate-400" placeholder={lang === 'EN' ? 'Search ghat name...' : lang === 'TE' ? 'ఘాట్ పేరు వెతకండి...' : 'घाट का नाम खोजें...'} />
                    </div>
                    <div className="mt-3 max-h-[440px] space-y-3 overflow-y-auto pr-1">
                      {filteredGhats.map((ghat) => {
                        const percent = Math.round(ghat.availableVacancy / ghat.totalCapacity * 100);
                        const bookedSpots = Math.max(0, ghat.totalCapacity - ghat.availableVacancy);
                        const availableSpots = Math.max(0, ghat.totalCapacity - bookedSpots);
                        const paused = availableSpots === 0;
                        return <button key={ghat.id} type="button" disabled={paused} onClick={() => setSelectedGhat(ghat)} className={`relative w-full rounded-xl border p-4 text-left ${paused ? 'cursor-not-allowed border-slate-300 bg-slate-100 opacity-70' : selectedGhat?.id === ghat.id ? 'border-[#0F4C5C] bg-[#F0F7F9] ring-2 ring-[#0F4C5C]' : 'border-slate-300 bg-white'}`}>
                          <div className="flex items-start justify-between gap-3"><div><p className="font-black text-[#072A36]">{ghat.id}: {lang === 'EN' ? ghat.name : lang === 'TE' ? ghat.teluguName : ghat.hindiName || ghat.name}</p>{lang !== 'EN' && <p className="mt-1 text-xs font-bold text-slate-600">{lang === 'TE' ? ghat.teluguName : ghat.name}</p>}</div><div className="flex flex-wrap justify-end gap-1.5">{ghat.isRecommended && <span className="rounded-full bg-[#F58220] px-2 py-1 text-[9px] font-black text-white">{t(lang, 'smartRecommended')}</span>}</div></div>
                          <p className="mt-2 text-[10px] text-slate-600">{ghat.location}</p>
                          <div className="mt-3 min-h-4 text-right text-[10px] font-bold text-slate-700">
                            {paused
                              ? (lang === 'EN' ? 'Full (0 spots available)' : lang === 'TE' ? 'నిండిపోయింది (0 స్లాట్లు అందుబాటులో ఉన్నాయి)' : 'भर गया (0 स्लॉट उपलब्ध हैं)')
                              : lang === 'EN'
                                ? `${availableSpots} of ${ghat.totalCapacity} spots available`
                                : lang === 'TE'
                                  ? `${availableSpots} / ${ghat.totalCapacity} స్లాట్లు అందుబాటులో ఉన్నాయి`
                                  : `${availableSpots} / ${ghat.totalCapacity} स्लॉट उपलब्ध हैं`}
                          </div>
                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"><div className={`h-full ${paused ? 'bg-slate-400' : percent > 40 ? 'bg-emerald-600' : 'bg-[#F58220]'}`} style={{ width: `${percent}%` }}/></div>
                        </button>;
                      })}
                      {filteredGhats.length === 0 && <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm font-bold text-slate-600">{t(lang, 'noGhatsFound')}</p>}
                    </div>
                  </>
                )}
              </div>
            </>}
            {step === 3 && <><h2 className="flex items-center gap-2 text-lg font-black text-[#072A36]"><Clock3 className="h-5 w-5 text-[#F58220]"/>{t(lang, 'selectSlot')}</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {([
                  ['ALL', t(lang, 'allSlots')],
                  ['Morning', t(lang, 'morning')],
                  ['Afternoon', t(lang, 'afternoon')],
                  ['Evening', t(lang, 'evening')],
                ] as const).map(([filter, label]) => (
                  <button key={filter} type="button" onClick={() => setSlotFilter(filter)} className={`rounded-full px-4 py-2 text-xs font-black ${slotFilter === filter ? 'bg-[#0F4C5C] text-white' : 'border-2 border-[#0F4C5C] bg-white text-[#072A36]'}`}>{label}</button>
                ))}
              </div>
              <div className="mt-4 max-h-[420px] overflow-y-auto pr-1"><div className="grid gap-3 sm:grid-cols-2">{filteredSlots.map((slot) => {
                const full = slot.remainingCapacity === 0;
                return <button key={slot.id} type="button" disabled={full} onClick={() => setSelectedSlot(slot)} className={`rounded-xl border p-4 text-left ${full ? 'cursor-not-allowed border-slate-300 bg-slate-100 opacity-70' : selectedSlot?.id === slot.id ? 'border-[#0F4C5C] bg-[#0F4C5C] text-white ring-2 ring-[#0F4C5C]' : 'border-slate-300 bg-white text-[#072A36]'}`}><div className="flex items-center justify-between"><p className="text-lg font-black">{slot.entryWindow}</p><span className={`text-[9px] font-black uppercase ${selectedSlot?.id === slot.id ? 'text-white' : 'text-[#0F4C5C]'}`}>{slot.sessionLabel ? t(lang, slot.sessionLabel.toLowerCase() as 'morning' | 'afternoon' | 'evening') : ''}</span></div><p className={`mt-1 text-xs ${selectedSlot?.id === slot.id ? 'text-white' : 'text-slate-600'}`}>{t(lang, 'reportBy')} {slot.reportingTime}</p><p className="mt-3 text-xs font-bold">{full ? t(lang, 'slotFull') : `${slot.remainingCapacity} ${t(lang, 'placesAvailable')}`}</p></button>;
              })}</div></div></>}
            {step === 4 && (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-lg font-black text-[#072A36]"><Users className="h-5 w-5 text-[#F58220]"/>{t(lang, 'familyDetails')}</h2>
                  <span className="text-xs font-bold text-slate-600">{members.length} / 6</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#F0F7F9] p-1">
                  <button type="button" onClick={() => setBookingMode('INDIVIDUAL')} className={`rounded-lg px-3 py-3 text-xs font-black ${bookingMode === 'INDIVIDUAL' ? 'bg-[#0F4C5C] text-white' : 'border border-[#0F4C5C] bg-white text-[#072A36]'}`}>{t(lang, 'individualBooking')}</button>
                  <button type="button" onClick={() => setBookingMode('RATION')} className={`rounded-lg px-3 py-3 text-xs font-black ${bookingMode === 'RATION' ? 'bg-[#0F4C5C] text-white' : 'border border-[#0F4C5C] bg-white text-[#072A36]'}`}>{t(lang, 'rationFamilyBooking')}</button>
                </div>
                {bookingMode === 'RATION' && (
                  <div className="mt-3 rounded-2xl border-2 border-[#0F4C5C]/30 bg-[#F2F7F9] p-4">
                    <label className="block text-xs font-black text-[#072A36]">{t(lang, 'rationCardLabel')}
                      <input value={rationCardNumber} onChange={(e) => setRationCardNumber(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400" placeholder={t(lang, 'rationCardPlaceholder')} />
                    </label>
                    {rationError && <p className="mt-2 text-xs font-bold text-red-700">{rationError}</p>}
                    <button type="button" onClick={fetchRationFamily} className="mt-3 rounded-full bg-[#0F4C5C] px-5 py-2.5 text-xs font-black text-white">{t(lang, 'fetchRationFamily')}</button>
                  </div>
                )}
                <div className="mt-4 space-y-3">
                  {members.map((member, index) => (
                    <div key={member.id} className="rounded-xl border border-slate-300 bg-[#F0F7F9] p-3">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-sm font-black text-[#072A36]">{t(lang, 'person')} {index + 1}{index === 0 ? ` ${t(lang, 'primary')}` : ''}</p>
                        {members.length > 1 && <button type="button" onClick={() => removeMember(index)} aria-label="Remove member" className="border border-red-600 bg-white p-1.5 text-red-600"><Trash2 className="h-4 w-4"/></button>}
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <label className="block text-xs font-black text-[#072A36]">{t(lang, 'fullName')}<input value={member.name} onChange={(e) => updateMember(index, { name: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400" placeholder={t(lang, 'fullNamePlaceholder')}/></label>
                        <label className="block text-xs font-black text-[#072A36]">{lang === 'EN' ? 'Age' : lang === 'TE' ? 'వయస్సు' : 'आयु'}<input type="number" min="1" max="120" value={member.age} onChange={(e) => updateMember(index, { age: e.target.value === '' ? '' : Number(e.target.value) })} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400" placeholder={t(lang, 'agePlaceholder')}/></label>
                        <label className="block text-xs font-black text-[#072A36]">{t(lang, 'gender')}<select value={member.gender} onChange={(e) => updateMember(index, { gender: e.target.value as FamilyMember['gender'] })} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"><option value="">{t(lang, 'gender')}</option><option value="Male">{t(lang, 'male')}</option><option value="Female">{t(lang, 'female')}</option><option value="Other">{t(lang, 'other')}</option></select></label>
                        <label className="block text-xs font-black text-[#072A36]">{t(lang, 'idProofType')}<select value={member.idProofType} onChange={(e) => updateMember(index, { idProofType: e.target.value as FamilyMember['idProofType'], idProofNumber: '' })} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"><option value="Aadhaar">{t(lang, 'aadhaarCard')}</option><option value="Voter ID">{t(lang, 'voterId')}</option><option value="PAN">{t(lang, 'panCard')}</option><option value="Passport">{t(lang, 'passport')}</option>{bookingMode === 'RATION' && <option value="Ration Card">{t(lang, 'rationCard')}</option>}</select></label>
                        <label className="block text-xs font-black text-[#072A36] sm:col-span-2 lg:col-span-1">{t(lang, 'idProofNumber')}<input value={member.idProofNumber} onChange={(e) => updateMember(index, { idProofType: member.idProofType, idProofNumber: e.target.value })} className={`mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 ${aadhaarErrors[member.id] ? 'border-red-600' : 'border-slate-300'}`} placeholder={member.idProofType === 'Aadhaar' ? t(lang, 'aadhaarPlaceholder') : member.idProofType === 'Voter ID' ? t(lang, 'voterIdPlaceholder') : member.idProofType === 'PAN' ? t(lang, 'panPlaceholder') : t(lang, 'passportPlaceholder')}/>{aadhaarErrors[member.id] ? <span className="mt-1 block text-[10px] font-bold text-red-700">{aadhaarErrors[member.id]}</span> : !member.idProofNumber.trim() ? <span className="mt-1 block text-[10px] font-bold text-red-700">{t(lang, 'idProofRequired')}</span> : null}</label>
                      </div>
                      {member.needsAssistance && <p className="mt-3 flex items-center gap-2 rounded-lg border border-[#F58220]/30 bg-white px-3 py-2 text-xs font-black text-[#072A36]"><Accessibility className="h-4 w-4 text-[#F58220]"/>{t(lang, 'seniorPriority')}</p>}
                    </div>
                  ))}
                </div>
                {members.length < 6 && <button type="button" onClick={addMember} className="mt-3 flex items-center gap-2 rounded-full border-2 border-[#0F4C5C] bg-white px-4 py-2 text-xs font-black text-[#072A36]"><Plus className="h-4 w-4"/>{t(lang, 'addPerson')}</button>}
              </>
            )}
            {step === 5 && selectedGhat && selectedSlot && (
              <>
                <h2 className="flex items-center gap-2 text-lg font-black text-[#072A36]"><Check className="h-5 w-5 text-[#F58220]"/>{t(lang, 'confirmation')}</h2>
                {bookingMode === 'RATION' && <div className="mt-4 rounded-xl border border-[#0F4C5C]/30 bg-[#EBF5F7] px-4 py-3 text-sm font-black text-[#072A36]">{t(lang, 'familyRationCardPass')}: {rationCardNumber}</div>}
                <div className="mt-4 grid gap-3 rounded-xl bg-[#F0F7F9] p-4 sm:grid-cols-2"><div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'ghat')}</p><p className="font-black text-[#072A36]">{lang === 'EN' ? selectedGhat.name : lang === 'TE' ? selectedGhat.teluguName : selectedGhat.hindiName || selectedGhat.name}</p></div><div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'date')}</p><p className="font-black text-[#072A36]">{selectedDate}</p></div><div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'reporting')}</p><p className="font-black text-[#072A36]">{selectedSlot.reportingTime}</p></div><div><p className="text-[10px] font-bold text-slate-600">{t(lang, 'entryWindow')}</p><p className="font-black text-[#072A36]">{selectedSlot.entryWindow}</p></div></div>
                <div className="mt-4 space-y-2">{members.map((m, i) => <div key={m.id} className="grid gap-1 rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm sm:grid-cols-[1fr_auto]"><span className="font-bold text-[#072A36]">{i + 1}. {m.name}</span><span className="text-slate-700">{m.age} · {m.gender}{m.needsAssistance ? ` · ${t(lang, 'seniorPriority')}` : ''}</span><span className="font-mono text-xs font-bold text-[#0F4C5C] sm:col-span-2">{formatIdProof(m)}</span></div>)}</div>
                <p className="mt-4 rounded-xl border border-[#F58220]/40 bg-white px-4 py-3 text-xs font-bold text-[#072A36]">{t(lang, 'qrNotice')}</p>
              </>
            )}

            <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4"><button type="button" disabled={step === 1} onClick={() => setStep((step - 1) as 1 | 2 | 3 | 4)} className="flex items-center gap-1 rounded-full border-2 border-[#0F4C5C] bg-white px-4 py-2 text-sm font-black text-[#072A36] disabled:opacity-40"><ChevronLeft className="h-4 w-4"/>{t(lang, 'back')}</button>{step < 5 ? <button type="button" onClick={goNext} disabled={accountHasBooking || (step === 1 && !selectedDate) || (step === 2 && !selectedGhat) || (step === 3 && !selectedSlot) || (step === 4 && !detailsValid)} className="rounded-full bg-[#0F4C5C] px-7 py-3 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-40">{t(lang, 'next')}</button> : <button type="button" onClick={confirm} disabled={accountHasBooking} className="rounded-full bg-[#F58220] px-6 py-3 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-40">{t(lang, 'confirmGenerate')}</button>}</div>
          </section>

          <aside className="relative hidden min-h-[470px] overflow-hidden rounded-2xl border border-slate-300 lg:block">
            <img src="https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcR1enQokq-zD6RpXrum794BJLcWHIq6Q5dTW_KVFefjc4C9yRy6" alt="Godavari river ghat at sunrise" className="w-full h-full object-cover"/>
            <div className="absolute inset-0 bg-gradient-to-t from-[#072A36]/85 via-transparent to-transparent"/>
            <div className="absolute bottom-8 left-1/2 w-[80%] -translate-x-1/2 rounded-2xl border border-white/70 bg-white/95 p-4 text-center shadow-lg"><Waves className="mx-auto h-7 w-7 text-[#F58220]"/><p className="mt-2 font-black text-[#072A36]">{t(lang, 'sereneDarshan')}</p><p className="mt-1 text-xs text-slate-700">{t(lang, 'safeRoutes')}</p></div>
          </aside>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-[#072A36] shadow-sm"><span>{t(lang, 'govtName')}</span><span>{t(lang, 'totalGhats')}: <b>440</b></span><span>{t(lang, 'safeCapacity')}: <b>{t(lang, 'govGuidelines')}</b></span></div>
      </div>
    </main>
  );
};
