import Link from "next/link";
import { Plus } from "lucide-react";

type PrimaryNavProps = {
  active?: "markets" | "create";
  onCreateClick?: () => void;
};

export function PrimaryNav({ active, onCreateClick }: PrimaryNavProps) {
  const linkClass = (item: "markets" | "create") =>
    `text-sm font-[560] transition hover:text-zinc-950 ${
      active === item ? "text-zinc-950" : "text-zinc-400"
    }`;

  return (
    <nav aria-label="Primary" className="flex items-center gap-4">
      <Link className={linkClass("markets")} href="/">
        Markets
      </Link>
      {onCreateClick ? (
        <button
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-blue-600 px-3 text-sm font-[650] text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-500"
          onClick={onCreateClick}
          type="button"
        >
          <Plus className="h-4 w-4" />
          Create
        </button>
      ) : (
        <Link className={linkClass("create")} href="/create">
          Create
        </Link>
      )}
    </nav>
  );
}
