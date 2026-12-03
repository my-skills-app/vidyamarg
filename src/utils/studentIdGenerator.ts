/**
 * Vidya Marg CRM - Universal Single ID Architecture & Generator
 * 
 * Standard Format Specification:
 * Student Universal ID:
 * VM[UnitNo][Channel][Year][StudentNo] (Single continuous alphanumeric string, NO hyphens)
 * 
 * Examples:
 * - Partner 01: VM01P260001
 * - Partner 02: VM02P260001
 * - Own Center 01 (Head Office): VM01C260001
 * - Own Branch 02: VM02C260001
 * 
 * B2B Partner ID:
 * VM01P, VM02P, VM03P...
 * 
 * Own Center / Branch ID:
 * VM01C, VM02C, VM03C...
 */

export interface StudentIdOptions {
  channel?: 'P' | 'C'; // 'P' = Partner, 'C' = Own Center / Branch
  partnerNo?: string | number; // e.g. 'VM01P', '01', 1
  centerNo?: string | number; // e.g. 'VM01C', '01', 1
  year?: string | number; // e.g. 26 or 2026 -> '26'
  sequence?: number; // Sequential student number (1 -> '0001')
  existingIds?: string[]; // Used to calculate the next sequence number automatically
}

export interface StudentIdParts {
  brand: string; // 'VM'
  unitNo: string; // '01', '02', etc.
  channel: 'P' | 'C';
  year: string; // '26'
  studentNo: string; // '0001'
  formatted: string; // 'VM01P260001'
  entityId: string; // 'VM01P' or 'VM01C'
  entityLabel: string; // 'VM01P' or 'VM01C'
}

/**
 * Normalizes any partner ID to universal format VM01P, VM02P, etc.
 * Converts legacy 'VM-PAT-0001', 'PAT-1', '01', '1' -> 'VM01P'
 */
export function normalizePartnerId(input?: string | number): string {
  if (!input) return 'VM01P';
  const str = String(input).trim().toUpperCase();
  // Already in VM01P format
  const vmMatch = str.match(/^VM(\d{2})P$/);
  if (vmMatch) return str;

  // Extract digits
  const numMatch = str.match(/(\d+)/g);
  if (numMatch && numMatch.length > 0) {
    const lastNum = parseInt(numMatch[numMatch.length - 1], 10);
    return `VM${String(lastNum).padStart(2, '0')}P`;
  }
  return 'VM01P';
}

/**
 * Normalizes any center ID to universal format VM01C, VM02C, etc.
 * Converts '01C', '02C', '1', 'VM-01C' -> 'VM01C'
 */
export function normalizeCenterId(input?: string | number): string {
  if (!input) return 'VM01C';
  const str = String(input).trim().toUpperCase();
  const vmMatch = str.match(/^VM(\d{2})C$/);
  if (vmMatch) return str;

  const numMatch = str.match(/(\d+)/g);
  if (numMatch && numMatch.length > 0) {
    const lastNum = parseInt(numMatch[numMatch.length - 1], 10);
    return `VM${String(lastNum).padStart(2, '0')}C`;
  }
  return 'VM01C';
}

/**
 * Extracts 2-digit unit number from partner or center input.
 */
export function extractUnitNumber(input?: string | number, defaultNum: string = '01'): string {
  if (input === undefined || input === null || input === '') {
    return defaultNum;
  }
  const str = String(input).trim();
  const match = str.match(/(\d+)/g);
  if (match && match.length > 0) {
    const lastNum = parseInt(match[match.length - 1], 10);
    return String(lastNum).padStart(2, '0');
  }
  return defaultNum;
}

/**
 * Gets 2-digit academic year (e.g. 2026 -> '26')
 */
export function getTwoDigitYear(customYear?: string | number): string {
  if (customYear) {
    const yr = String(customYear).trim();
    if (yr.length === 4) return yr.slice(-2);
    if (yr.length === 2) return yr;
  }
  return String(new Date().getFullYear()).slice(-2);
}

/**
 * Generates next sequential 4-digit student number for the given channel & unit.
 */
