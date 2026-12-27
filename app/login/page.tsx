import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getSignedInUser } from "@/lib/blog/auth";
import { LoginForm } from "@/components/blog/LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ returnTo?: string }> }) {
  const user = await getSignedInUser();
  if (user) {
    const { returnTo } = await searchParams;
    let destination = "/account";
    if (returnTo) {
      try {
        const parsed = new URL(returnTo, "https://local.invalid");
        if (parsed.origin === "https://local.invalid") destination = `${parsed.pathname}${parsed.search}${parsed.hash}`;
      } catch { /* use the account page as the safe fallback */ }
    }
    redirect(destination);
  }
  return <Suspense><LoginForm /></Suspense>;
}
