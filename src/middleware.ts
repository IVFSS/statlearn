import { auth } from "@/lib/auth/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const { pathname } = req.nextUrl

  const isAuthPage = pathname.startsWith("/auth")
  const isProtected =
    pathname.startsWith("/learn/comp1016") ||
    pathname.startsWith("/learn/dashboard") ||
    pathname.startsWith("/learn/quiz") ||
    pathname.startsWith("/learn/tools")

  if (isProtected && !isLoggedIn) {
    const loginUrl = new URL("/auth/login", req.nextUrl.origin)
    loginUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (isAuthPage && isLoggedIn) {
    return NextResponse.redirect(new URL("/learn/dashboard", req.nextUrl.origin))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/learn/comp1016/:path*", "/learn/dashboard/:path*", "/learn/quiz/:path*", "/learn/tools/:path*", "/auth/:path*"],
}
