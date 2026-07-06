"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { usePrivy } from "@privy-io/react-auth";
import { CircleUserRound, Home, Info, Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";

import { isPrivyConfigured } from "@/components/app-providers";

const MobileCreateAiModal = dynamic(
  () => import("@/components/create-ai-modal").then((mod) => mod.CreateAiModal),
  { ssr: false },
);

type MobileBottomNavProps = {
  active?: "markets" | "about" | "create" | "profile";
  onOpenCreate?: () => void;
  onSearchClick?: () => void;
};

function navItemClassName(isActive: boolean) {
  return [
    "grid h-12 w-12 place-items-center rounded-full transition hover:bg-zinc-100 hover:text-zinc-950",
    isActive ? "text-zinc-950" : "text-zinc-500",
  ].join(" ");
}

function createButtonClassName(isActive: boolean) {
  return [
    "grid h-12 w-20 place-items-center rounded-2xl transition hover:bg-[#e8e8e8] hover:text-zinc-950",
    isActive ? "bg-zinc-950 text-white hover:bg-zinc-800 hover:text-white" : "bg-[#f0f0f0] text-zinc-500",
  ].join(" ");
}

export function MobileBottomNav({
  active = "markets",
  onOpenCreate,
  onSearchClick,
}: MobileBottomNavProps) {
  const router = useRouter();
  const { authenticated, login, ready } = usePrivy();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const iconClassName = "h-6 w-6";

  useEffect(() => {
    router.prefetch("/");
    router.prefetch("/about");
    router.prefetch("/profile");
  }, [router]);

  const openCreate = () => {
    if (isPrivyConfigured && !ready) {
      return;
    }

    if (isPrivyConfigured && !authenticated) {
      login({ loginMethods: ["email"] });
      return;
    }

    if (onOpenCreate) {
      onOpenCreate();
      return;
    }

    setIsCreateModalOpen(true);
  };

  const openProfile = () => {
    if (isPrivyConfigured && !ready) {
      return;
    }

    if (isPrivyConfigured && !authenticated) {
      login({ loginMethods: ["email"] });
      return;
    }

    router.push("/profile");
  };

  const runSearch = () => {
    if (onSearchClick) {
      onSearchClick();
      return;
    }

    router.push("/");
  };

  return (
    <>
      <nav
        aria-label="Mobile primary"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e9e8e3] bg-white/90 px-6 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3 shadow-[0_-12px_28px_rgba(0,0,0,0.06)] backdrop-blur-xl md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-center justify-items-center">
          <Link aria-label="Markets" className={navItemClassName(active === "markets")} href="/">
            <Home className={iconClassName} strokeWidth={2.25} />
          </Link>
          <button aria-label="Search" className={navItemClassName(false)} onClick={runSearch} type="button">
            <Search className={iconClassName} strokeWidth={2.25} />
          </button>
          <button
            aria-label="Create"
            className={createButtonClassName(active === "create")}
            onClick={openCreate}
            type="button"
          >
            <Plus className={iconClassName} strokeWidth={2.25} />
          </button>
          <Link aria-label="About" className={navItemClassName(active === "about")} href="/about">
            <Info className={iconClassName} strokeWidth={2.25} />
          </Link>
          <button
            aria-label="Profile"
            className={navItemClassName(active === "profile")}
            onClick={openProfile}
            type="button"
          >
            <CircleUserRound className={iconClassName} strokeWidth={2.25} />
          </button>
        </div>
      </nav>
      {!onOpenCreate && isCreateModalOpen ? (
        <MobileCreateAiModal open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen} />
      ) : null}
    </>
  );
}
