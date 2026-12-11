import { NextRequest, NextResponse } from 'next/server';
import { hashPasscode, MINITAB_COOKIE, MINITAB_ADMIN_COOKIE } from '@/lib/utils/minitabAuth';

export const config = {
  matcher: ['/minitab/:path*', '/quantum-practice/:path*', '/quantum-practice-lab/:path*'],
};

const SESSION_COOKIE = 'af2s_minitab_sid';

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const quantum = pathname === '/quantum-practice' || pathname.startsWith('/quantum-practice/')
    || pathname === '/quantum-practice-lab' || pathname.startsWith('/quantum-practice-lab/')
    || pathname === '/minitab/admin/quantum-practice' || pathname.startsWith('/minitab/admin/quantum-practice/');
  const instructorLogin = () => {
    const res = NextResponse.redirect(new URL('/minitab/admin/login', req.url));
    if (quantum) {
      res.headers.set('Cache-Control', 'private, no-store');
      res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    }
    return res;
  };

  // The student login page must stay reachable — otherwise nobody could ever
  // get past the gate to enter the passcode in the first place.
  if (pathname === '/minitab/login') {
    return NextResponse.next();
  }

  // The admin dashboard is a completely separate area with its own passcode,
  // checked before the student gate below — a student's passcode never
  // grants access here, and vice versa.
  if (quantum || pathname === '/minitab/admin' || pathname.startsWith('/minitab/admin/')) {
    if (pathname === '/minitab/admin/login') {
      return NextResponse.next();
    }
    const adminExpected = process.env.MINITAB_ADMIN_PASSCODE;
    if (!adminExpected) {
      return instructorLogin();
    }
    const adminCookie = req.cookies.get(MINITAB_ADMIN_COOKIE)?.value;
    const adminExpectedHash = await hashPasscode(adminExpected);
    if (adminCookie !== adminExpectedHash) {
      return instructorLogin();
    }
    const res = NextResponse.next();
    if (quantum) {
      res.headers.set('Cache-Control', 'private, no-store');
      res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    }
    return res;
  }

  const expected = process.env.MINITAB_PASSCODE;
  if (!expected) {
    // Fails safe: with no passcode configured, don't silently expose the
    // section — send visitors to the login page, which will show a clear
    // "not configured yet" error instead of a confusing 500 deeper in the app.
    return NextResponse.redirect(new URL('/minitab/login', req.url));
  }

  const cookie = req.cookies.get(MINITAB_COOKIE)?.value;
  const expectedHash = await hashPasscode(expected);

  if (cookie !== expectedHash) {
    const loginUrl = new URL('/minitab/login', req.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const res = NextResponse.next();

  // Anonymous per-browser session id, used only to count distinct devices
  // on the analytics dashboard — never tied to a name or any other identity.
  if (!req.cookies.get(SESSION_COOKIE)) {
    const sid = crypto.randomUUID();
    res.cookies.set(SESSION_COOKIE, sid, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 365, // a year — session counts are more meaningful if they don't churn every month
    });
  }

  return res;
}
