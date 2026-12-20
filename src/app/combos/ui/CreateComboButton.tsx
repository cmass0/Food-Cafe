"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/auth/AuthProvider";
import { useAuthModal } from "@/components/auth/AuthModalProvider";
import { Button } from "@/components/ui/button";

export default function CreateComboButton() {
  const router = useRouter();
  const { user } = useAuth();
  const { openAuthModal } = useAuthModal();

  function handleCreate() {
    if (!user) {
      openAuthModal({ next: "/combos/new" });
      return;
    }
    router.push("/combos/new");
  }

  return (
    <Button
      className="h-10 self-start rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover md:self-auto"
      onClick={handleCreate}
    >
      <Plus className="mr-1.5 h-4 w-4" />
      조합 만들기
    </Button>
  );
}
