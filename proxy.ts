import createMiddleware from "next-intl/middleware"
import { routing } from "@/i18n/routing"

export default createMiddleware(routing)

export const config = {
  // Skip Next internals, static files, API routes and the admin page (must NOT be
  // locale-prefixed).
  matcher: "/((?!api|admin|_next|_vercel|.*\\..*).*)",
}
