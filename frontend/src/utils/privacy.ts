import type { FamilyMember } from '../types';

export function normalizeIdDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function maskIdProof(idProofType: string, idProofNumber: string): string {
  const trimmed = idProofNumber.trim();
  const digits = normalizeIdDigits(trimmed);
  if (idProofType.toLowerCase().includes('aadhaar') && digits.length >= 4) {
    return `Aadhaar: XXXX-XXXX-${digits.slice(-4)}`;
  }
  return `${idProofType}: ${trimmed}`;
}

export function maskIdForQr(idProofType: string, idProofNumber: string): string {
  const trimmed = idProofNumber.trim();
  const digits = normalizeIdDigits(trimmed);
  if (idProofType.toLowerCase().includes('aadhaar') && digits.length >= 4) {
    return `XXXX-XXXX-${digits.slice(-4)}`;
  }
  return trimmed;
}

export async function hashAadhaar(rawAadhaar: string): Promise<string> {
  const digits = normalizeIdDigits(rawAadhaar);
  if (digits.length !== 12) return '';
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`ghatslot:${digits}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `last4:${digits.slice(-4)}`;
}

export function minimizeMembersForStorage(members: FamilyMember[]): FamilyMember[] {
  return members.map((member) => {
    const isAadhaar = member.idProofType?.toLowerCase().includes('aadhaar');
    const digits = normalizeIdDigits(member.idProofNumber || '');
    return {
      ...member,
      idProofNumber: isAadhaar && digits.length >= 4 ? `XXXX-XXXX-${digits.slice(-4)}` : member.idProofNumber.trim(),
    };
  });
}