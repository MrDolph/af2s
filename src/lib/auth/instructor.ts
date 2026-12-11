import 'server-only';
import { timingSafeEqual } from 'node:crypto';
import { hashPasscode } from '@/lib/utils/minitabAuth';

export async function instructorAuthenticated(cookie: string | undefined): Promise<boolean> {
  const passcode = process.env.MINITAB_ADMIN_PASSCODE;
  if (!passcode || !cookie || !/^[a-f0-9]{64}$/.test(cookie)) return false;
  const actual = Buffer.from(cookie);
  const expected = Buffer.from(await hashPasscode(passcode));
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
