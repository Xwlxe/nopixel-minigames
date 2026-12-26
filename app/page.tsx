// تمثل الصفحة الرئيسية وتعرض مدخل الأدوات؛ بيانات الروابط والعناصر توجه المستخدم إلى ميزات الموقع.
"use client";

import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import SideAdRail from "@/app/components/SideAdRail";

import { useEffect, useState, useRef } from "react";

import HomeHeroBanners from "./components/HomeHeroBanners";
import Reveal from "./components/Reveal";

// قائمة ألعاب NoPixel 4.0 الثابتة لتجنب إعادة إنشائها مع كل تحديث
const puzzles = [
  {
    href: "/puzzles/thermite",
    img: "/puzzles/thermite.png?v=3",
    title: "Thermite",
    alt: "NoPixel 4.0 Thermite hack minigame — chain-reaction grid puzzle trainer",
    description:
      "Replica of the Thermite hack that is triggered when disabling lasers inside the Maze Bank on NoPixel 4.0",
  },
  {
    href: "/puzzles/roof-running",
    img: "/puzzles/roof-running.png?v=3",
    title: "Roof Running",
    alt: "NoPixel 4.0 Roof Running minigame — colour tile-clearing board puzzle trainer",
    description:
      "Replica of the Roof Running hack that is triggered when robbing AC-Units on NoPixel 4.0",
  },
  {
    href: "/puzzles/laundromat",
    img: "/puzzles/laundromat.png?v=3",
    title: "aundromat",
    alt: "NoPixel 4.0 Laundromat safe hack — rotating colour-match lock trainer",
    description:
      "Replica of the Laundromat hack that is triggered when robbing the safe inside the south-side Laundromat on NoPixel 4.0",
  },
  {
    href: "/puzzles/lockpick",
    img: "/puzzles/lockpick.png?v=3",
    title: "LockPick",
    alt: "NoPixel 4.0 / FiveM lockpick minigame — rotating-ring colour-match lock trainer",
    description:
      "Replica of the LockPick hack that is triggered when lockpicking vehicles, among other things, on NoPixel 4.0",
  },
  {
    href: "/puzzles/repair-kit",
    img: "/puzzles/repair-kit.png?v=3",
    title: "RepairKit",
    alt: "NoPixel 4.0 Repair Kit minigame — stop-the-marker timing bar trainer",
    description:
      "Replica of the RepairKit hack that is triggered when repairing vehicles on NoPixel 4.0",
  },
  {
    href: "/puzzles/word-memory",
    img: "/puzzles/word-memory.png?v=3",
    title: "Word Memory",
    alt: "NoPixel 4.0 Word Memory hack — seen-it-before word recognition trainer",
    description:
      "Replica of the Word Memory hack that is triggered when hacking the Maze Bank on NoPixel 4.0",
  },
  {
    href: "/puzzles/chopping",
    img: "/puzzles/chopping.png?v=3",
    title: "Chopping",
    alt: "NoPixel 4.0 Chopping minigame — QWERASD letter-sequence typing trainer",
    description:
      "Replica of the Chopping hack that is triggered when chopping vehicles on NoPixel 4.0",
  },
  {
    href: "/puzzles/pincracker",
    img: "/puzzles/pincracker.png?v=3",
    title: "PinCracker",
    alt: "NoPixel 4.0 PinCracker hack — Mastermind-style PIN deduction puzzle trainer",
    description:
      "Replica of the PinCracker hack that is triggered when hacking the Maze Bank on NoPixel 4.0",
  },
  {
    href: "/puzzles/safe-frequency",
    img: "/puzzles/safe-frequency.svg",
    title: "Safe — Frequency",
    alt: "Safe Frequency waveform matching practice game",
    description: "Tune a live signal to the target waveform with arrow-key controls",
  },
  {
    href: "/puzzles/safe-bypass",
    img: "/puzzles/safe-bypass.svg",
    title: "Safe — Bypass",
    alt: "Safe Bypass timed letter reaction practice game",
    description: "Press six prompted letters before each two-second lock timer closes",
  },
  {
    href: "/puzzles/register-pattern",
    img: "/puzzles/register-pattern.svg",
    title: "Register — Pattern",
    alt: "Register Pattern memory practice game with a four-by-four grid",
    description: "Memorize and repeat three increasingly difficult grid patterns",
  },
  {
    href: "/puzzles/alarm-code-dump",
    img: "/puzzles/alarm-code-dump.svg",
    title: "Alarm — Code Dump",
    alt: "Alarm Code Dump seven-character memory practice game",
    description: "Memorize and type three seven-character access codes against the clock",
  },
  {
    href: "/puzzles/smoke-crack",
    img: "/puzzles/smoke-crack.svg",
    title: "SmokeCrack",
    alt: "SmokeCrack timed alphanumeric sequence practice minigame",
    description:
      "Practice the timed sequence challenge with three difficulty profiles in a browser-only simulation",
  },
] as const;

