"use client";

import Link from "next/link";
import { usePrivy } from "@privy-io/react-auth";
import { CircleUserRound, Home, Info, Plus, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";

import { isPrivyConfigured } from "@/components/app-providers";
import { AuthButton } from "@/components/auth-button";
import { CreateAiModal } from "@/components/create-ai-modal";
import { MarketAvatar } from "@/components/market-avatar";
import { PrimaryNav } from "@/components/primary-nav";
import type { Market } from "@/lib/markets";

const testCategories = [
  "Travel",
  "Food",
  "Concerts",
  "Crypto",
  "Dating",
  "Jobs",
  "Real Estate",
  "Local",
  "AI",
  "Tickets",
  "Collectibles",
  "Wellness",
];

function MarketCard({ market }: { market: Market }) {
  return (
    <Link
      href={`/market/${market.slug}`}
      className="group/card relative flex h-full min-h-[180px] w-full flex-col justify-between overflow-hidden rounded-xl border border-[#e9e8e3] bg-white pt-3 text-left shadow-md shadow-black/[0.04] transition hover:-translate-y-px hover:border-[#deddd7] hover:shadow-md hover:shadow-black/[0.08]"
    >
      <div className="relative flex w-full items-start gap-2 px-3">
        <MarketAvatar
          accent={market.accent}
          avatar={market.avatar}
          image={market.image}
          imageAlt={market.imageAlt}
          emoji={market.emoji}
        />
        <div className="flex min-w-0 flex-1 gap-3">
          <div className="flex min-h-[38px] min-w-0 flex-1 flex-col justify-center">
            <div className="flex min-w-0 items-center gap-2">
              <h3 className="line-clamp-2 text-[15px] font-[600] leading-[18px] text-zinc-950">
                {market.name}
              </h3>
              {market.badge ? (
                <span className="shrink-0 rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  {market.badge}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <p className="px-3 pt-4 text-sm font-[440] leading-5 text-zinc-500">{market.description}</p>

      <div className="mt-auto flex items-end justify-between gap-3 px-3 pb-3 pt-5">
        <p className="text-xs font-[500] text-zinc-400">{market.users}</p>
        <p className="text-xs font-[500] text-zinc-400">{market.category}</p>
      </div>
    </Link>
  );
}

function MarketSearch({
  className = "",
  inputRef,
  query,
  setQuery,
}: {
  className?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  query: string;
  setQuery: (query: string) => void;
}) {
  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">Search markets</span>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
      <input
        className="h-[44px] w-full rounded-xl border border-transparent bg-[#f5f5f5] px-12 text-base font-[440] text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-[#deddd7] focus:bg-white focus:shadow-md focus:shadow-black/[0.04]"
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search markets..."
        ref={inputRef}
        type="search"
        value={query}
      />
      <span className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 text-lg font-[440] text-zinc-300 sm:block">
        /
      </span>
    </label>
  );
}

function PrivyCreateNav({ onOpenCreate }: { onOpenCreate: () => void }) {
  const { authenticated, login, ready } = usePrivy();

  const handleCreateClick = () => {
    if (!ready) {
      return;
    }

    if (!authenticated) {
      login({ loginMethods: ["email"] });
      return;
    }

    onOpenCreate();
  };

  return <PrimaryNav active="markets" onCreateClick={handleCreateClick} />;
}

function CreateNav({ onOpenCreate }: { onOpenCreate: () => void }) {
  if (!isPrivyConfigured) {
    return <PrimaryNav active="markets" onCreateClick={onOpenCreate} />;
  }

  return <PrivyCreateNav onOpenCreate={onOpenCreate} />;
}

function MobileBottomNavShell({
  onCreateClick,
  onProfileClick,
  onSearchClick,
}: {
  onCreateClick: () => void;
  onProfileClick: () => void;
  onSearchClick: () => void;
}) {
  const iconClassName = "h-6 w-6";
  const itemClassName =
    "grid h-12 w-12 place-items-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950";

  return (
    <nav
      aria-label="Mobile primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e9e8e3] bg-white/90 px-6 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3 shadow-[0_-12px_28px_rgba(0,0,0,0.06)] backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-center justify-items-center">
        <Link
          aria-label="Markets"
          className={`${itemClassName} text-zinc-950`}
          href="/"
        >
          <Home className={iconClassName} strokeWidth={2.25} />
        </Link>
        <button
          aria-label="Search"
          className={itemClassName}
          onClick={onSearchClick}
          type="button"
        >
          <Search className={iconClassName} strokeWidth={2.25} />
        </button>
        <button
          className="grid h-12 w-20 place-items-center rounded-2xl bg-[#f0f0f0] text-zinc-500 transition hover:bg-[#e8e8e8] hover:text-zinc-950"
          onClick={onCreateClick}
          type="button"
          aria-label="Create"
        >
          <Plus className={iconClassName} strokeWidth={2.25} />
        </button>
        <Link
          aria-label="About"
          className={itemClassName}
          href="/about"
        >
          <Info className={iconClassName} strokeWidth={2.25} />
        </Link>
        <button
          aria-label="Profile"
          className={itemClassName}
          onClick={onProfileClick}
          type="button"
        >
          <CircleUserRound className={iconClassName} strokeWidth={2.25} />
        </button>
      </div>
    </nav>
  );
}

function PrivyMobileBottomNav({
  onOpenCreate,
  onSearchClick,
}: {
  onOpenCreate: () => void;
  onSearchClick: () => void;
}) {
  const { authenticated, login, ready } = usePrivy();

  const handleCreateClick = () => {
    if (!ready) {
      return;
    }

    if (!authenticated) {
      login({ loginMethods: ["email"] });
      return;
    }

    onOpenCreate();
  };

  const handleProfileClick = () => {
    if (!ready) {
      return;
    }

    if (!authenticated) {
      login({ loginMethods: ["email"] });
      return;
    }

    window.location.href = "/profile";
  };

  return (
    <MobileBottomNavShell
      onCreateClick={handleCreateClick}
      onProfileClick={handleProfileClick}
      onSearchClick={onSearchClick}
    />
  );
}

function MobileBottomNav({
  onOpenCreate,
  onSearchClick,
}: {
  onOpenCreate: () => void;
  onSearchClick: () => void;
}) {
  if (!isPrivyConfigured) {
    return (
      <MobileBottomNavShell
        onCreateClick={onOpenCreate}
        onProfileClick={() => {
          window.location.href = "/profile";
        }}
        onSearchClick={onSearchClick}
      />
    );
  }

  return <PrivyMobileBottomNav onOpenCreate={onOpenCreate} onSearchClick={onSearchClick} />;
}

export function MarketBrowser({ markets }: { markets: Market[] }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const desktopSearchRef = useRef<HTMLInputElement | null>(null);
  const mobileSearchRef = useRef<HTMLInputElement | null>(null);
  const categories = useMemo(() => {
    const marketCategories = Array.from(new Set(markets.map((market) => market.category)));

    return Array.from(new Set(["All", ...marketCategories, ...testCategories]));
  }, [markets]);

  const focusSearch = () => {
    const searchInputs = [desktopSearchRef.current, mobileSearchRef.current];
    const visibleSearchInput =
      searchInputs.find((input) => input && input.getClientRects().length > 0) ?? desktopSearchRef.current ?? mobileSearchRef.current;

    visibleSearchInput?.focus();
  };

  useEffect(() => {
    const handleSlashShortcut = (event: KeyboardEvent) => {
      const target = event.target;
      const isEditableTarget =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLElement && target.isContentEditable);

      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || isEditableTarget) {
        return;
      }

      event.preventDefault();
      focusSearch();
    };

    window.addEventListener("keydown", handleSlashShortcut);

    return () => {
      window.removeEventListener("keydown", handleSlashShortcut);
    };
  }, []);

  const filteredMarkets = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return markets.filter((market) => {
      const categoryMatches = activeCategory === "All" || market.category === activeCategory;
      const queryMatches =
        !normalizedQuery ||
        [market.name, market.description, market.category].some((value) => value.toLowerCase().includes(normalizedQuery));

      return categoryMatches && queryMatches;
    });
  }, [activeCategory, markets, query]);

  return (
    <main className="min-h-screen bg-white text-[#262626]">
      <header className="fixed inset-x-0 top-0 z-10 bg-white/70 backdrop-blur-xl">
        <div
          className="relative mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:gap-6 sm:px-6 md:grid"
          style={{ gridTemplateColumns: "auto minmax(0, 1fr) auto" }}
        >
          <div className="flex min-w-0 items-center gap-5">
            <Link className="flex shrink-0 items-center gap-2" href="/">
              <span className="text-lg font-semibold tracking-normal">swish</span>
            </Link>
          </div>
          <MarketSearch
            className="hidden min-w-0 w-full justify-self-center md:block md:max-w-[520px] lg:max-w-[620px]"
            inputRef={desktopSearchRef}
            query={query}
            setQuery={setQuery}
          />
          <div className="ml-auto flex shrink-0 items-center gap-4 md:ml-0">
            <div className="hidden md:block">
              <CreateNav onOpenCreate={() => setIsCreateModalOpen(true)} />
            </div>
            <div className="hidden md:block">
              <AuthButton />
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-7xl px-4 pb-1 md:hidden">
          <MarketSearch inputRef={mobileSearchRef} query={query} setQuery={setQuery} />
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-full h-3 bg-gradient-to-b from-white/80 via-white/35 to-transparent" />
      </header>

      <section className="mx-auto w-full max-w-7xl px-4 pb-32 pt-[104px] sm:px-6 md:pb-20 md:pt-16">
        <div className="relative -mx-4 sm:-mx-6">
          <div className="overflow-x-auto px-4 pb-2 pt-4 [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden">
            <div className="flex min-w-max items-center gap-1">
              {categories.map((category) => {
                const isActive = category === activeCategory;

                return (
                  <button
                    className={`h-9 rounded-lg px-3 text-sm font-[600] transition ${
                      isActive
                        ? "bg-[#eef1ff] text-[#3157e8]"
                        : "text-zinc-500 hover:bg-[#fafafa] hover:text-zinc-900"
                    }`}
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    type="button"
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white via-white/80 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white via-white/80 to-transparent" />
        </div>

        <div className="mt-3 grid h-auto grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredMarkets.map((market) => (
            <MarketCard key={market.slug} market={market} />
          ))}
        </div>

        {filteredMarkets.length === 0 ? (
          <div className="mt-16 text-center text-sm font-[500] text-zinc-400">No markets found</div>
        ) : null}
      </section>
      <MobileBottomNav
        onOpenCreate={() => setIsCreateModalOpen(true)}
        onSearchClick={focusSearch}
      />
      <CreateAiModal open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen} />
    </main>
  );
}
