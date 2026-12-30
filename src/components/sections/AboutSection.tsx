"use client";

import { motion, useInView } from "framer-motion";
import { ArrowRight, BookOpenText } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import config from "@/config.json";
import { Skills } from "./Skills";

export const AboutSection = () => {
	const ref = useRef(null);
	const isInView = useInView(ref, { once: true, margin: "-100px" });

	const containerVariants = {
		hidden: { opacity: 0 },
		visible: {
			opacity: 1,
			transition: {
				staggerChildren: 0.1,
			},
		},
	};

	const itemVariants = {
		hidden: { opacity: 0, y: 20 },
		visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
	};

	return (
		<section id="about" className="py-24" ref={ref}>
			<motion.div
				variants={containerVariants}
				initial="hidden"
				animate={isInView ? "visible" : "hidden"}
				className="max-w-6xl mx-auto px-6"
			>
				{/* Section Header */}
				<motion.div variants={itemVariants} className="mb-12">
					<div className="flex items-center gap-4 mb-4">
						<span className="font-mono text-primary text-sm">01.</span>
						<h2 className="font-mono text-2xl md:text-3xl font-bold text-foreground">
							About Me
						</h2>
						<div className="flex-1 h-px bg-border" />
					</div>
				</motion.div>

				{/* Compact Resume-Focused About Content */}
				<div className="grid md:grid-cols-5 gap-10 md:items-center mb-16">
					<motion.div
						variants={itemVariants}
						className="md:col-span-3 space-y-5 text-muted-foreground leading-relaxed"
					>
						<p className="text-base leading-relaxed">
							Hello! I&apos;m{" "}
							<span className="text-foreground font-medium">KMohZaid</span>{" "}
							(also known online by anime aliases like{" "}
							<span className="text-primary font-medium">Chika Fujiwara</span>
							), a backend-focused developer who loves building things that live
							on the internet. What started as childhood curiosity tinkering
							with my father&apos;s office PC and troubleshooting systems grew
							into serious programming during the 2020 lockdown — today I study
							Computer Programming in Canada, live inside Linux and the
							terminal, contribute to open source, and build practical bots,
							APIs, and full-stack tools that push my boundaries.
						</p>

						<div className="flex flex-wrap items-center gap-3 pt-1">
							<Link
								href="/story"
								className="group inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 font-mono text-xs font-medium text-foreground transition-all hover:border-primary/60 hover:text-primary"
							>
								<BookOpenText size={14} className="text-primary" />
								<span>Read full backstory</span>
								<ArrowRight
									size={13}
									className="transition-transform group-hover:translate-x-1"
								/>
							</Link>
							<span className="font-mono text-xs text-muted-foreground/75">
								Optional read — or keep scrolling for skills &amp; projects
							</span>
						</div>
					</motion.div>

					{/* Terminal-style About Card */}
					<motion.div variants={itemVariants} className="md:col-span-2">
						<div className="terminal-window">
							<div className="terminal-header">
								<span className="terminal-dot bg-terminal-red" />
								<span className="terminal-dot bg-terminal-yellow" />
								<span className="terminal-dot bg-terminal-green" />
								<span className="ml-2 text-xs text-muted-foreground font-mono">
									about.sh
								</span>
							</div>
							<div className="p-4 font-mono text-xs space-y-2">
								<div>
									<span className="text-terminal-green">$</span>
									<span className="text-muted-foreground ml-2">
										cat profile.json
									</span>
								</div>
								<div className="text-muted-foreground pl-2">
									<div>{"{"}</div>
									<div className="pl-2">
										<span className="text-terminal-green">"name"</span>:{" "}
										<span className="text-terminal-yellow">
											"{config.personal.name}"
										</span>
										,
									</div>
									<div className="pl-2">
										<span className="text-terminal-green">"alias"</span>:{" "}
										<span className="text-terminal-yellow">
											"Chika Fujiwara"
										</span>
										,
									</div>
									<div className="pl-2">
										<span className="text-terminal-green">"focus"</span>:{" "}
										<span className="text-terminal-yellow">
											"Backend & APIs"
										</span>
										,
									</div>
									<div className="pl-2">
										<span className="text-terminal-green">"passion"</span>:{" "}
										<span className="text-terminal-yellow">"Open Source"</span>,
									</div>
									<div className="pl-2">
										<span className="text-terminal-green">"learning"</span>:{" "}
										<span className="text-terminal-purple">true</span>
									</div>
									<div>{"}"}</div>
								</div>
							</div>
						</div>
					</motion.div>
				</div>

				{/* Section Header for Skills */}
				<motion.div variants={itemVariants} className="mb-8">
					<div className="flex items-center gap-4 mb-4">
						<h3 className="font-mono text-xl md:text-2xl font-bold text-foreground">
							Skills
						</h3>
						<div className="flex-1 h-px bg-border" />
					</div>
				</motion.div>

				{/* Skills Component */}
				<Skills />
			</motion.div>
		</section>
	);
};
