import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MouseSpotlight } from "@/components/MouseSpotlight";
import { StoryView } from "@/components/story/StoryView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Backstory & Journey | KMohZaid",
  description:
    "The full backstory and engineering journey of KMohZaid — from childhood PC tinkering and Lockdown 2020 coding to Arch Linux, Telegram bots, CTF championships, and Computer Programming in Canada.",
};

export default function StoryPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <MouseSpotlight />
      <Header />
      <main className="relative z-10">
        <StoryView />
      </main>
      <Footer />
    </div>
  );
}