export function getNextSequence(
  channel: 'P' | 'C',
  unitNo: string,
  year: string,
  existingIds: string[] = []
): string {
  const prefix = `VM${unitNo}${channel}${year}`;
  let maxSeq = 0;

  for (const id of existingIds) {
    if (!id) continue;
    const cleanId = id.replace(/[^A-Z0-9]/gi, '').toUpperCase();
    if (cleanId.startsWith(prefix)) {
      const seqPart = cleanId.slice(prefix.length);
      const parsed = parseInt(seqPart, 10);
      if (!isNaN(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    } else {
      // Also match if legacy formatted with dashes
      const genericMatch = cleanId.match(/VM(\d{2})([PC])(\d{2})(\d{4})/);
      if (genericMatch && genericMatch[2] === channel && genericMatch[3] === year) {
        const parsed = parseInt(genericMatch[4], 10);
        if (!isNaN(parsed) && parsed > maxSeq) {
          maxSeq = parsed;
        }
      }
    }
  }

  const nextNum = maxSeq + 1;
  return String(nextNum).padStart(4, '0');
}

/**
 * Universal Student ID Generator
 * 
 * Format: VM[UnitNo][P/C][Year][StudentNo]
 * e.g. VM01P260001, VM01C260001
 */
export function generateStudentId(options: StudentIdOptions = {}): string {
  const brand = 'VM';
  const channel: 'P' | 'C' = options.channel === 'C' ? 'C' : (options.partnerNo ? 'P' : (options.channel || 'C'));
  
  const unitNo = channel === 'P'
    ? extractUnitNumber(options.partnerNo, '01')
    : extractUnitNumber(options.centerNo, '01');

  const year = getTwoDigitYear(options.year);

  let seqStr: string;
  if (options.sequence !== undefined) {
    seqStr = String(options.sequence).padStart(4, '0');
  } else {
    seqStr = getNextSequence(channel, unitNo, year, options.existingIds || []);
  }

  return `${brand}${unitNo}${channel}${year}${seqStr}`;
}

/**
 * Parses and validates any student ID into its constituent parts.
 * Supports both continuous (VM01P260001) and legacy dashed (VM-01-P-26-0001).
 */
export function parseStudentId(studentId: string): StudentIdParts | null {
  if (!studentId) return null;
  const clean = studentId.replace(/[^A-Z0-9]/gi, '').toUpperCase();
  
  // Regex matching VM01P260001 or VM01C260001
  const regex = /^VM(\d{2})([PC])(\d{2})(\d{4})$/;
  const match = clean.match(regex);
  
  if (match) {
    const unitNo = match[1];
    const channel = match[2] as 'P' | 'C';
    const year = match[3];
    const studentNo = match[4];
    const entityId = `VM${unitNo}${channel}`;
    return {
      brand: 'VM',
      unitNo,
      channel,
      year,
      studentNo,
      formatted: `VM${unitNo}${channel}${year}${studentNo}`,
      entityId,
      entityLabel: entityId,
    };
  }

  return null;
}

/**
 * Formats an existing or legacy student ID into the standard Vidya Marg Universal format.
 * (e.g. VM-01-C-26-0948 -> VM01C260948, VM-STU-00102 -> VM01P260002)
 */
export function standardizeStudentId(
  rawId: string,
  fallbackPartnerId?: string,
  defaultChannel: 'P' | 'C' = 'C',
  fallbackCenterNo: string = '01'
): string {
  if (!rawId) {
    return generateStudentId({ channel: defaultChannel, centerNo: fallbackCenterNo });
  }

  const parsed = parseStudentId(rawId);
  if (parsed) {
    return parsed.formatted;
  }

  // Handle legacy ID pattern like VM-STU-00101, VM-STU-00201, VM-STU-000245
  const isPartner = !!fallbackPartnerId;
  const channel: 'P' | 'C' = isPartner ? 'P' : defaultChannel;
  const unitNo = isPartner ? extractUnitNumber(fallbackPartnerId, '01') : extractUnitNumber(fallbackCenterNo, '01');
  const year = '26'; // Current academic year 2026

  // Extract trailing digits
  const numMatch = rawId.match(/(\d+)/g);
  let seq = 1;
  if (numMatch && numMatch.length > 0) {
    const lastDigits = parseInt(numMatch[numMatch.length - 1], 10);
    seq = lastDigits > 0 ? (lastDigits % 10000 || 1) : 1;
  }

  return `VM${unitNo}${channel}${year}${String(seq).padStart(4, '0')}`;
}
