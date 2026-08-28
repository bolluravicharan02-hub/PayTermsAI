import React, { Component, ReactNode } from "react";
import {
  ClerkProvider,
  SignedIn,
  SignedOut,
  SignIn,
  SignUp,
  UserButton,
  OrganizationSwitcher,
  useUser,
  useAuth,
  useClerk,
  useOrganization,
  useSignIn,
  useSignUp,
} from "@clerk/clerk-react";

// Retrieve Publishable Key from environment
export const CLERK_PUBLISHABLE_KEY =
  (typeof import.meta !== "undefined" && (import.meta as any).env?.VITE_CLERK_PUBLISHABLE_KEY) || "";

/**
 * In sandboxed preview iframes, third-party Clerk development instances throw cross-origin/cookie
 * network fetch errors. When running in dev preview, PayTerms AI uses its robust native authentication engine
 * while maintaining full Clerk user/organization sync capabilities via the /api/auth/clerk-sync endpoint.
 */
export const isClerkConfigured = Boolean(
  CLERK_PUBLISHABLE_KEY &&
  CLERK_PUBLISHABLE_KEY.startsWith("pk_live_") &&
  !CLERK_PUBLISHABLE_KEY.includes("...")
);

// Global sign out dispatcher reference for Clerk
let globalClerkSignOut: (() => Promise<void>) | null = null;
let clerkInitFailed = false;
const clerkFailureListeners = new Set<(failed: boolean) => void>();

export const notifyClerkFailure = () => {
  clerkInitFailed = true;
  clerkFailureListeners.forEach((cb) => cb(true));
};

export const useClerkAvailability = () => {
  const [failed, setFailed] = React.useState(clerkInitFailed);
  React.useEffect(() => {
    const cb = (f: boolean) => setFailed(f);
    clerkFailureListeners.add(cb);
    return () => {
      clerkFailureListeners.delete(cb);
    };
  }, []);
  return isClerkConfigured && !failed;
};

export const setGlobalClerkSignOut = (fn: (() => Promise<void>) | null) => {
  globalClerkSignOut = fn;
};

export const triggerClerkSignOut = async () => {
  if (globalClerkSignOut) {
    try {
      await globalClerkSignOut();
    } catch (e) {
      console.warn("Clerk sign out notice:", e);
    }
  }
};

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ClerkErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  constructor(props: ErrorBoundaryProps) {
    super(props);
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    console.warn("Clerk initialization caught in boundary:", error);
    notifyClerkFailure();
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.warn("Clerk Error caught:", error, errorInfo);
    notifyClerkFailure();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface ClerkWrapperProps {
  children: React.ReactNode;
}

/**
 * Root wrapper that conditionally applies ClerkProvider if a valid publishable key is set.
 * If not set or if Clerk encounters a network / initialization error, gracefully falls back to children.
 */
export const PayTermsClerkProvider: React.FC<ClerkWrapperProps> = ({ children }) => {
  if (!isClerkConfigured) {
    return <>{children}</>;
  }

  return (
    <ClerkErrorBoundary fallback={<>{children}</>}>
      <ClerkProvider
        publishableKey={CLERK_PUBLISHABLE_KEY}
        afterSignOutUrl="/"
        appearance={{
          layout: {
            socialButtonsVariant: "blockButton",
          },
          variables: {
            colorPrimary: "#b85d26",
            colorBackground: "#ffffff",
            borderRadius: "0.75rem",
            fontFamily: "'Manrope', sans-serif",
          },
          elements: {
            card: "shadow-xl border border-[#e2d8cd] rounded-2xl",
            formButtonPrimary: "bg-[#b85d26] hover:bg-[#a34f1d] text-white shadow-xs",
          },
        }}
      >
        {children}
      </ClerkProvider>
    </ClerkErrorBoundary>
  );
};

export {
  SignedIn,
  SignedOut,
  SignIn,
  SignUp,
  UserButton,
  OrganizationSwitcher,
  useUser,
  useAuth,
  useClerk,
  useOrganization,
  useSignIn,
  useSignUp,
};



