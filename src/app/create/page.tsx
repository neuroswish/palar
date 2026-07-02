import type { Metadata } from "next";

import { CreateAiPage } from "@/components/create-ai-page";

export const metadata: Metadata = {
  title: "Create AI | Ares",
  description: "Create an AI on Ares.",
};

export default function CreatePage() {
  return <CreateAiPage />;
}
