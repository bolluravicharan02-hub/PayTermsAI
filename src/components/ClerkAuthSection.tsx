import React, { useEffect, useState } from "react";
import { useUser, useAuth, useOrganization, SignIn, SignUp } from "@clerk/clerk-react";
import { User, Organization } from "../types";
import { api } from "../api";
import { RefreshCw, CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react";

interface ClerkAuthSectionProps {
  mode: "login" | "register";
  onSuccess: (user: User, org: Organization) => void;
  onSwitchMode: (mode: "login" | "register") => void;
}

export const ClerkAuthSection: React.FC<ClerkAuthSectionProps> = ({
  mode,
  onSuccess,
  onSwitchMode,
}) => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { getToken } = useAuth();
  const { organization } = useOrganization();
  const [syncing, setSyncing] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string>("");
  const [synced, setSynced] = useState<boolean>(false);

  useEffect(() => {
    let active = true;

    async function syncUserWithTenant() {
      if (!isLoaded || !isSignedIn || !user || syncing || synced) return;

      try {
        setSyncing(true);
        setSyncError("");

        const email = user.primaryEmailAddress?.emailAddress || "";
        const name = user.fullName || user.firstName || email.split("@")[0] || "Clerk User";
        const avatarUrl = user.imageUrl;
        const orgId = organization?.id;
        const orgName = organization?.name;

        // Synchronize Clerk Identity with Database & Isolated Tenant Workspace
        const res = await api.syncClerkUser({
          clerkUserId: user.id,
          email,
          name,
          avatarUrl,
          orgId,
          orgName,
          role: "Owner",
        });

        if (active && res && res.user && res.organization) {
          setSynced(true);
          onSuccess(res.user, res.organization);
        }
      } catch (err: any) {
        if (active) {
          console.error("Failed to sync Clerk authenticated user:", err);
          setSyncError(err.message || "Failed to synchronize Clerk user with workspace.");
        }
      } finally {
        if (active) setSyncing(false);
      }
    }

    if (isLoaded && isSignedIn && user && !synced) {
      syncUserWithTenant();
    }

    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn, user, organization, onSuccess, syncing, synced]);

  if (syncing) {
    return (
      <div className="w-full p-8 rounded-2xl bg-white border border-[#e2d8cd] shadow-md flex flex-col items-center justify-center text-center space-y-3 animate-in fade-in">
        <RefreshCw className="w-8 h-8 text-[#b85d26] animate-spin" />
        <h3 className="font-['EB_Garamond',serif] text-xl font-bold text-[#231d17]">
          Connecting Clerk Enterprise Session...
        </h3>
        <p className="text-xs text-[#605850]">
          Provisioning your secure, isolated treasury workspace.
        </p>
      </div>
    );
  }

  if (syncError) {
    return (
      <div className="w-full p-6 rounded-2xl bg-[#fee2e2] text-[#b91c1c] border border-[#fca5a5] space-y-3">
        <div className="flex items-center gap-2 font-bold text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>Clerk Authentication Sync Notice</span>
        </div>
        <p className="text-xs">{syncError}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-[#b91c1c] text-white text-xs font-bold rounded-lg hover:bg-[#991b1b]"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full max-w-[400px] overflow-hidden">
        {mode === "login" ? (
          <SignIn
            routing="hash"
            appearance={{
              elements: {
                rootBox: "w-full",
                card: "shadow-none border-0 p-0 bg-transparent",
                headerTitle: "font-['EB_Garamond',serif] text-2xl font-bold text-[#231d17]",
                headerSubtitle: "text-xs text-[#605850]",
                formButtonPrimary: "bg-[#b85d26] hover:bg-[#a34f1d] text-white text-xs font-bold py-2.5",
                footerAction: "hidden",
              },
            }}
          />
        ) : (
          <SignUp
            routing="hash"
            appearance={{
              elements: {
                rootBox: "w-full",
                card: "shadow-none border-0 p-0 bg-transparent",
                headerTitle: "font-['EB_Garamond',serif] text-2xl font-bold text-[#231d17]",
                headerSubtitle: "text-xs text-[#605850]",
                formButtonPrimary: "bg-[#b85d26] hover:bg-[#a34f1d] text-white text-xs font-bold py-2.5",
                footerAction: "hidden",
              },
            }}
          />
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-[#e2d8cd] w-full text-center text-xs text-[#605850] flex items-center justify-between">
        <span className="flex items-center gap-1 text-[11px] text-[#78706a]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#15803d]" />
          <span>Secured by Clerk</span>
        </span>
        {mode === "login" ? (
          <button
            type="button"
            onClick={() => onSwitchMode("register")}
            className="text-[#b85d26] font-bold hover:underline"
          >
            Create Clerk Account
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSwitchMode("login")}
            className="text-[#b85d26] font-bold hover:underline"
          >
            Sign In with Clerk
          </button>
        )}
      </div>
    </div>
  );
};
