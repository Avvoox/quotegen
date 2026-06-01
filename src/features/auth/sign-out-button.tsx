"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  return (
    <Button
      variant="outline"
      onClick={async () => {
        await signOut({ redirect: false });
        window.location.href = "/login";
      }}
    >
      Sign out
    </Button>
  );
}
