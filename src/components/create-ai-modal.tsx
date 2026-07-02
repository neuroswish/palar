"use client";

import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { usePrivy } from "@privy-io/react-auth";
import {
  ArrowLeft,
  ArrowRight,
  Check,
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

function ModalShell({
  children,
  onClose,
}: {
  children: ReactNode;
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 px-3 py-4 backdrop-blur-sm">
      <div
        aria-modal="true"
        className="flex max-h-[calc(100vh-2rem)] w-full max-w-[760px] flex-col overflow-hidden rounded-[28px] border border-white/10 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.22)]"
        role="dialog"
      >
        {children}
      </div>
    </div>
  );
}

function DisabledCreateModal({ onClose }: { onClose: () => void }) {
  return (
    <ModalShell onClose={onClose}>
      <div className="flex justify-end px-5 py-3">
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

function CreateAiModalContent({ onClose }: { onClose: () => void }) {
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
  const goalCharacterLimit = 1200;
  const goalCharacterProgress = Math.min(goal.length / goalCharacterLimit, 1);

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

  return (
    <ModalShell onClose={onClose}>
      <div className="flex justify-end px-5 py-3">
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
        <div className="min-h-[350px] overflow-y-auto px-5 py-6">
            {step === 0 ? (
              <div>
                <div className="relative">
                  <textarea
                    autoFocus
                    className="w-full min-h-[260px] resize-none bg-transparent pb-10 pr-10 text-base font-[440] leading-7 text-zinc-950 outline-none placeholder:text-zinc-400"
                    maxLength={goalCharacterLimit}
                    onChange={(event) => setGoal(event.target.value)}
                    placeholder={
                      "Describe the job, the magic moment, and what someone should get back after they tap Start.\n\nExample: Help someone book a last-minute table at a great NYC restaurant tonight based on their party size, neighborhood, and budget."
                    }
                    value={goal}
                  />
                  <div
                    aria-label={`${goal.length} of ${goalCharacterLimit} characters used`}
                    className="absolute bottom-1 right-1 grid h-4 w-4 place-items-center rounded-full"
                    style={{
                      background: `conic-gradient(#2563eb ${goalCharacterProgress * 360}deg, #e5e7eb 0deg)`,
                    }}
                    title={`${goal.length}/${goalCharacterLimit} characters`}
                  >
                    <div className="h-2.5 w-2.5 rounded-full bg-white" />
                  </div>
                </div>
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

        <div className="flex items-center justify-between gap-3 px-5 py-4">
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
              <div className="h-10 w-[88px]" />
            )}
            <div className="min-w-0 flex-1 text-center text-xs font-[500] text-red-500">{error}</div>
            {step < steps.length - 1 ? (
              <button
                className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-5 text-sm font-[600] text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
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
      </>
    </ModalShell>
  );
}

export function CreateAiModal({ onOpenChange, open }: CreateAiModalProps) {
  if (!open) {
    return null;
  }

  const closeModal = () => onOpenChange(false);

  if (!isPrivyConfigured) {
    return <DisabledCreateModal onClose={closeModal} />;
  }

  return <CreateAiModalContent onClose={closeModal} />;
}
