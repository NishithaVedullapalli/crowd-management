import type { Language } from '../context/BookingContext';

export type NotificationStage = 'confirmed' | 't_minus_30' | 't_minus_15';

export interface BilingualNotificationItem {
  id: string;
  stage: NotificationStage;
  title: Record<Language, string>;
  message: Record<Language, string>;
  triggerOffsetMinutes: number; // 0 = immediate on booking, 30 = 30m before slot, 15 = 15m before slot
}

export const NOTIFICATION_TEMPLATES: Record<NotificationStage, Omit<BilingualNotificationItem, 'id'>> = {
  confirmed: {
    stage: 'confirmed',
    triggerOffsetMinutes: 0,
    title: {
      EN: 'Booking Confirmed',
      TE: 'బుకింగ్ నిర్ధారించబడింది',
      HI: 'बुकिंग की पुष्टि हो गई',
    },
    message: {
      EN: 'Your slot is booked! Your QR code will open 30 minutes before your slot time.',
      TE: 'మీ స్లాట్ బుక్ అయ్యింది! మీ స్లాట్ సమయానికి 30 నిమిషాల ముందు మీ QR కోడ్ ఓపెన్ అవుతుంది.',
      HI: 'आपका स्लॉट बुक हो गया है! स्लॉट समय से 30 मिनट पहले आपका QR कोड खुल जाएगा।',
    },
  },
  t_minus_30: {
    stage: 't_minus_30',
    triggerOffsetMinutes: 30,
    title: {
      EN: 'QR Code Ready (30m Left)',
      TE: 'QR కోడ్ సిద్ధం (30 నిమిషాలు)',
      HI: 'QR कोड तैयार (30 मिनट शेष)',
    },
    message: {
      EN: 'Your QR code is now generated! Please keep it ready for gate entry.',
      TE: 'మీ QR కోడ్ జనరేట్ అయ్యింది! గేట్ ఎంట్రీ కోసం దీన్ని సిద్ధంగా ఉంచండి.',
      HI: 'आपका QR कोड जनरेट हो गया है! गेट एंट्री के लिए इसे तैयार रखें।',
    },
  },
  t_minus_15: {
    stage: 't_minus_15',
    triggerOffsetMinutes: 15,
    title: {
      EN: 'Gate Reminder (15m Left)',
      TE: 'గేట్ రిమైండర్ (15 నిమిషాలు)',
      HI: 'गेट रिमाइंडर (15 मिनट शेष)',
    },
    message: {
      EN: 'Reminder: Only 15 minutes left for your slot. Please reach the gate with your QR code.',
      TE: 'రిమైండర్: మీ స్లాట్‌కి ఇంకా 15 నిమిషాలు మాత్రమే ఉన్నాయి. దయచేసి మీ QR కోడ్‌తో గేట్ వద్ద సిద్ధంగా ఉండండి.',
      HI: 'रिमाइंडर: आपके स्लॉट में केवल 15 मिनट बचे हैं। कृपया अपने QR कोड के साथ गेट पर पहुँचें।',
    },
  },
};

export function getDueStages(startTimeISO?: string, nowMs = Date.now(), simMinutesBeforeSlot?: number | null): NotificationStage[] {
  const due: NotificationStage[] = ['confirmed'];
  if (!startTimeISO && simMinutesBeforeSlot == null) return due;

  const minutesRemaining =
    simMinutesBeforeSlot != null
      ? simMinutesBeforeSlot
      : (new Date(startTimeISO as string).getTime() - nowMs) / (60 * 1000);

  if (!Number.isNaN(minutesRemaining)) {
    if (minutesRemaining <= 30) due.push('t_minus_30');
    if (minutesRemaining <= 15) due.push('t_minus_15');
  }
  return due;
}