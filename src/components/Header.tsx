import { getSignedInUser, isAdminUser, isAuthConfigured } from "@/lib/blog/auth";
import { HeaderClient } from "./HeaderClient";

interface HeaderProps { activeSection?: string; onNavigate?: (section: string) => void }

export async function Header({ activeSection, onNavigate }: HeaderProps) {
  const user = await getSignedInUser();
  return (
    <HeaderClient
      activeSection={activeSection}
      onNavigate={onNavigate}
      initialAuthState={{
        signedIn: Boolean(user),
        authenticated: Boolean(isAdminUser(user)),
        authConfigured: isAuthConfigured(),
      }}
    />
  );
}
