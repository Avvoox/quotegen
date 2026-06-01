export { default } from "next-auth/middleware";

// Protect everything under /dashboard. Unauthenticated requests are
// redirected to the signIn page configured in authOptions (/login).
export const config = {
  matcher: ["/dashboard/:path*"],
};
