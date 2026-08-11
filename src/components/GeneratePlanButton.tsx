"use client";

import { useRouter } from "next/navigation";

export default function GeneratePlanButton() {
  const router = useRouter();

  async function handleGenerate() {
    const res = await fetch("/api/plan/generate", { method: "POST" });
    if (res.ok) {
      router.refresh();
    }
  }

  return (
    <button
      onClick={handleGenerate}
      className="rounded-full bg-[#FF6B5B] px-4 py-2 text-sm font-semibold text-white"
    >
      Generate plan
    </button>
  );
}
