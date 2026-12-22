import { createContext, useContext, useState, type ReactNode } from 'react';
import type { BookingState, BookingTicket, ConfirmedTicket, FamilyMember, GhatInfo, TimeSlot, UserProfile } from '../types';

export type Language = 'EN' | 'TE' | 'HI';

const normalizeMobile = (mobile: string) => mobile.replace(/\D/g, '').slice(-10);
const normalizeAadhaar = (aadhaarNumber: string) => aadhaarNumber.replace(/\D/g, '');
const normalizeIdNumber = (idType: string, idNumber: string) => {
  const normalized = idNumber.replace(/\s|-/g, '').toUpperCase();
  return idType.toLowerCase() === 'aadhaar' ? normalized.replace(/\D/g, '') : normalized;
};

export function hasPersonAlreadyBooked(params: { userMobile?: string; idType?: string; idNumber?: string }): { blocked: boolean; reason: 'account' | 'id' | null } {
  const mobile = normalizeMobile(params.userMobile || '');
  const idType = (params.idType || '').trim().toLowerCase();
  const idNumber = normalizeIdNumber(params.idType || '', params.idNumber || '');

  try {
    const saved = localStorage.getItem('ghatslot_bookings');
    if (!saved) return { blocked: false, reason: null };
    const savedBookings = JSON.parse(saved) as ConfirmedTicket[];
    if (!Array.isArray(savedBookings)) return { blocked: false, reason: null };

    const activeBookings = savedBookings.filter((ticket) => ticket.status !== 'CANCELLED');
    if (mobile && activeBookings.some((ticket) => normalizeMobile(ticket.userMobile || '') === mobile)) {
      return { blocked: true, reason: 'account' };
    }

    if (idType && idNumber) {
      const idAlreadyBooked = activeBookings.some((ticket) =>
        ticket.members?.some((member) => {
          const memberIdType = ((member as FamilyMember & { idType?: string }).idType || member.idProofType || '').trim().toLowerCase();
          return memberIdType === idType
            && normalizeIdNumber(memberIdType, member.idProofNumber) === idNumber;
        })
      );
      if (idAlreadyBooked) return { blocked: true, reason: 'id' };
    }
  } catch {
    return { blocked: false, reason: null };
  }

  return { blocked: false, reason: null };
}

export function isAadhaarAlreadyBooked(aadhaarNumber: string): boolean {
  const normalized = normalizeAadhaar(aadhaarNumber);
  if (normalized.length !== 12) return false;

  try {
    const saved = localStorage.getItem('ghatslot_bookings');
    if (!saved) return false;
    const savedBookings = JSON.parse(saved) as ConfirmedTicket[];
    if (!Array.isArray(savedBookings)) return false;

    return savedBookings.some((ticket) => {
      if (ticket.status === 'CANCELLED') return false;
      return ticket.members?.some((member) => {
        const idType = ((member as FamilyMember & { idType?: string }).idType || member.idProofType || '').toLowerCase();
        return idType === 'aadhaar' && normalizeAadhaar(member.idProofNumber) === normalized;
      });
    });
  } catch {
    return false;
  }
}

interface BookingContextValue extends BookingState {
  language: Language;
  rationCardNumber: string;
  setLanguage: (language: Language) => void;
  lang: Language;
  setLang: (language: Language) => void;
  user: UserProfile | null;
  currentUser: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  updateUser: (user: UserProfile) => void;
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
  userBookings: ConfirmedTicket[];
  setBookings: (bookings: ConfirmedTicket[]) => void;
  addBooking: (ticket: ConfirmedTicket) => boolean;
  isAadhaarAlreadyBooked: (aadhaarNumber: string) => boolean;
  hasPersonAlreadyBooked: (params: { userMobile?: string; idType?: string; idNumber?: string }) => { blocked: boolean; reason: 'account' | 'id' | null };
  cancelBooking: (bookingId: string) => void;
  setRationCardNumber: (rationCardNumber: string) => void;
  registeredUsers: UserProfile[];
  registerAccount: (profile: UserProfile) => boolean;
  findRegisteredAccount: (mobile: string) => UserProfile | undefined;
}

