import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * Returns the current session user, or null if not authenticated.
 * Use in server components / route handlers when you want to branch on auth.
 */
export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  return session.user; // { id, email, ... }
}

/**
 * Guards a server component / page. Redirects to /login when unauthenticated.
 * Returns a guaranteed-present user.
 */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/**
 * Ownership-enforcing helper. Every data query must scope by userId.
 * Example pattern for fetching a single owned record:
 *
 *   const quote = await prisma.quotation.findFirst({
 *     where: { id, userId: user.id },
 *   });
 *   if (!quote) notFound(); // 404 rather than 403 to avoid leaking existence
 */
export { prisma };
