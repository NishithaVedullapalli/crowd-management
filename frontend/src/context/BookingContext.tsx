import { createContext, useContext, useState, type ReactNode } from 'react';
import { cancelBookingApi, createBookingApi } from '../api/client';
import { hashAadhaar, minimizeMembersForStorage, normalizeIdDigits } from '../utils/privacy';
import type { BookingState, BookingTicket, ConfirmedTicket, FamilyMember, GhatInfo, TimeSlot, UserProfile } from '../types';

export type Language = 'EN' | 'TE' | 'HI';

const AADHAAR_HASHES_KEY = 'ghatslot_aadhaar_hashes_v1';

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

const normalizeMobile = (mobile: string) => mobile.replace(/\D/g, '').slice(-10);
const normalizeAadhaar = (aadhaarNumber: string) => normalizeIdDigits(aadhaarNumber);
const normalizeIdNumber = (idType: string, idNumber: string) => {
  const normalized = idNumber.replace(/\s|-/g, '').toUpperCase();
  return idType.toLowerCase().includes('aadhaar') ? normalizeIdDigits(normalized) : normalized;
};

const maskAadhaarForProfile = (profile: UserProfile): UserProfile => {
  if (profile.idProofType?.toLowerCase().includes('aadhaar')) {
    const digits = normalizeIdDigits(profile.idProofNumber || '');
    if (digits.length >= 4) {
      return { ...profile, idProofNumber: `XXXX-XXXX-${digits.slice(-4)}` };
    }
  }
  return profile;
};

const readStoredHashes = (): string[] => {
  try {
    const raw = localStorage.getItem(AADHAAR_HASHES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveStoredHashes = (hashes: string[]) => {
  try {
    const unique = Array.from(new Set(hashes.filter(Boolean)));
    localStorage.setItem(AADHAAR_HASHES_KEY, JSON.stringify(unique));
  } catch {
    // ignore storage errors
  }
};

const inferGhatId = (ticket: ConfirmedTicket): string | null => {
  const directId = (ticket as ConfirmedTicket & { ghatId?: string }).ghatId?.trim().toUpperCase();
  if (directId && /^G\d{1,2}$/.test(directId)) {
    return directId;
  }

  const name = (ticket.ghatName || '').trim().toLowerCase();
  for (const [key, id] of Object.entries(GHAT_NAME_TO_ID)) {
    if (name.includes(key)) return id;
  }

  return null;
};

const inferSlotCode = (ticket: ConfirmedTicket): string => {
  const direct = (ticket as ConfirmedTicket & { slotCode?: string }).slotCode?.trim();
  if (direct && (direct.includes('AM') || direct.includes('PM'))) {
    return direct;
  }

  const source = (ticket.entryWindow || ticket.reportingTime || '').trim();
  if (source.includes('AM') || source.includes('PM')) {
    return source.replace(/\s*[-–]\s*/, ' - ');
  }

  return '04:30 - 05:00 AM';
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
          if (memberIdType !== idType) return false;
          if (member.idProofNumber.includes('XXXX')) return false;
          return normalizeIdNumber(memberIdType, member.idProofNumber) === idNumber;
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
        if (!idType.includes('aadhaar')) return false;
        if (member.idProofNumber.includes('XXXX')) return false;
        return normalizeAadhaar(member.idProofNumber) === normalized;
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
            return maskAadhaarForProfile({ ...profile, mobile, mobileNumber: mobile });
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
            members: minimizeMembersForStorage(ticket.members || []),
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
    const maskedUsers = nextUsers.map(maskAadhaarForProfile);
    setRegisteredUsers(maskedUsers);
    localStorage.setItem('ghatslot_users', JSON.stringify(maskedUsers));
    localStorage.setItem('ghatslot_registered_users', JSON.stringify(maskedUsers));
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
    const normalized = maskAadhaarForProfile({ ...nextUser, mobile, mobileNumber: mobile });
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
      .filter((member) => member.idProofType?.toLowerCase().includes('aadhaar'))
      .map((member) => normalizeAadhaar(member.idProofNumber))
      .filter((number) => number.length === 12);
    const uniqueAadhaars = new Set(ticketAadhaars);
    if (ticketAadhaars.length !== uniqueAadhaars.size) return false;
    if (ticketAadhaars.some((number) => isAadhaarAlreadyBooked(number))) return false;

    const minimizedTicket: ConfirmedTicket = {
      ...ticket,
      userMobile: activeMobile || normalizeMobile(ticket.userMobile || '9876543210'),
      members: minimizeMembersForStorage(ticket.members || []),
    };

    if (ticketAadhaars.length > 0) {
      void Promise.all(ticketAadhaars.map((num) => hashAadhaar(num))).then((newHashes) => {
        saveStoredHashes([...readStoredHashes(), ...newHashes]);
      });
    }

    setBookings([minimizedTicket, ...bookings.filter((item) => item.bookingId !== minimizedTicket.bookingId)]);

    const ghatId = inferGhatId(minimizedTicket);
    if (ghatId && minimizedTicket.date) {
      void createBookingApi({
        ghat_id: ghatId,
        date: minimizedTicket.date,
        slot_code: inferSlotCode(minimizedTicket),
        people_count: Math.max(1, minimizedTicket.members?.length || 1),
        user_id: minimizedTicket.userMobile || null,
      })
        .then(({ booking }) => {
          if (!booking?.booking_id) return;
          setBookingsState((prev) => {
            const updated = prev.map((item) =>
              item.bookingId === minimizedTicket.bookingId
                ? { ...item, bookingId: booking.booking_id }
                : item
            );
            localStorage.setItem('ghatslot_bookings', JSON.stringify(updated));
            return updated;
          });
          setConfirmedTicket((prev) =>
            prev && prev.bookingId === minimizedTicket.bookingId
              ? { ...prev, bookingId: booking.booking_id }
              : prev
          );
        })
        .catch(() => {
          // Keep local pass intact if backend rejects or is offline.
        });
    }

    return true;
  };

  const cancelBooking = (bookingId: string) => {
    const target = bookings.find(
      (ticket) => ticket.bookingId === bookingId && normalizeMobile(ticket.userMobile || '') === activeMobile
    );
    setBookings(bookings.map((ticket) =>
      ticket.bookingId === bookingId && normalizeMobile(ticket.userMobile || '') === activeMobile
        ? { ...ticket, status: 'CANCELLED' as const }
        : ticket
    ));

    if (target?.bookingId?.startsWith('BKG-')) {
      void cancelBookingApi(target.bookingId, 'Cancelled by pilgrim').catch(() => {
        // Keep local cancellation if backend is unreachable.
      });
    }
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
    persistUsers([...registeredUsers, maskAadhaarForProfile({ ...profile, mobile, mobileNumber: mobile })]);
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