const BookingContext = createContext<BookingContextValue | undefined>(undefined);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>(() => {
    const demoAccount: UserProfile = {
      name: 'Pilgrim Devotee',
      mobile: '9876543210',
      mobileNumber: '9876543210',
      pin: '2027',
      age: 32,
      gender: 'Male',
      idProofType: 'Aadhaar',
      idProofNumber: '',
    };
    try {
      const saved = localStorage.getItem('ghatslot_users') || localStorage.getItem('ghatslot_registered_users');
      if (saved) {
        const parsed = JSON.parse(saved) as UserProfile[] | Record<string, UserProfile>;
        const parsedUsers = Array.isArray(parsed) ? parsed : Object.values(parsed);
        if (parsedUsers.length > 0) {
          const normalized = parsedUsers.map((profile) => {
            const mobile = normalizeMobile(profile.mobileNumber || profile.mobile);
            return { ...profile, mobile, mobileNumber: mobile };
          });
          if (!normalized.some((profile) => normalizeMobile(profile.mobile) === demoAccount.mobile)) {
            normalized.unshift(demoAccount);
          }
          localStorage.setItem('ghatslot_users', JSON.stringify(normalized));
          localStorage.setItem('ghatslot_registered_users', JSON.stringify(normalized));
          return normalized;
        }
      }
    } catch {
      // Fall through to the demo account.
    }
    localStorage.setItem('ghatslot_users', JSON.stringify([demoAccount]));
    localStorage.setItem('ghatslot_registered_users', JSON.stringify([demoAccount]));
    return [demoAccount];
  });

  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('ghatslot_lang') || localStorage.getItem('ghatslot-language');
    return saved === 'TE' || saved === 'HI' ? saved : 'EN';
  });

  const [user, setUserState] = useState<UserProfile | null>(() => {
    let mobile = normalizeMobile(localStorage.getItem('ghatslot_current_user_mobile') || '');
    if (!mobile) {
      try {
        const legacyUser = JSON.parse(localStorage.getItem('ghatslot_user') || 'null') as Partial<UserProfile> | null;
        mobile = normalizeMobile(legacyUser?.mobileNumber || legacyUser?.mobile || '');
      } catch {
        mobile = '';
      }
    }
    return registeredUsers.find((profile) => normalizeMobile(profile.mobile) === mobile) || null;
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
  const [rationCardNumber, setRationCardNumberState] = useState('');

  const [bookings, setBookingsState] = useState<ConfirmedTicket[]>(() => {
    try {
      const saved = localStorage.getItem('ghatslot_bookings');
      if (saved) {
        const parsed = JSON.parse(saved) as ConfirmedTicket[];
        if (Array.isArray(parsed)) {
          return parsed.map((ticket) => ({
            ...ticket,
            userMobile: normalizeMobile(ticket.userMobile || '9876543210'),
          }));
        }
      }
    } catch {
      // Start with no bookings if stored data is invalid.
    }
    return [];
  });

  const activeMobile = normalizeMobile(user?.mobileNumber || user?.mobile || '');
  const userBookings = bookings.filter((ticket) => normalizeMobile(ticket.userMobile || '') === activeMobile);

  const persistUsers = (nextUsers: UserProfile[]) => {
    setRegisteredUsers(nextUsers);
    localStorage.setItem('ghatslot_users', JSON.stringify(nextUsers));
    localStorage.setItem('ghatslot_registered_users', JSON.stringify(nextUsers));
  };

  const resetBookingDraft = () => {
    setSelectedDate('');
    setSelectedGhat(null);
    setSelectedSlot(null);
    setConfirmedTicket(null);
    setRationCardNumberState('');
    localStorage.removeItem('ghatslot_ration_card');
  };

  const setUser = (nextUser: UserProfile | null) => {
    if (!nextUser) {
      setUserState(null);
      setMembers([]);
      resetBookingDraft();
      localStorage.removeItem('ghatslot_current_user_mobile');
      localStorage.removeItem('ghatslot_user');
      return;
    }

    const mobile = normalizeMobile(nextUser.mobileNumber || nextUser.mobile);
    const normalized = { ...nextUser, mobile, mobileNumber: mobile };
    const previousMobile = normalizeMobile(user?.mobileNumber || user?.mobile || '');
    setUserState(normalized);
    localStorage.setItem('ghatslot_current_user_mobile', mobile);
    localStorage.setItem('ghatslot_user', JSON.stringify(normalized));

    const nextUsers = registeredUsers.some((profile) => normalizeMobile(profile.mobile) === mobile)
      ? registeredUsers.map((profile) => normalizeMobile(profile.mobile) === mobile ? normalized : profile)
      : [...registeredUsers, normalized];
    persistUsers(nextUsers);

    if (previousMobile !== mobile) resetBookingDraft();
    setMembers([{
      id: 'M-01',
      name: normalized.name,
      age: normalized.age,
      gender: normalized.gender,
      needsAssistance: normalized.age >= 60,
      idProofType: normalized.idProofType,
      idProofNumber: normalized.idProofNumber,
    }]);
  };

  const updateUser = (nextUser: UserProfile) => setUser(nextUser);

  const setBookings = (nextBookings: ConfirmedTicket[]) => {
    setBookingsState(nextBookings);
    localStorage.setItem('ghatslot_bookings', JSON.stringify(nextBookings));
  };

  const addBooking = (ticket: ConfirmedTicket) => {
    const ownedMobile = activeMobile || normalizeMobile(ticket.userMobile || '');
    if (ownedMobile && hasPersonAlreadyBooked({ userMobile: ownedMobile }).blocked) return false;

    for (const member of ticket.members) {
      const idType = member.idProofType || '';
      const idNumber = member.idProofNumber || '';
      if (!idType || !idNumber) continue;
      if (hasPersonAlreadyBooked({ userMobile: ownedMobile, idType, idNumber }).blocked) return false;
    }

    const ticketAadhaars = ticket.members
      .filter((member) => member.idProofType?.toLowerCase() === 'aadhaar')
      .map((member) => normalizeAadhaar(member.idProofNumber))
      .filter((number) => number.length === 12);
    const uniqueAadhaars = new Set(ticketAadhaars);
    if (ticketAadhaars.length !== uniqueAadhaars.size) return false;
    if (ticketAadhaars.some((number) => isAadhaarAlreadyBooked(number))) return false;

    const ownedTicket = {
      ...ticket,
      userMobile: activeMobile || normalizeMobile(ticket.userMobile || '9876543210'),
    };
    setBookings([ownedTicket, ...bookings.filter((item) => item.bookingId !== ownedTicket.bookingId)]);
    return true;
  };

  const cancelBooking = (bookingId: string) => {
    setBookings(bookings.map((ticket) =>
      ticket.bookingId === bookingId && normalizeMobile(ticket.userMobile || '') === activeMobile
        ? { ...ticket, status: 'CANCELLED' as const }
        : ticket
    ));
  };

  const setRationCardNumber = (nextRationCardNumber: string) => {
    setRationCardNumberState(nextRationCardNumber);
    if (nextRationCardNumber) localStorage.setItem('ghatslot_ration_card', nextRationCardNumber);
    else localStorage.removeItem('ghatslot_ration_card');
  };

  const findRegisteredAccount = (mobile: string) =>
    registeredUsers.find((account) => normalizeMobile(account.mobile) === normalizeMobile(mobile));

  const registerAccount = (profile: UserProfile) => {
    const mobile = normalizeMobile(profile.mobileNumber || profile.mobile);
    if (findRegisteredAccount(mobile)) return false;
    persistUsers([...registeredUsers, { ...profile, mobile, mobileNumber: mobile }]);
    return true;
  };

  const setLang = (nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    localStorage.setItem('ghatslot_lang', nextLanguage);
    localStorage.setItem('ghatslot-language', nextLanguage);
  };

  return (
    <BookingContext.Provider
      value={{
        language, setLanguage: setLang, user, currentUser: user, setUser, updateUser,
        selectedDate, setSelectedDate, selectedGhat, setSelectedGhat, selectedSlot, setSelectedSlot,
        members, setMembers, confirmedTicket, setConfirmedTicket,
        bookings: userBookings, userBookings, setBookings, addBooking,
        isAadhaarAlreadyBooked, hasPersonAlreadyBooked, cancelBooking,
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
