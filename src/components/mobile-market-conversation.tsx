"use client";

import { useState } from "react";
import { ArrowUp, ImageIcon, MessageCircle, Paperclip, Smile } from "lucide-react";

import type { Market } from "@/lib/markets";

export type MobileChatMessage = {
  side: "ai" | "user";
  text: string;
};

export type MobileCommentPreview = {
  author: string;
  text: string;
  time: string;
};

type MobileMarketConversationProps = {
  comments: MobileCommentPreview[];
  market: Market;
  messages: MobileChatMessage[];
};

function MobileMessageBubble({ message }: { message: MobileChatMessage }) {
  if (message.side === "user") {
    return (
      <div className="ml-auto mr-1 max-w-2xl rounded-full bg-zinc-950 px-6 py-4 text-white">
        <p className="text-sm font-[440] leading-6 text-white/85">{message.text}</p>
      </div>
    );
  }

  return (
    <div className="ml-1 max-w-3xl px-0 py-1">
      <p className="text-base font-[430] leading-7 text-zinc-950">{message.text}</p>
    </div>
  );
}

function MobileDraftOutputPreview({ market }: { market: Market }) {
  return (
    <div className="max-w-3xl rounded-2xl border border-[#eef0f4] bg-white p-4 shadow-[0_1px_2px_rgba(17,24,39,0.03)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-zinc-950">Draft output preview</p>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-500">
          ready after start
        </span>
      </div>
      <ul className="mt-3 space-y-2 text-sm font-[430] leading-6 text-zinc-500">
        {market.deliverables.map((item) => (
          <li key={item} className="flex gap-3">
            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-zinc-300" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MobilePromptInput({ market }: { market: Market }) {
  return (
    <div className="flex min-h-14 items-center gap-3 rounded-full border border-[#e2e5eb] bg-white px-4 py-2 shadow-[0_8px_18px_rgba(17,24,39,0.06)]">
      <Paperclip className="h-5 w-5 shrink-0 text-zinc-400" strokeWidth={1.8} />
      <input
        aria-label={`Ask ${market.name} a follow-up`}
        className="min-w-0 flex-1 bg-transparent text-base text-zinc-950 outline-none placeholder:text-zinc-400"
        placeholder={`Ask ${market.name} a follow-up...`}
        type="text"
      />
      <button
        aria-label="Send prompt"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-zinc-950 text-white transition hover:bg-zinc-800"
        type="button"
      >
        <ArrowUp className="h-5 w-5" strokeWidth={2} />
      </button>
    </div>
  );
}

function MobileConversationPane({
  market,
  messages,
}: {
  market: Market;
  messages: MobileChatMessage[];
}) {
  return (
    <div className="flex flex-col gap-5 pb-40">
      <div className="ml-1 max-w-3xl px-0 py-1">
        <p className="text-base font-[430] leading-7 text-zinc-950">
          Start this market and I will gather the right inputs, run the AI, and show the output here.
        </p>
      </div>

      <div className="ml-auto mr-1 max-w-2xl rounded-full bg-zinc-950 px-6 py-4 text-white">
        <p className="text-sm font-[440] leading-6 text-white/85">{market.examples[0]}</p>
      </div>

      {messages.slice(0, 2).map((message) => (
        <MobileMessageBubble key={message.text} message={message} />
      ))}

      <MobileDraftOutputPreview market={market} />

      {messages.slice(2).map((message) => (
        <MobileMessageBubble key={message.text} message={message} />
      ))}
    </div>
  );
}

function MobileCommentsPane({ comments }: { comments: MobileCommentPreview[] }) {
  return (
    <div className="pb-40">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-xl font-[520] leading-8">
        <button className="text-zinc-950" type="button">
          Comments ({comments.length})
        </button>
        <button className="text-zinc-400 transition hover:text-zinc-600" type="button">
          Activity
        </button>
      </div>

      <div className="mt-5 flex h-14 items-center gap-2 rounded-full border border-[#e2e5eb] bg-white px-4 shadow-[0_1px_2px_rgba(17,24,39,0.03)]">
        <input
          aria-label="Add a comment"
          className="min-w-0 flex-1 bg-transparent text-sm text-zinc-950 outline-none placeholder:text-zinc-400"
          placeholder="Add a comment..."
          type="text"
        />
        <button aria-label="Add emoji" className="grid h-9 w-9 place-items-center text-zinc-500" type="button">
          <Smile className="h-5 w-5" strokeWidth={1.8} />
        </button>
        <button aria-label="Add image" className="grid h-9 w-9 place-items-center text-zinc-500" type="button">
          <ImageIcon className="h-5 w-5" strokeWidth={1.8} />
        </button>
        <button className="h-10 rounded-full bg-[#91a7ff] px-5 text-sm font-semibold text-white" type="button">
          Post
        </button>
      </div>

      <div className="mt-6 space-y-5">
        {comments.map((comment) => (
          <div key={`${comment.author}-${comment.time}`} className="flex gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-100 to-blue-200 text-sm font-semibold text-white">
              {comment.author.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <p className="text-sm font-semibold text-zinc-950">{comment.author}</p>
                <p className="text-xs text-zinc-400">{comment.time}</p>
              </div>
              <p className="mt-1 text-sm font-[430] leading-6 text-zinc-600">{comment.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MobileMarketConversation({
  comments,
  market,
  messages,
}: MobileMarketConversationProps) {
  const [showComments, setShowComments] = useState(false);

  return (
    <section className="relative mt-8 md:hidden">
      <div className="relative overflow-hidden">
        <div
          className={
            showComments
              ? "pointer-events-none absolute inset-x-0 top-0 -translate-x-8 opacity-0 transition-all duration-300 ease-out"
              : "relative translate-x-0 opacity-100 transition-all duration-300 ease-out"
          }
        >
          <MobileConversationPane market={market} messages={messages} />
        </div>
        <div
          className={
            showComments
              ? "relative translate-x-0 opacity-100 transition-all duration-300 ease-out"
              : "pointer-events-none absolute inset-x-0 top-0 translate-x-8 opacity-0 transition-all duration-300 ease-out"
          }
        >
          <MobileCommentsPane comments={comments} />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-white via-white to-white/0 px-4 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-9 md:hidden">
        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <MobilePromptInput market={market} />
          </div>
          <button
            aria-label={showComments ? "Show conversation" : "Show comments"}
            aria-pressed={showComments}
            className={[
              "grid h-14 w-14 shrink-0 place-items-center rounded-full border shadow-[0_8px_16px_rgba(0,0,0,0.06)] transition",
              showComments
                ? "border-blue-100 bg-blue-50 text-blue-600"
                : "border-[#e7e9ef] bg-white text-zinc-950",
            ].join(" ")}
            onClick={() => setShowComments((value) => !value)}
            type="button"
          >
            <MessageCircle className="h-5 w-5" strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </section>
  );
}
