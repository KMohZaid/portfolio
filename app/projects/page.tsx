import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MouseSpotlight } from "@/components/MouseSpotlight";
import { ProjectsShowcase } from "@/components/projects/ProjectsShowcase";
import { listProjects } from "@/lib/projects/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects | KMohZaid",
  description:
    "Released, actively maintained, and upcoming projects — Telegram bots, zero-backend MTProto web utilities, media indexing systems, and developer tools.",
};

export default async function ProjectsPage() {
  let projects: Awaited<ReturnType<typeof listProjects>>["projects"] = [];
  try {
    const data = await listProjects();
    projects = data.projects;
  } catch {
    projects = [];
  }

  return (
    <div className="min-h-screen bg-transparent text-foreground">
      <MouseSpotlight />
      <Header />
      <main className="relative z-10">
        <ProjectsShowcase projects={projects} />
      </main>
      <Footer />
    </div>
  );
}
