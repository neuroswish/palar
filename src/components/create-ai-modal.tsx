"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { usePrivy } from "@privy-io/react-auth";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Dices,
  ImagePlus,
  Link2,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";

import { isPrivyConfigured } from "@/components/app-providers";

const categoryOptions = [
  "Shopping",
  "Sports",
  "Fashion",
  "Design",
  "Fun & Games",
  "Politics",
  "Enterprise",
  "Health & Fitness",
  "Travel",
  "Food",
  "Concerts",
  "Crypto",
  "Dating",
];

const steps = [
  { title: "Describe", helper: "What should this AI do?" },
  { title: "Sources", helper: "Add context it can use." },
  { title: "Details", helper: "Name and package it." },
  { title: "Preview", helper: "Review before publishing." },
];

const exampleGoals = [
  "Help someone find the cheapest Knicks tickets for a specific game. Ask for the game date, preferred section, budget, and how many seats they need, then compare options across ticket platforms and return the best deal with a quick explanation.",
  "Help someone plan a last-minute date night in NYC. Ask for their neighborhood, budget, timing, food preferences, and vibe, then return a complete plan with a restaurant, backup option, and one activity nearby.",
  "Help someone improve their dating profile. Ask for screenshots, their target audience, and what kind of relationship they want, then give a photo ranking, bio rewrite, and three opener ideas that sound natural.",
  "Help someone decide if an apartment listing is a good deal. Ask for the listing, neighborhood, rent, fees, commute needs, and must-haves, then flag scams, estimate fair value, and summarize the tradeoffs.",
];

type CreateAiModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type PublishResult = {
  error?: string;
  slug?: string;
};

function textInputClass(extra = "") {
  return `w-full rounded-2xl border border-[#e3e5eb] bg-white px-4 text-sm font-[440] text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-400 ${extra}`;
}

function getProfileInitial(userIdentifier: string) {
  const trimmedIdentifier = userIdentifier.trim();
  return (trimmedIdentifier[0] ?? "S").toUpperCase();
}

function ModalShell({
  children,
  isVisible,
  onClose,
}: {
  children: ReactNode;
  isVisible: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className={[
        "fixed inset-0 z-50 flex items-end justify-center px-0 py-0 transition-colors duration-300 md:items-center md:px-3 md:py-4",
        isVisible ? "bg-zinc-950/12 md:bg-zinc-950/36" : "bg-zinc-950/0",
      ].join(" ")}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        aria-modal="true"
        data-state={isVisible ? "open" : "closed"}
        className={[
          "create-ai-sheet-panel flex h-[100dvh] max-h-[100dvh] w-full flex-col overflow-hidden bg-white shadow-[0_18px_48px_rgba(15,23,42,0.16)] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.2,1.18,0.2,1)] md:h-auto md:max-h-[calc(100vh-2rem)] md:max-w-[700px] md:rounded-[22px]",
          isVisible ? "translate-y-0 opacity-100 md:scale-100" : "translate-y-full opacity-0 md:translate-y-0 md:scale-[0.98]",
        ].join(" ")}
        role="dialog"
      >
        {children}
      </div>
    </div>
  );
}

function DisabledCreateModal({ isVisible, onClose }: { isVisible: boolean; onClose: () => void }) {
  return (
    <ModalShell isVisible={isVisible} onClose={onClose}>
      <div className="flex justify-end px-5 pt-4">
        <button
          aria-label="Close create AI modal"
          className="grid h-8 w-8 place-items-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-950"
          onClick={onClose}
          type="button"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="px-6 py-12 text-center">
        <p className="mx-auto max-w-sm text-sm font-[440] leading-6 text-zinc-500">
          Privy is not configured yet. Add `NEXT_PUBLIC_PRIVY_APP_ID` to enable AI creation.
        </p>
      </div>
    </ModalShell>
  );
}

