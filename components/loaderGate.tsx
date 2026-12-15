// components/loader-gate.tsx
"use client";

import { useEffect, useState } from "react";
import Loader from "@/components/kokonutui/loader";

export function LoaderGate({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(
    () => typeof window !== "undefined" && !sessionStorage.getItem("greeted"),
  );

  useEffect(() => {
    if (!loading) return;
    const timeout = window.setTimeout(() => {
      sessionStorage.setItem("greeted", "1");
      setLoading(false);
    }, 1800);
    return () => window.clearTimeout(timeout);
  }, [loading]);

  return (
    <>
      {loading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background">
          <Loader title="Welcome" subtitle="Preparing the portfolio" size="lg" />
        </div>
      )}
      {children}
    </>
  );
}