export default function Home() {
  // حالات الواجهة ومراجع عناصر الخلفية للحركة أثناء التمرير
  const [newsAlert, setNewsAlert] = useState(false);
  const [showRevampNotice, setShowRevampNotice] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const hasLoadedRef = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  // إظهار أيقونة المعلومات وتحديث حالة الزيارة في التخزين المحلي
  useEffect(() => {
    const infoIcon = document.getElementById("info-icon");
    infoIcon?.classList.remove("hidden");

    const hasSeenRevamp = localStorage.getItem("hasSeenRevampNotice");
    if (!hasSeenRevamp) {
      setShowRevampNotice(true);
    }

    sessionStorage.setItem("homePageVisited", "true");
    hasLoadedRef.current = true;
  }, []);

  // تأثير بارالاكس خفيف للشبكة والإضاءة عند التمرير
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (gridRef.current)
          gridRef.current.style.transform = `translate3d(0, ${y * 0.15}px, 0)`;
        if (glowRef.current)
          glowRef.current.style.transform = `translate3d(0, ${y * 0.28}px, 0)`;
        raf = 0;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <main className="relative flex min-h-screen flex-col items-center bg-[#030508] text-slate-100 overflow-x-hidden">
      <SideAdRail contentHalfWidth={576} />

      {/* بيانات SEO المهيكلة للتطبيق */}
      <Script
        id="structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "NoPixel Hacking Simulator",
            description:
              "Free practice simulator for NoPixel 4.0 GTA RP minigames including Thermite, Lockpick, Laundromat, Roof Running, Word Memory, SmokeCrack, and more.",
            url: "https://nphacks.net",
            applicationCategory: "GameApplication",
            operatingSystem: "Web Browser",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
            screenshot: "https://nphacks.net/opengraph-image",
            featureList: [
              "Thermite Hacking Practice",
              "Lockpick Training",
              "Laundromat Puzzle Simulator",
              "Roof Running Challenge",
              "Word Memory Game",
              "PinCracker Practice",
              "Chopping Minigame",
              "RepairKit Simulator",
              "SmokeCrack Sequence Practice",
              "Global Leaderboards",
              "Progress Tracking",
            ],
            browserRequirements: "Requires JavaScript. Requires HTML5.",
            softwareVersion: "4.0",
            author: {
              "@type": "Organization",
              name: "NoPixel Minigames",
            },
          }),
        }}
      />

      {/* شبكة مربعات خلفية خفيفة جداً بنفس أسلوب الثيم */}
      <div
        ref={gridRef}
        className="fixed inset-0 opacity-100 pointer-events-none will-change-transform"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(148, 163, 184, 0.045) 1px, transparent 1px),
              linear-gradient(90deg, rgba(148, 163, 184, 0.045) 1px, transparent 1px)
            `,
            backgroundSize: "48px 48px",
            willChange: "auto",
          }}
        />
      </div>

      {/* إضاءة خلفية زرقاء خفيفة جداً */}
      <div
        ref={glowRef}
        className="fixed inset-0 overflow-hidden pointer-events-none opacity-35 will-change-transform"
        aria-hidden="true"
      >
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl" />
      </div>
       <Link
            href="https://main-interface.vercel.app/"
            className="flex items-center gap-2 bg-[#0B1528]/90 hover:bg-[#112240] border border-[#1E3A8A] hover:border-[#38BDF8] px-3.5 py-1.5 rounded-full text-slate-200 hover:text-[#38BDF8] transition-colors"
          >
            <span> ← Back to Main </span>
          </Link>
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* قسم العنوان الرئيسي */}
        <header className="relative pt-16 pb-6 px-2 sm:px-4">
          <div className="relative flex flex-col sm:flex-row items-center sm:items-start justify-center gap-2 sm:gap-4">
            <h1 className="relative group cursor-pointer text-center sm:text-left">
              <span className="sr-only">
                NoPixel 4.0 Minigames &amp; Hacks — Free Practice Trainer
              </span>
              <span
                aria-hidden="true"
                className="inline-block text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black bg-clip-text text-transparent transition-transform duration-500 group-hover:translate-x-2 animate-gradient-flow"
                style={{
                  fontFamily: "var(--font-orbitron)",
                  letterSpacing: "0.05em",
                  backgroundImage:
                    "linear-gradient(90deg, #38BDF8, #60A5FA, #93C5FD, #38BDF8)",
                  backgroundSize: "200% 100%",
                }}
              >
                NOPIXEL
              </span>
            </h1>

            <div className="relative cursor-pointer -ml-2 -mt-4 sm:-ml-2 sm:mt-2">
              <span
                className="inline-block text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white"
                style={{
                  fontFamily: "var(--font-rajdhani)",
                  fontWeight: 700,
                }}
              >
                4.0
              </span>
            </div>
          </div>

          <div className="relative mt-2 sm:mt-4 ml-4 sm:ml-8 cursor-pointer w-fit">
            <span
              className="inline-block text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-slate-400"
              style={{
                fontFamily: "var(--font-caveat)",
                fontWeight: 600,
                transformOrigin: "left center",
                transform: "rotate(-3deg)",
              }}
            >
              Hacking Simulator
            </span>
          </div>
        </header>

        {/* بنرات التحدي اليومي */}
        <HomeHeroBanners />

        {/* شبكة بطاقات الميني قيمز الثماني */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full pb-8">
          {puzzles.map((puzzle, index) => (
            <Reveal
              key={puzzle.href}
              delay={(index % 4) * 70}
              className="flex h-full"
            >
              <Link href={puzzle.href} className="group flex h-full w-full">
                <div
                  className="relative overflow-hidden rounded-2xl bg-[#070E1D]/95 border border-[#132954] hover:border-[#2563EB] transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-blue-950/50 hover:-translate-y-1 w-full"
                  style={{
                    minHeight: "320px",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  {/* زوايا زخرفية وخط علوي */}
                  <div className="absolute top-0 left-0 w-6 h-6 border-t border-l border-[#2563EB]/25 group-hover:border-[#38BDF8]/80 transition-colors duration-300" />
                  <div className="absolute top-0 right-0 w-6 h-6 border-t border-r border-[#2563EB]/25 group-hover:border-[#38BDF8]/80 transition-colors duration-300" />
                  <div className="absolute bottom-0 left-0 w-6 h-6 border-b border-l border-[#2563EB]/25 group-hover:border-[#38BDF8]/80 transition-colors duration-300" />
                  <div className="absolute bottom-0 right-0 w-6 h-6 border-b border-r border-[#2563EB]/25 group-hover:border-[#38BDF8]/80 transition-colors duration-300" />
                  <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-[#2563EB]/30 to-transparent group-hover:via-[#38BDF8]/60 transition-colors duration-300" />

                  {/* صورة الميني قيم مع توهج خلفي */}
                  <div className="h-44 relative flex-shrink-0 p-4 pb-2">
                    <div
                      aria-hidden="true"
                      className="absolute inset-4 rounded-xl bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.14),transparent_70%)] opacity-60 group-hover:opacity-100 transition-opacity duration-500"
                    />
                    <Image
                      src={puzzle.img}
                      alt={puzzle.alt}
                      width={400}
                      height={225}
                      priority={index < 4}
                      loading={index < 4 ? "eager" : "lazy"}
                      className="relative w-full h-full object-contain transition-all duration-500 ease-out [filter:drop-shadow(0_6px_14px_rgba(0,0,0,0.55))] group-hover:[filter:drop-shadow(0_14px_28px_rgba(37,99,235,0.28))_drop-shadow(0_6px_14px_rgba(0,0,0,0.45))] group-hover:-translate-y-1 group-hover:[transform:translateY(-4px)_perspective(800px)_rotateX(4deg)]"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  </div>

                  {/* عنوان اللعبة والوصف وزر التشغيل */}
                  <div className="p-3 space-y-1 flex flex-col flex-grow">
                    <div className="relative pb-0.5">
                      <h3 className="text-lg font-bold text-slate-100 group-hover:text-[#60A5FA] transition-colors duration-300 font-mono tracking-wide">
                        {puzzle.title}
                      </h3>
                      <div className="absolute bottom-0 left-0 h-px w-0 group-hover:w-full bg-gradient-to-r from-[#38BDF8] to-transparent transition-all duration-300" />
                    </div>

                    <p className="text-slate-400 text-xs leading-snug group-hover:text-slate-300 transition-colors duration-300 flex-grow">
                      {puzzle.description}
                    </p>

                    <div className="flex items-center justify-between pt-0.5">
                      <span className="inline-flex items-center text-[#60A5FA] text-xs font-mono font-semibold group-hover:text-[#93C5FD] tracking-wider">
                        <span className="mr-1.5 text-[#38BDF8]/80 text-sm">›</span>
                        LAUNCH
                        <svg
                          className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform duration-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M13 7l5 5m0 0l-5 5m5-5H6"
                          />
                        </svg>
                      </span>

                      <div className="flex gap-1 items-center">
                        <div className="w-1 h-1 bg-[#38BDF8] rounded-full opacity-60" />
                        <div className="w-1 h-1 bg-[#38BDF8] rounded-full opacity-80" />
                        <div className="w-1 h-1 bg-[#38BDF8] rounded-full animate-pulse" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </main>
  );
}
