import { headers } from "next/headers";
import { auth, configuredProviders } from "./better-auth";
import { isDatabaseConfigured } from "./db";

export function isAuthConfigured(): boolean {
  return (
    isDatabaseConfigured() &&
    Boolean(configuredProviders.google || configuredProviders.github || configuredProviders.custom)
  );
}

export function allowedEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
}

export async function getSignedInUser() {
  if (!isDatabaseConfigured()) return null;
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    return session?.user ?? null;
  } catch {
    return null;
  }
}

export async function getProviderAccounts() {
  if (!isDatabaseConfigured()) return [];
  try {
    return await auth.api.listUserAccounts({ headers: await headers() });
  } catch {
    return [];
  }
}

export function isAdminUser(user: Awaited<ReturnType<typeof getSignedInUser>>): string | null {
  const email = user?.email?.trim().toLowerCase();
  return email && user.emailVerified && allowedEmails().includes(email) ? email : null;
}

export async function getAdminEmail(): Promise<string | null> {
  return isAdminUser(await getSignedInUser());
}

export async function requireAdmin() {
  const email = await getAdminEmail();
  if (!email) throw new Error("Unauthorized");
  return email;
}