function CharacterProgress({
  current,
  limit,
  progress,
}: {
  current: number;
  limit: number;
  progress: number;
}) {
  const radius = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - progress);

  return (
    <svg
      aria-label={`${current} of ${limit} characters used`}
      className="h-7 w-7 shrink-0"
      viewBox="0 0 28 28"
    >
      <title>{`${current}/${limit} characters`}</title>
      <circle cx="14" cy="14" fill="none" r={radius} stroke="#e5e7eb" strokeWidth="3" />
      {current > 0 ? (
        <circle
          cx="14"
          cy="14"
          fill="none"
          r={radius}
          stroke="#1d9bf0"
          strokeDasharray={circumference}
          strokeDashoffset={strokeOffset}
          strokeLinecap="round"
          strokeWidth="3"
          transform="rotate(-90 14 14)"
        />
      ) : null}
    </svg>
  );
}

function CreateAiModalContent({ isVisible, onClose }: { isVisible: boolean; onClose: () => void }) {
  const router = useRouter();
  const { getAccessToken, user } = usePrivy();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState("");
  const [sourceInput, setSourceInput] = useState("");
  const [sources, setSources] = useState<string[]>([]);
  const [sourceNotes, setSourceNotes] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categoryOptions[0]);
  const [price, setPrice] = useState("");
  const [emoji, setEmoji] = useState("✨");
  const [photoName, setPhotoName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [exampleIndex, setExampleIndex] = useState(0);
  const [exampleAnimationPhase, setExampleAnimationPhase] = useState<"idle" | "out" | "in">("idle");
  const [shuffleAnimationCount, setShuffleAnimationCount] = useState(0);
  const goalInputRef = useRef<HTMLTextAreaElement>(null);
  const sourceInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const goalCharacterLimit = 1200;
  const goalCharacterProgress = Math.min(goal.length / goalCharacterLimit, 1);
  const creatorName = user?.email?.address ?? "Ares profile";
  const creatorInitial = getProfileInitial(creatorName);

  useEffect(() => {
    const inputByStep = [goalInputRef.current, sourceInputRef.current, nameInputRef.current];
    const inputToFocus = inputByStep[step];

    const focusInput = () => {
      inputToFocus?.focus({ preventScroll: true });

      if (inputToFocus instanceof HTMLTextAreaElement || inputToFocus instanceof HTMLInputElement) {
        const cursorPosition = inputToFocus.value.length;
        inputToFocus.setSelectionRange(cursorPosition, cursorPosition);
      }
    };

    window.requestAnimationFrame(focusInput);
    const focusTimer = window.setTimeout(focusInput, 80);

    return () => window.clearTimeout(focusTimer);
  }, [step]);

  const inferredName = useMemo(() => {
    const cleaned = goal
      .replace(/^i want (an?|the)?\s*/i, "")
      .replace(/^build (an?|the)?\s*/i, "")
      .trim();

    if (!cleaned) {
      return "";
    }

    const firstSentence = cleaned.split(/[.!?]/)[0]?.trim() ?? cleaned;

    return firstSentence.length > 46 ? `${firstSentence.slice(0, 43).trim()}...` : firstSentence;
  }, [goal]);

  const addSource = () => {
    const nextSource = sourceInput.trim();

    if (!nextSource || sources.includes(nextSource)) {
      return;
    }

    setSources((currentSources) => [...currentSources, nextSource].slice(0, 8));
    setSourceInput("");
  };

  const handleSourceKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addSource();
    }
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPhotoName(event.target.files?.[0]?.name ?? "");
  };

  const canContinue =
    (step === 0 && goal.trim().length >= 10) ||
    step === 1 ||
    (step === 2 && name.trim().length >= 3 && description.trim().length >= 10) ||
    step === 3;

  const publishAi = async () => {
    setError(null);
    setIsPublishing(true);

    try {
      const accessToken = await getAccessToken();

      if (!accessToken) {
        throw new Error("You need to be signed in to publish an AI.");
      }

      const response = await fetch("/api/markets", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          description,
          category,
          price,
          brief: goal,
          dataSources: sources,
          sourceNotes,
          emoji,
          creatorEmail: user?.email?.address,
        }),
      });
      const result = (await response.json()) as PublishResult;

      if (!response.ok || !result.slug) {
        throw new Error(result.error ?? "Unable to publish AI.");
      }

      onClose();
      router.push(`/market/${result.slug}`);
    } catch (publishError) {
      setError(publishError instanceof Error ? publishError.message : "Unable to publish AI.");
    } finally {
      setIsPublishing(false);
    }
  };

  const goToNextStep = () => {
    if (step === 0 && !name && inferredName) {
      setName(inferredName);
    }

    setStep((currentStep) => Math.min(steps.length - 1, currentStep + 1));
  };

  const showExampleGoal = () => {
    if (exampleAnimationPhase !== "idle") {
      return;
    }

    const nextExample = exampleGoals[exampleIndex];

    setShuffleAnimationCount((currentCount) => currentCount + 1);
    setExampleAnimationPhase("out");

    window.setTimeout(() => {
      setGoal(nextExample);
      setExampleIndex((currentIndex) => (currentIndex + 1) % exampleGoals.length);
      setExampleAnimationPhase("in");

      window.requestAnimationFrame(() => {
        goalInputRef.current?.focus({ preventScroll: true });
        goalInputRef.current?.setSelectionRange(nextExample.length, nextExample.length);
        window.setTimeout(() => setExampleAnimationPhase("idle"), 20);
      });
    }, 130);
  };

  return (
    <ModalShell isVisible={isVisible} onClose={onClose}>
      <div className="flex items-center justify-between px-4 pb-0 pt-3 sm:px-6">
        <p className="text-base font-[650] text-zinc-950">Create AI</p>
        <button
          aria-label="Close create AI modal"
          className="grid h-8 w-8 place-items-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-950"
          onClick={onClose}
          type="button"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <>
        <div className="overflow-y-auto px-4 pb-2 pt-1 sm:px-6">
            {step === 0 ? (
              <div className="flex items-start gap-3">
                <div
                  aria-label={creatorName}
                  className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-zinc-950 text-sm font-[650] text-white shadow-sm shadow-black/[0.08] ring-1 ring-black/[0.06]"
                  title={creatorName}
                >
                  {creatorInitial}
                </div>
                <textarea
                  autoFocus
                  className={`min-h-[116px] w-full resize-none bg-transparent pr-2 text-base font-[440] leading-7 text-zinc-950 caret-zinc-950 outline-none transition duration-150 placeholder:text-zinc-400 sm:min-h-[132px] ${
                    exampleAnimationPhase === "out"
                      ? "-translate-y-1 opacity-0"
                      : exampleAnimationPhase === "in"
                        ? "translate-y-1 opacity-0"
                        : "translate-y-0 opacity-100"
                  }`}
                  maxLength={goalCharacterLimit}
                  onChange={(event) => setGoal(event.target.value)}
                  placeholder="Describe the job, the magic moment, and what someone should get back after they tap Start."
                  ref={goalInputRef}
                  value={goal}
                />
              </div>
            ) : null}

            {step === 1 ? (
              <div>
                <h2 className="text-[30px] font-[680] leading-tight tracking-normal text-zinc-950">
                  Add sources or links
                </h2>
                <p className="mt-2 max-w-xl text-sm font-[440] leading-6 text-zinc-500">
                  Add anything the AI should treat as useful context. This can be links, docs, notes, or datasets.
                </p>
                <div className="mt-6 flex gap-2">
                  <div className="relative flex-1">
                    <Link2 className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      className={textInputClass("h-12 pl-11")}
                      onChange={(event) => setSourceInput(event.target.value)}
                      onKeyDown={handleSourceKeyDown}
                      placeholder="Paste a link, document name, or dataset note"
                      ref={sourceInputRef}
                      value={sourceInput}
                    />
                  </div>
                  <button
                    className="grid h-12 w-12 place-items-center rounded-full bg-zinc-950 text-white transition hover:bg-zinc-800 disabled:opacity-40"
                    disabled={!sourceInput.trim()}
                    onClick={addSource}
                    type="button"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
                <div className="mt-4 space-y-2">
                  {sources.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#e3e5eb] px-4 py-5 text-sm font-[440] text-zinc-400">
                      No sources attached yet. You can skip this for AIs that do not need outside context.
                    </div>
                  ) : (
                    sources.map((source) => (
                      <div
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[#e3e5eb] px-4 py-3"
                        key={source}
                      >
                        <p className="truncate text-sm font-[440] text-zinc-600">{source}</p>
                        <button
                          aria-label={`Remove ${source}`}
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-950"
                          onClick={() => setSources((currentSources) => currentSources.filter((item) => item !== source))}
                          type="button"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
                <textarea
                  className={textInputClass("mt-4 min-h-24 resize-none py-3 leading-6")}
                  onChange={(event) => setSourceNotes(event.target.value)}
                  placeholder="Optional: add source instructions, constraints, or context."
                  value={sourceNotes}
                />
              </div>
            ) : null}

            {step === 2 ? (
              <div>
                <h2 className="text-[30px] font-[680] leading-tight tracking-normal text-zinc-950">Package the AI</h2>
                <p className="mt-2 max-w-xl text-sm font-[440] leading-6 text-zinc-500">
                  Give it a name, a short description, and a visual identity for the marketplace.
                </p>
                <div className="mt-6 grid gap-5 sm:grid-cols-[120px_1fr]">
                  <label className="flex h-[120px] cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed border-[#dfe2e8] bg-[#fafafa] text-center transition hover:border-zinc-300">
                    <input accept="image/*" className="sr-only" onChange={handlePhotoChange} type="file" />
                    <ImagePlus className="h-6 w-6 text-zinc-400" />
                    <span className="mt-2 px-3 text-xs font-[560] text-zinc-400">
                      {photoName ? photoName : "Attach photo"}
                    </span>
                  </label>
                  <div className="space-y-4">
                    <label className="block">
                      <span className="text-sm font-[620] text-zinc-950">AI title</span>
                      <input
                        className={textInputClass("mt-2 h-12")}
                        maxLength={90}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Last-minute restaurant hunter"
                        ref={nameInputRef}
                        value={name}
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-[620] text-zinc-950">Description</span>
                      <textarea
                        className={textInputClass("mt-2 min-h-24 resize-none py-3 leading-6")}
                        maxLength={280}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="Get a specific outcome people understand immediately."
                        value={description}
                      />
                    </label>
                  </div>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_160px_110px]">
                  <label className="block">
                    <span className="text-sm font-[620] text-zinc-950">Category</span>
                    <select
                      className={textInputClass("mt-2 h-12")}
                      onChange={(event) => setCategory(event.target.value)}
                      value={category}
                    >
                      {categoryOptions.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-sm font-[620] text-zinc-950">Starting price</span>
                    <input
                      className={textInputClass("mt-2 h-12")}
                      onChange={(event) => setPrice(event.target.value)}
                      placeholder="$5.00"
                      value={price}
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-[620] text-zinc-950">Emoji</span>
                    <input
                      className={textInputClass("mt-2 h-12 text-center text-xl")}
                      maxLength={4}
                      onChange={(event) => setEmoji(event.target.value)}
                      value={emoji}
                    />
                  </label>
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div>
                <h2 className="text-[30px] font-[680] leading-tight tracking-normal text-zinc-950">
                  Preview before publishing
                </h2>
                <p className="mt-2 max-w-xl text-sm font-[440] leading-6 text-zinc-500">
                  This is the first draft users will see in the marketplace.
                </p>
                <div className="mt-6 rounded-3xl border border-[#e6e8ee] bg-white p-4 shadow-md shadow-black/[0.04]">
                  <div className="flex items-start gap-3">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[#e9e8e3] bg-[#fafafa] text-xl">
                      {emoji || "✨"}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-lg font-[650] text-zinc-950">{name || "Untitled AI"}</p>
                        <span className="rounded-full bg-[#f4f5f7] px-2.5 py-1 text-xs font-[560] text-zinc-500">
                          {category}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-[440] leading-6 text-zinc-500">
                        {description || "Add a description so people know what outcome this AI produces."}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 rounded-2xl bg-[#fafafa] p-4">
                    <p className="text-xs font-[650] uppercase tracking-[0.12em] text-zinc-400">First instruction</p>
                    <p className="mt-2 text-sm font-[440] leading-6 text-zinc-600">{goal}</p>
                  </div>
                  {sources.length > 0 || sourceNotes ? (
                    <div className="mt-3 rounded-2xl border border-[#eceef3] p-4">
                      <p className="text-xs font-[650] uppercase tracking-[0.12em] text-zinc-400">Source context</p>
                      {sources.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {sources.map((source) => (
                            <span
                              className="max-w-full truncate rounded-full bg-[#f4f5f7] px-3 py-1 text-xs font-[560] text-zinc-500"
                              key={source}
                            >
                              {source}
                            </span>
                          ))}
                        </div>
                      ) : null}
                      {sourceNotes ? <p className="mt-3 text-sm font-[440] leading-6 text-zinc-500">{sourceNotes}</p> : null}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
        </div>

        <div className="flex items-center justify-between gap-3 px-3 py-3">
            {step > 0 ? (
              <button
                className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-[600] text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-40"
                disabled={isPublishing}
                onClick={() => setStep((currentStep) => Math.max(0, currentStep - 1))}
                type="button"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            ) : (
              <button
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e2e4e8] bg-white px-4 text-sm font-[600] text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50"
                onClick={showExampleGoal}
                type="button"
              >
                <Dices
                  className={`h-4 w-4 ${shuffleAnimationCount > 0 ? "shuffle-dice-roll" : ""}`}
                  key={shuffleAnimationCount}
                />
                Shuffle
              </button>
            )}
            <div className="min-w-0 flex-1 text-center text-xs font-[500] text-red-500">{error}</div>
            <div className="flex shrink-0 items-center gap-3">
              {step === 0 ? (
                <CharacterProgress
                  current={goal.length}
                  limit={goalCharacterLimit}
                  progress={goalCharacterProgress}
                />
              ) : null}
              {step < steps.length - 1 ? (
                <button
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-sm font-[600] text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                  disabled={!canContinue}
                  onClick={goToNextStep}
                  type="button"
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-blue-600 px-5 text-sm font-[650] text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-500 disabled:cursor-wait disabled:opacity-60"
                  disabled={isPublishing}
                  onClick={publishAi}
                  type="button"
                >
                  {isPublishing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      Publish AI
                    </>
                  )}
                </button>
              )}
            </div>
        </div>
      </>
    </ModalShell>
  );
}

export function CreateAiModal({ onOpenChange, open }: CreateAiModalProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(open);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let openFrame = 0;
    let visibleFrame = 0;

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (open) {
      openFrame = window.requestAnimationFrame(() => {
        setShouldRender(true);
        visibleFrame = window.requestAnimationFrame(() => setIsVisible(true));
      });

      return () => {
        window.cancelAnimationFrame(openFrame);
        window.cancelAnimationFrame(visibleFrame);
      };
    }

    openFrame = window.requestAnimationFrame(() => {
      setIsVisible(false);
      closeTimerRef.current = window.setTimeout(() => {
        setShouldRender(false);
        closeTimerRef.current = null;
      }, 360);
    });

    return () => {
      window.cancelAnimationFrame(openFrame);
      window.cancelAnimationFrame(visibleFrame);

      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [open]);

  const closeModal = () => {
    setIsVisible(false);

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }

    closeTimerRef.current = window.setTimeout(() => {
      setShouldRender(false);
      closeTimerRef.current = null;
      onOpenChange(false);
    }, 360);
  };

  if (!shouldRender) {
    return null;
  }

  if (!isPrivyConfigured) {
    return <DisabledCreateModal isVisible={isVisible} onClose={closeModal} />;
  }

  return <CreateAiModalContent isVisible={isVisible} onClose={closeModal} />;
}
