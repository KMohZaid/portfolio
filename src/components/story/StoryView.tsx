"use client";

import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  FolderGit2,
  GitCommit,
  History,
  MessageSquare,
  Rocket,
  Sparkles,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import { journeyChapters } from "@/lib/story";

const quickFacts = [
  { label: "First Spark", value: "Class 6–7 · Office PC" },
  { label: "Started Coding", value: "Lockdown 2020 · C & Python" },
  { label: "Online Alias", value: "Chika Fujiwara" },
  { label: "Daily Driver", value: "Arch Linux & Terminal" },
];

export function StoryView() {
  return (
    <div className="mx-auto max-w-4xl px-6 pb-24 pt-32">
      <Link
        href="/"
        className="inline-flex items-center gap-2 font-mono text-sm text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft size={16} /> Back to portfolio
      </Link>

      {/* Hero Header */}
      <header className="mt-10 border-b border-border pb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 font-mono text-xs text-muted-foreground">
          <Terminal size={14} className="text-terminal-green" />
          <span>
            ~/story <span className="text-terminal-green">$</span> cat backstory.md &amp;&amp; git log --stat
          </span>
        </div>

        <h1 className="mt-5 font-mono text-4xl font-bold tracking-tight md:text-5xl">
          <span className="text-muted-foreground">&gt;</span> Backstory &amp;{" "}
          <span className="text-gradient">Full Journey.</span>
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
          The longer, uncut version behind the resume — how tinkering on a family PC turned into Linux daily-driving, Telegram bots, CTF nights, and studying software engineering in Canada.
        </p>

        {/* Quick Anchor Pills */}
        <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-xs">
          <a
            href="#backstory"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <BookOpenText size={13} className="text-primary" />
            <span>01. Backstory</span>
          </a>
          <a
            href="#journey"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <History size={13} className="text-terminal-green" />
            <span>02. Full Journey ({journeyChapters.length} chapters)</span>
          </a>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <FolderGit2 size={13} className="text-primary" />
            <span>View Projects</span>
          </Link>
        </div>

        {/* Quick Facts Strip */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {quickFacts.map((fact) => (
            <div
              key={fact.label}
              className="rounded-xl border border-border bg-card/70 px-4 py-3"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {fact.label}
              </p>
              <p className="mt-1 font-mono text-xs font-medium text-foreground">
                {fact.value}
              </p>
            </div>
          ))}
        </div>
      </header>

      {/* SECTION 01: FULL BACKSTORY */}
      <section id="backstory" className="mt-14 scroll-mt-28">
        <div className="mb-8 flex items-center gap-3">
          <span className="font-mono text-sm text-primary">01.</span>
          <h2 className="font-mono text-2xl font-bold text-foreground">
            The Backstory
          </h2>
          <div className="h-px flex-1 bg-border" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-6 rounded-2xl border border-border bg-card p-6 leading-relaxed text-muted-foreground sm:p-8"
        >
          <div className="flex items-center gap-2 border-b border-border pb-4 font-mono text-xs text-muted-foreground">
            <Sparkles size={14} className="text-primary" />
            <span>origin-story.md · how it all started</span>
          </div>

          <p>
            Hello! I&apos;m{" "}
            <span className="font-medium text-foreground">KMohZaid</span>, a
            passionate developer who loves building things that live on the
            internet. My fascination with computers started way back in class
            6–7 when I used to play online games on my father&apos;s office PC.
            He taught me how to use a browser, search the web, and find games to
            play. Out of all the games I discovered, I played{" "}
            <a
              href="https://disney.fandom.com/wiki/Transport-inators_of_Doooom!"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Phineas and Ferb: Transport-inators of Doooom!
            </a>{" "}
            the most — a memory I still cherish. Those old browser games are all
            gone now, but I hope to find or run them again someday.
          </p>

          <p>
            My whole family supported me every step of the way. I learned about
            computers from my father, and my family always encouraged me
            whenever I tried to learn something new. I used my mom&apos;s phone
            as a second device to experiment — automating apps, trying control
            tools — and she never once stopped me, even when things could go
            wrong. Once I accidentally messed up the partition settings on my
            dad&apos;s office PC and it wouldn&apos;t boot. Instead of getting
            upset, he calmly said &quot;it&apos;s fine, you can try tomorrow,
            and if not we&apos;ll bring someone and you can learn from
            them.&quot; I already knew the fix from a past incident where a tech
            guy had wiped my PC saying it wasn&apos;t recoverable — this time I
            wanted to prove I could do it myself. Next day, I fixed it using a
            live USB recovery. My knowledge even helped my dad later when he
            found an old hard disk he thought was broken — the partition table
            was simply missing, and I recovered it.
          </p>

          <p>
            Even with all that early interest, I never pursued computers
            formally — I thought I should focus on school first and computing
            would come naturally later. That mindset changed when the 2020
            lockdown gave me the time to finally dive in. I love to use
            anime-based alias names over the internet such as{" "}
            <span className="font-medium text-primary">Chika Fujiwara</span> and
            more. When I&apos;m not writing code, you&apos;ll find me exploring
            new tools, learning from the developer community, or working on
            personal projects that push my boundaries.
          </p>
        </motion.div>
      </section>

      {/* SECTION 02: DETAILED JOURNEY */}
      <section id="journey" className="mt-20 scroll-mt-28">
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <span className="font-mono text-sm text-primary">02.</span>
            <h2 className="font-mono text-2xl font-bold text-foreground">
              Full Journey
            </h2>
            <div className="h-px flex-1 bg-border" />
          </div>
          <p className="font-mono text-xs text-muted-foreground sm:text-sm">
            <span className="text-terminal-green">$</span> git log --graph --stat journey
          </p>
        </div>

        {/* Still Improving Notice */}
        <div className="mb-10 flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/10 p-4">
          <Rocket size={20} className="shrink-0 text-primary" />
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-primary">Still improving!</span>{" "}
            This is just the beginning — constantly learning and growing every
            day.
          </p>
        </div>

        {/* Detailed Timeline */}
        <div className="relative">
          <div className="absolute bottom-2 left-[11px] top-2 w-0.5 bg-border" />

          <div className="space-y-10">
            {journeyChapters.map((item, index) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.2) }}
                className="relative pl-10"
              >
                <div className="absolute left-0 top-1.5">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-primary bg-card">
                    <GitCommit size={12} className="text-primary" />
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs text-primary sm:text-sm">
                      {item.date}
                    </span>
                    <span className="rounded-full border border-border bg-secondary/60 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="mt-2 font-mono text-lg font-semibold text-foreground sm:text-xl">
                    {item.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {item.description}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-border/70 pt-4">
                    {item.highlights.map((highlight, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <span className="mt-0.5 font-mono text-primary">▹</span>
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Next Actions */}
      <section className="mt-16 rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs text-terminal-green">$ next</p>
            <h3 className="mt-1 font-mono text-lg font-bold text-foreground">
              Thanks for reading the full story.
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Check out the projects I&apos;ve shipped or head back to the portfolio.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/projects"
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-mono text-xs font-medium text-white shadow-sm transition-colors hover:bg-primary/90"
            >
              <FolderGit2 size={15} />
              <span>Explore Projects</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/#contact"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/40 px-4 py-2.5 font-mono text-xs text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <MessageSquare size={14} />
              <span>Get in Touch</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
