
/*
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // Create a response object first
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  // Create Supabase client for middleware
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          response = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Get user session
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // 1. Redirect if not logged in
  if (!user) {
    // Exclude login/register pages from redirect loop
    if (!request.nextUrl.pathname.startsWith('/login') && 
        !request.nextUrl.pathname.startsWith('/register') &&
        !request.nextUrl.pathname.startsWith('/admin-login')) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    return response
  }

  // 2. Admin Bypass
  const adminEmail = 'researchsharjeel@gmail.com';
  if (user.email?.toLowerCase() === adminEmail) {
    return response
  }

  // 3. Check Enrollment Status for Students
  // Check if user has an active enrollment
  const { data: enrollment } = await supabase
    .from('enrollments')
    .select('id, course_id')
    .eq('user_id', user.id)
    .single()

  const hasAccess = !!enrollment;

  // Paths that require active enrollment
  const protectedPaths = [
    '/learn',
    '/courses', 
    '/practice',
    '/progress',
    '/module',
    '/quiz',
    '/dashboard'
  ];

  const isProtectedPath = protectedPaths.some(path => request.nextUrl.pathname.startsWith(path));

  if (isProtectedPath && !hasAccess) {
    // User is logged in but NOT enrolled -> Redirect to Pending/Enrollment page
    // Assuming /pending-approval or /enroll is the destination
    return NextResponse.redirect(new URL('/pending-approval', request.url))
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api).*)',
  ],
}
*/
