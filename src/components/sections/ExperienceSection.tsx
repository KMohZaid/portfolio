"use client";

import { motion, useInView } from "framer-motion";
import { ArrowRight, BookOpenText, GitCommit, Rocket } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { journeyChapters } from "@/lib/story";

export const ExperienceSection = () => {
	const ref = useRef(null);
	const isInView = useInView(ref, { once: true, margin: "-100px" });

	return (
		<section id="experience" className="py-20" ref={ref}>
			<motion.div
				initial={{ opacity: 0 }}
				animate={isInView ? { opacity: 1 } : { opacity: 0 }}
				transition={{ duration: 0.6 }}
				className="max-w-6xl mx-auto px-6"
			>
				{/* Section Header */}
				<div className="mb-8">
					<div className="flex items-center gap-4 mb-4">
						<span className="font-mono text-primary text-sm">02.</span>
						<h2 className="font-mono text-2xl md:text-3xl font-bold text-foreground">
							My Journey
						</h2>
						<div className="flex-1 h-px bg-border" />
					</div>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<p className="text-muted-foreground font-mono text-sm">
							<span className="text-terminal-green">$</span> git log --oneline
							journey
						</p>
						<Link
							href="/story#journey"
							className="group inline-flex items-center gap-1.5 font-mono text-xs text-primary transition-colors hover:underline sm:text-sm"
						>
							<span>Full detailed journey</span>
							<ArrowRight
								size={15}
								className="transition-transform group-hover:translate-x-1"
							/>
						</Link>
					</div>
				</div>

				{/* Still Improving Notice */}
				<motion.div
					initial={{ opacity: 0, y: 14 }}
					animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
					transition={{ duration: 0.45 }}
					className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/[0.08] px-4 py-3"
				>
					<div className="flex items-center gap-3">
						<Rocket size={18} className="shrink-0 text-primary" />
						<p className="text-sm text-muted-foreground">
							<span className="font-medium text-primary">Still improving!</span>{" "}
							Quick timeline below — full story &amp; detailed highlights live on
							a dedicated page.
						</p>
					</div>
					<Link
						href="/story#journey"
						className="group inline-flex items-center gap-1.5 rounded-lg border border-primary/35 bg-card/80 px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:border-primary hover:text-primary"
					>
						<BookOpenText size={13} className="text-primary" />
						<span>Open full story</span>
						<ArrowRight
							size={12}
							className="transition-transform group-hover:translate-x-0.5"
						/>
					</Link>
				</motion.div>

				{/* Compact Resume-Focused Timeline */}
				<div className="relative">
					<div className="absolute bottom-2 left-[11px] top-2 w-0.5 bg-border" />

					<div className="space-y-5">
						{journeyChapters.map((item, index) => (
							<motion.div
								key={item.id}
								initial={{ opacity: 0, x: -16 }}
								animate={
									isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -16 }
								}
								transition={{ duration: 0.4, delay: index * 0.06 }}
								className="relative pl-9"
							>
								<div className="absolute left-0 top-1.5">
									<div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-primary bg-card">
										<GitCommit size={12} className="text-primary" />
									</div>
								</div>

								<div className="rounded-xl border border-border/80 bg-card/70 px-4 py-3.5 transition-colors hover:border-primary/40 sm:px-5">
									<div className="flex flex-wrap items-center justify-between gap-2">
										<div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
											<span className="font-mono text-xs text-primary">
												{item.date}
											</span>
											<h3 className="font-mono text-sm font-semibold text-foreground sm:text-base">
												{item.title}
											</h3>
										</div>
										<span className="rounded-full border border-border bg-secondary/60 px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground">
											{item.badge}
										</span>
									</div>
									<p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
										{item.compactSummary}
									</p>
								</div>
							</motion.div>
						))}
					</div>
				</div>

				{/* Optional Footer Link to Full Backstory & Journey */}
				<div className="mt-8 flex justify-center">
					<Link
						href="/story#journey"
						className="group inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 font-mono text-xs text-muted-foreground transition-all hover:border-primary/60 hover:text-primary"
					>
						<BookOpenText size={14} className="text-primary" />
						<span>Read full backstory &amp; detailed journey</span>
						<ArrowRight
							size={13}
							className="transition-transform group-hover:translate-x-1"
						/>
					</Link>
				</div>
			</motion.div>
		</section>
	);
};
