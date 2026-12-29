import { Footer } from "@/components/Footer";
import { HomeClientWrapper } from "@/components/HomeClientWrapper";
import { MouseSpotlight } from "@/components/MouseSpotlight";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { getSignedInUser, isAdminUser, isAuthConfigured } from "@/lib/blog/auth";
import { listProjects } from "@/lib/projects/store";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { OpenSourceSection } from "@/components/sections/OpenSourceSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
	const [user, projectData] = await Promise.all([
		getSignedInUser(),
		listProjects().catch(() => ({ projects: [], source: "default" as const })),
	]);
	const initialAuthState = {
		signedIn: Boolean(user),
		authenticated: Boolean(isAdminUser(user)),
		authConfigured: isAuthConfigured(),
	};
	return (
		<div className="min-h-screen bg-background text-foreground">
			<MouseSpotlight />

			<HomeClientWrapper initialAuthState={initialAuthState}>
				<main className="relative z-10">
					<HeroSection />
					<AboutSection />
					<ExperienceSection />
					<ProjectsSection projects={projectData.projects} />
					<OpenSourceSection />
					<ContactSection />
					<Footer />
				</main>
			</HomeClientWrapper>
		</div>
	);
}
