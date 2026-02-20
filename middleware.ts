import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

const isPublicRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/webhooks(.*)",
])

const isApiRoute = createRouteMatcher(["/api/(.*)"])

export default clerkMiddleware(async (auth, request) => {
  // Allow public routes through without any auth check
  if (isPublicRoute(request)) {
    return NextResponse.next()
  }

  const { userId } = await auth()

  // Not authenticated
  if (!userId) {
    // API routes → return JSON 401 (not HTML redirect)
    if (isApiRoute(request)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Page routes → redirect to sign-in
    const signInUrl = new URL("/sign-in", request.url)
    signInUrl.searchParams.set("redirect_url", request.url)
    return NextResponse.redirect(signInUrl)
  }

  // Authenticated — allow through
  return NextResponse.next()
})

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
}
