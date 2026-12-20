"use client";

import { PencilLine } from "lucide-react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { useAuthModal } from "@/components/auth/AuthModalProvider";
import { cn } from "@/lib/utils";

type PostCreateButtonProps = {
  appearance?: "solid" | "outline";
  className?: string;
};

export default function PostCreateButton({
  appearance = "solid",
  className,
}: PostCreateButtonProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { openAuthModal } = useAuthModal();

  function handleClick() {
    if (!user) {
      openAuthModal({ next: "/posts/new" });
      return;
    }

    router.push("/posts/new");
  }

  return (
    <Button
      type="button"
      onClick={handleClick}
      variant={appearance === "outline" ? "outline" : "default"}
      className={cn(
        "h-10 rounded-lg px-5 text-sm font-bold",
        appearance === "solid"
          ? "bg-primary text-white shadow-sm hover:bg-primary-hover"
          : "border-primary bg-white text-primary hover:border-primary-hover hover:bg-emerald-50 hover:text-primary-hover",
        className
      )}
    >
      <PencilLine className="mr-2 h-4 w-4" />
      글쓰기
    </Button>
  );
}
