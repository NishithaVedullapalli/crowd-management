import { createContext, useContext, useState, type ReactNode } from 'react';
import type { BookingState, BookingTicket, ConfirmedTicket, FamilyMember, GhatInfo, TimeSlot, UserProfile } from '../types';

export type Language = 'EN' | 'TE';

interface BookingContextValue extends BookingState {
  language: Language;
  rationCardNumber: string;
  setLanguage: (language: Language) => void;
  lang: Language;
  setLang: (language: Language) => void;
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  selectedGhat: GhatInfo | null;
  setSelectedGhat: (ghat: GhatInfo | null) => void;
  selectedSlot: TimeSlot | null;
  setSelectedSlot: (slot: TimeSlot | null) => void;
  members: FamilyMember[];
  setMembers: (members: FamilyMember[]) => void;
  confirmedTicket: BookingTicket | null;
  setConfirmedTicket: (ticket: BookingTicket | null) => void;
  bookings: ConfirmedTicket[];
  setBookings: (bookings: ConfirmedTicket[]) => void;
  addBooking: (ticket: ConfirmedTicket) => void;
  cancelBooking: (bookingId: string) => void;
  setRationCardNumber: (rationCardNumber: string) => void;
  registeredUsers: UserProfile[];
  registerAccount: (profile: UserProfile) => boolean;
  findRegisteredAccount: (mobile: string) => UserProfile | undefined;
}

const BookingContext = createContext<BookingContextValue | undefined>(undefined);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>(() => {
    try {
      const saved = localStorage.getItem('ghatslot_registered_users');
      if (saved) return JSON.parse(saved) as UserProfile[];
    } catch {
      // Fall through to the demo account.
    }
    const demoAccount: UserProfile = {
      name: 'Pilgrim Devotee',
      mobile: '9876543210',
      pin: '2027',
      age: 32,
      gender: 'Male',
      idProofType: 'Aadhaar',
      idProofNumber: '',
    };
    localStorage.setItem('ghatslot_registered_users', JSON.stringify([demoAccount]));
    return [demoAccount];
  });
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('ghatslot-language');
    return saved === 'TE' ? 'TE' : 'EN';
  });
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('ghatslot_user');
      if (!saved) return null;
      const profile = JSON.parse(saved) as Partial<UserProfile>;
      return {
        name: profile.name || '',
        mobile: profile.mobile || '',
        pin: typeof profile.pin === 'string' ? profile.pin : '',
        age: typeof profile.age === 'number' ? profile.age : 32,
        gender: profile.gender || 'Male',
        idProofType: profile.idProofType || 'Aadhaar',
        idProofNumber: profile.idProofNumber || '',
      };
    } catch {
      return null;
    }
  });
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedGhat, setSelectedGhat] = useState<GhatInfo | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [members, setMembers] = useState<FamilyMember[]>([
    {
      id: '1',
      name: user?.name || '',
      age: user?.age || '',
      gender: user?.gender || '',
      needsAssistance: Boolean(user && user.age >= 60),
      idProofType: user?.idProofType || 'Aadhaar',
      idProofNumber: user?.idProofNumber || '',
    },
  ]);
  const [confirmedTicket, setConfirmedTicket] = useState<BookingTicket | null>(null);
  const [rationCardNumber, setRationCardNumberState] = useState<string>(() => localStorage.getItem('ghatslot_ration_card') || '');
  const [bookings, setBookingsState] = useState<ConfirmedTicket[]>(() => {
    try {
      const saved = localStorage.getItem('ghatslot_bookings');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const setUserWithStorage = (nextUser: UserProfile | null) => {
    setUser(nextUser);
    if (nextUser) localStorage.setItem('ghatslot_user', JSON.stringify(nextUser));
    else localStorage.removeItem('ghatslot_user');
    if (nextUser) {
      setMembers((current) => {
        const primary = current[0] || { id: '1', name: '', age: '', gender: '', needsAssistance: false, idProofType: 'Aadhaar' as const, idProofNumber: '' };
        return [{ ...primary, name: nextUser.name, age: nextUser.age, gender: nextUser.gender, needsAssistance: nextUser.age >= 60, idProofType: nextUser.idProofType, idProofNumber: nextUser.idProofNumber }, ...current.slice(1)];
      });
    }
  };

  const setBookings = (nextBookings: ConfirmedTicket[]) => {
    setBookingsState(nextBookings);
    localStorage.setItem('ghatslot_bookings', JSON.stringify(nextBookings));
  };

  const addBooking = (ticket: ConfirmedTicket) => {
    setBookings([ticket, ...bookings.filter((item) => item.bookingId !== ticket.bookingId)]);
  };

  const cancelBooking = (bookingId: string) => {
    setBookings(bookings.map((ticket) => ticket.bookingId === bookingId ? { ...ticket, status: 'CANCELLED' } : ticket));
  };

  const setRationCardNumber = (nextRationCardNumber: string) => {
    setRationCardNumberState(nextRationCardNumber);
    if (nextRationCardNumber) localStorage.setItem('ghatslot_ration_card', nextRationCardNumber);
    else localStorage.removeItem('ghatslot_ration_card');
  };

  const findRegisteredAccount = (mobile: string) => registeredUsers.find((account) => account.mobile === mobile);

  const registerAccount = (profile: UserProfile) => {
    if (registeredUsers.some((account) => account.mobile === profile.mobile)) return false;
    const nextAccounts = [...registeredUsers, profile];
    setRegisteredUsers(nextAccounts);
    localStorage.setItem('ghatslot_registered_users', JSON.stringify(nextAccounts));
    return true;
  };

  const setLang = (nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    localStorage.setItem('ghatslot-language', nextLanguage);
  };

  return (
    <BookingContext.Provider
      value={{
        language, setLanguage: setLang, user, setUser: setUserWithStorage, selectedDate, setSelectedDate,
        selectedGhat, setSelectedGhat, selectedSlot, setSelectedSlot,
        members, setMembers, confirmedTicket, setConfirmedTicket,
        bookings, setBookings, addBooking, cancelBooking,
        rationCardNumber, setRationCardNumber,
        registeredUsers, registerAccount, findRegisteredAccount,
        lang: language, setLang,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) throw new Error('useBooking must be used within BookingProvider');
  return context;
}
