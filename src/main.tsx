import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { PayTermsClerkProvider, notifyClerkFailure } from "./lib/clerk.tsx";
import "./index.css";

// Global safety handler for third-party script/fetch errors (such as Clerk in sandboxed iframes)
if (typeof window !== "undefined") {
  window.addEventListener("unhandledrejection", (event) => {
    const reasonStr = String(event.reason?.message || event.reason || "");
    const stackStr = String(event.reason?.stack || "");
    if (
      reasonStr.includes("Failed to fetch") ||
      reasonStr.includes("clerk") ||
      stackStr.includes("clerk") ||
      stackStr.includes("accounts.dev")
    ) {
      console.warn("Clerk network or script fetch prevented in environment, falling back smoothly:", event.reason);
      notifyClerkFailure();
      event.preventDefault();
    }
  });

  window.addEventListener("error", (event) => {
    const msg = String(event.message || "");
    const filename = String(event.filename || "");
    if (
      msg.includes("Failed to fetch") ||
      filename.includes("clerk") ||
      filename.includes("accounts.dev")
    ) {
      console.warn("Clerk runtime error caught:", event.message);
      notifyClerkFailure();
    }
  });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PayTermsClerkProvider>
      <App />
    </PayTermsClerkProvider>
  </StrictMode>
);
