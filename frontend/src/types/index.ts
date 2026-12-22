export interface FamilyMember {
  id: string;
  name: string;
  age: number | '';
  gender: 'Male' | 'Female' | 'Other' | '';
  needsAssistance: boolean;
  idProofType: 'Aadhaar' | 'Voter ID' | 'PAN' | 'Passport' | 'Ration Card';
  idProofNumber: string;
}

export interface UserProfile {
  name: string;
  mobile: string;
  mobileNumber: string;
  pin: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  idProofType: 'Aadhaar' | 'Voter ID' | 'PAN' | 'Passport';
  idProofNumber: string;
}

export interface GhatInfo {
  id: string;
  name: string;
  teluguName: string;
  hindiName?: string;
  location: string;
  totalCapacity: number;
  availableVacancy: number;
  isRecommended: boolean;
  zone: 'Rajamahendravaram' | 'Kovvur' | 'Nearby';
  village: string;
  villageTe: string;
}

export interface TimeSlot {
  id: string;
  reportingTime: string;
  entryWindow: string;
  startTimeISO: string;
  remainingCapacity: number;
  sessionLabel?: 'Morning' | 'Afternoon' | 'Evening';
}

export interface BookingTicket {
  bookingId: string;
  userMobile?: string;
  qrToken: string;
  ghatName: string;
  ghatTeluguName?: string;
  date: string;
  reportingTime: string;
  entryWindow: string;
  queueNumber: string;
  holdingArea: string;
  members: FamilyMember[];
  rationCardNumber?: string;
  status: 'CONFIRMED' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
}

export type ConfirmedTicket = BookingTicket;

export interface BookingState {
  rationCardNumber?: string;
}
