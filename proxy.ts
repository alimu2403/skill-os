import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const { pathname } = request.nextUrl

  // Protect app routes
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/session') || pathname.startsWith('/analytics')) {
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    // Check onboarding state
    const { data: profile } = await supabase
      .from('profiles')
      .select('onboarding_completed, active_skill_id')
      .eq('id', user.id)
      .single()

    if (profile && !profile.onboarding_completed) {
      if (!pathname.startsWith('/welcome')) {
        return NextResponse.redirect(new URL('/welcome', request.url))
      }
    } else if (profile && !profile.active_skill_id) {
      if (!pathname.startsWith('/skills')) {
        return NextResponse.redirect(new URL('/skills', request.url))
      }
    }
  }

  // Redirect authenticated users away from auth pages
  if ((pathname === '/login' || pathname === '/') && user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('onboarding_completed, active_skill_id')
      .eq('id', user.id)
      .single()

    if (profile) {
      if (!profile.onboarding_completed) return NextResponse.redirect(new URL('/welcome', request.url))
      if (!profile.active_skill_id) return NextResponse.redirect(new URL('/skills', request.url))
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
