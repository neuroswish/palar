import { createClient } from "@supabase/supabase-js";

import { getSupabaseConfig } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/types";

const supabaseReadTimeoutMs = Number(process.env.SUPABASE_READ_TIMEOUT_MS ?? 1200);
const supabaseServiceTimeoutMs = Number(process.env.SUPABASE_SERVICE_TIMEOUT_MS ?? 8000);

function createTimeoutFetch(timeoutMs: number) {
  return async function timeoutFetch(input: RequestInfo | URL, init?: RequestInit) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    if (init?.signal) {
      if (init.signal.aborted) {
        controller.abort();
      } else {
        init.signal.addEventListener("abort", () => controller.abort(), { once: true });
      }
    }

    try {
      return await fetch(input, {
        ...init,
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }
  };
}

export function getSupabaseServerClient() {
  const { publishableKey, url } = getSupabaseConfig();

  return createClient<Database>(url, publishableKey, {
    auth: {
      persistSession: false,
    },
    global: {
      fetch: createTimeoutFetch(supabaseReadTimeoutMs),
    },
  });
}

export function getSupabaseServiceClient() {
  const { url } = getSupabaseConfig();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    throw new Error("Supabase service role key is not configured. Set SUPABASE_SERVICE_ROLE_KEY.");
  }

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      persistSession: false,
    },
    global: {
      fetch: createTimeoutFetch(supabaseServiceTimeoutMs),
    },
  });
}
