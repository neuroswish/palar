"use client";

import Link from "next/link";
import { usePrivy } from "@privy-io/react-auth";
import { useState } from "react";

import { isPrivyConfigured } from "@/components/app-providers";
import { AuthButton } from "@/components/auth-button";
import { CreateAiModal } from "@/components/create-ai-modal";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { PrimaryNav } from "@/components/primary-nav";

type CreatePageLayoutProps = {
  isModalOpen: boolean;
  onCreateClick: () => void;
  setIsModalOpen: (isOpen: boolean) => void;
};

function CreateHeader({ onCreateClick }: { onCreateClick: () => void }) {
  return (
    <header className="fixed inset-x-0 top-0 z-10 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link className="text-lg font-semibold tracking-normal text-zinc-950" href="/">
          ares
        </Link>
        <div className="flex items-center gap-4">
          <PrimaryNav active="create" onCreateClick={onCreateClick} />
          <AuthButton />
        </div>
      </div>
    </header>
  );
}

function CreatePageLayout({ isModalOpen, onCreateClick, setIsModalOpen }: CreatePageLayoutProps) {
  return (
    <main className="min-h-screen bg-white text-[#262626]">
      <CreateHeader onCreateClick={onCreateClick} />
      <section className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center px-4 pb-36 pt-24 text-center md:pb-16">
        <h1 className="text-[34px] font-[680] leading-[1.08] tracking-normal text-zinc-950 sm:text-[42px]">
          Create your AI
        </h1>
        <p className="mt-4 max-w-xl text-base font-[440] leading-7 text-zinc-500">
          This page now opens the same step-by-step creation modal used from the marketplace.
        </p>
        <button
          className="mt-6 h-10 rounded-full bg-blue-600 px-5 text-sm font-[650] text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-500"
          onClick={onCreateClick}
          type="button"
        >
          Open creator
        </button>
      </section>
      <MobileBottomNav active="create" onOpenCreate={onCreateClick} />
      <CreateAiModal open={isModalOpen} onOpenChange={setIsModalOpen} />
    </main>
  );
}

function PrivyCreatePage() {
  const { authenticated, login, ready } = usePrivy();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCreateClick = () => {
    if (!ready) {
      return;
    }

    if (!authenticated) {
      login({ loginMethods: ["email"] });
      return;
    }

    setIsModalOpen(true);
  };

  return (
    <CreatePageLayout
      isModalOpen={isModalOpen}
      onCreateClick={handleCreateClick}
      setIsModalOpen={setIsModalOpen}
    />
  );
}

function UnconfiguredCreatePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <CreatePageLayout
      isModalOpen={isModalOpen}
      onCreateClick={() => setIsModalOpen(true)}
      setIsModalOpen={setIsModalOpen}
    />
  );
}

export function CreateAiPage() {
  if (!isPrivyConfigured) {
    return <UnconfiguredCreatePage />;
  }

  return <PrivyCreatePage />;
}
