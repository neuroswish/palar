import type { Metadata } from "next";

import { CreateAiPage } from "@/components/create-ai-page";

export const metadata: Metadata = {
  title: "Create AI | Swish",
  description: "Create an AI on Swish.",
};

export default function CreatePage() {
  return <CreateAiPage />;
}
