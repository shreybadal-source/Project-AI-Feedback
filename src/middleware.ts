import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const mode = process.env.NEXT_PUBLIC_APP_MODE;
    const { pathname } = request.nextUrl;

    // 0. Hybrid Mode (Local Dev): Allow everything!
    if (mode === 'hybrid') {
        // No restrictions between /user and /admin
        // Just standard auth check for admin
        if (pathname.startsWith('/admin/dashboard')) {
            const authCookie = request.cookies.get('admin_auth');
            if (authCookie?.value !== 'true') {
                return NextResponse.redirect(new URL('/admin', request.url));
            }
        }
        return NextResponse.next();
    }

    // 1. User Mode: Prevent access to /admin routes
    if (mode === 'user' && pathname.startsWith('/admin')) {
        return NextResponse.redirect(new URL('/user', request.url)); // Redirect to /user instead of /
    }

    // 2. Admin Mode: Redirect root / and /user to /admin
    if (mode === 'admin') {
        if (pathname === '/' || pathname.startsWith('/user')) {
            return NextResponse.redirect(new URL('/admin', request.url));
        }
    }

    // 3. Admin Authentication (Existing Logic)
    if (pathname.startsWith('/admin/dashboard')) {
        const authCookie = request.cookies.get('admin_auth');

        if (authCookie?.value !== 'true') {
            return NextResponse.redirect(new URL('/admin', request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/', '/admin/:path*'],
};
