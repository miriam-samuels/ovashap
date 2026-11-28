"use client";

import { CaretLeft } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function BackLink({ href, history = false, onBack }: { href: string; history?: boolean; onBack?: () => void }) {
  const back = useBackClick(history);
  const onClick = (event: React.MouseEvent) => {
    if (!onBack) return back(event);
    event.preventDefault();
    onBack();
  };
  return (
    <Button asChild hierarchy="outline" size="sm" leadingIcon={CaretLeft} className="self-start">
      <Link href={href} onClick={onClick}>
        Back
      </Link>
    </Button>
  );
}

export function useBackClick(history: boolean) {
  const router = useRouter();
  return (event: React.MouseEvent) => {
    if (!history || window.history.length <= 1) return;
    event.preventDefault();
    router.back();
  };
}
