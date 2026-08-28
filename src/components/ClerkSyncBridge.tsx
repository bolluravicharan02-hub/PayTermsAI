import React, { useEffect } from "react";
import { useUser, useOrganization, useClerk } from "@clerk/clerk-react";
import { isClerkConfigured, setGlobalClerkSignOut } from "../lib/clerk";
import { User, Organization } from "../types";
import { api } from "../api";

interface ClerkSyncBridgeProps {
  currentUser: User | null;
  onClerkUserSynced: (user: User, org: Organization) => void;
  onClerkSignedOut: () => void;
}

export const ClerkSyncBridge: React.FC<ClerkSyncBridgeProps> = (props) => {
  if (!isClerkConfigured) return null;
  return <ClerkSyncBridgeInner {...props} />;
};

const ClerkSyncBridgeInner: React.FC<ClerkSyncBridgeProps> = ({
  currentUser,
  onClerkUserSynced,
  onClerkSignedOut,
}) => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { organization } = useOrganization();
  const { signOut } = useClerk();

  // Register Clerk signOut function globally so App logout and popovers can invoke it
  useEffect(() => {
    setGlobalClerkSignOut(signOut);
    return () => {
      setGlobalClerkSignOut(null);
    };
  }, [signOut]);

  // Synchronize authenticated Clerk session with PayTerms backend workspace
  useEffect(() => {
    let isMounted = true;

    async function sync() {
      if (!isLoaded) return;

      if (isSignedIn && user) {
        const clerkUserId = user.id;
        const expectedDbId = `user_clerk_${clerkUserId}`;

        if (!currentUser || currentUser.id !== expectedDbId) {
          try {
            const email = user.primaryEmailAddress?.emailAddress || "";
            const name = user.fullName || user.firstName || email.split("@")[0] || "Clerk User";
            const res = await api.syncClerkUser({
              clerkUserId,
              email,
              name,
              avatarUrl: user.imageUrl,
              orgId: organization?.id,
              orgName: organization?.name,
              role: "Owner",
            });

            if (isMounted && res && res.user && res.organization) {
              onClerkUserSynced(res.user, res.organization);
            }
          } catch (e) {
            console.warn("Clerk sync bridge notice:", e);
          }
        }
      } else if (!isSignedIn && currentUser && currentUser.id.startsWith("user_clerk_")) {
        // Clerk session was terminated (e.g. from Clerk UserButton or expired session)
        if (isMounted) {
          onClerkSignedOut();
        }
      }
    }

    sync();

    return () => {
      isMounted = false;
    };
  }, [isLoaded, isSignedIn, user, organization, currentUser, onClerkUserSynced, onClerkSignedOut]);

  return null;
};
