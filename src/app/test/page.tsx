import React from "react";
import { redirect } from "next/navigation";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { TestPlaygroundClient } from "@/components/test/TestPlaygroundClient";

export const dynamic = "force-dynamic";

export default function TestConsolePage() {
  if (process.env.NODE_ENV === "production" && !isAuthenticatedAdmin()) {
    redirect("/");
  }

  return <TestPlaygroundClient />;
}
