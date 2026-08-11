"use client";

import { useRouter } from "next/navigation";
import { Fraunces, Manrope } from "next/font/google";
import Navbar from "@/components/ui/Navbar";
import DarkVeil from "@/components/ui/DarkVeil";
import SplitText from "@/components/ui/SplitText";
import SpecularButton from "@/components/ui/SpecularButton";
import CursorGrid from "@/components/ui/CursorGrid";
import BlurText from "@/components/ui/BlurText";
import FlowingMenu from "@/components/ui/FlowingMenu";
import LogoLoop from "@/components/ui/LogoLoop";
import {
  SiNotion,
  SiGooglecalendar,
  SiObsidian,
  SiDiscord,
  SiSpotify,
  SiGithub,
} from "react-icons/si";

import OptionWheel from "@/components/ui/OptionWheel";
import ScrollVelocity from "@/components/ui/ScrollVelocity";
import BorderGlow from "@/components/ui/BorderGlow";
import { Brain, CalendarRange, Clock } from "lucide-react";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600", "700"],
});
const handleAnimationComplete = () => {
  console.log("Animation completed!");
};

const demoItems = [
  {
    link: "#",
    text: "School & Board Exams",
    image: "/images/school_onboard.jpg",
  },
  {
    link: "#",
    text: "College & Majors",
    image: "/images/college_onboard.jpg",
  },
  {
    link: "#",
    text: "Certifications & General",
    image: "/images/school_onboard.jpg",
  },
];

const techLogos = [
  { node: <SiNotion />, title: "Notion", href: "https://notion.so" },
  { node: <SiGooglecalendar />, title: "Google Calendar", href: "https://calendar.google.com" },
  { node: <SiObsidian />, title: "Obsidian", href: "https://obsidian.md" },
  { node: <SiDiscord />, title: "Discord", href: "https://discord.com" },
  { node: <SiSpotify />, title: "Spotify", href: "https://spotify.com" },
  { node: <SiGithub />, title: "GitHub", href: "https://github.com" },
];

// Alternative with image sources
const imageLogos = [
  {
    src: "/logos/company1.png",
    alt: "Company 1",
    href: "https://company1.com",
  },
  {
    src: "/logos/company2.png",
    alt: "Company 2",
    href: "https://company2.com",
  },
  {
    src: "/logos/company3.png",
    alt: "Company 3",
    href: "https://company3.com",
  },
];

export default function Home() {
  const router = useRouter();

  // Onboarding flowing menu items
  const pathItems = [
    {
      title: "School Prep",
      subtext: "Curated subject guides and checklists for high school exams",
      image: "/images/school_onboard.jpg",
    },
    {
      title: "College Courseware",
      subtext:
        "Major-focused course templates (CS, Med, Engineering) and custom syllabus tools",
      image: "/images/college_onboard.jpg",
    },
    {
      title: "Custom Planner",
      subtext:
        "Tailored schedules for cloud certs, language learning, or professional targets",
      image: "/images/custom_onboard.jpg",
    },
  ];

  // Ticker tags
  const row1Tags = [
    "Data Structures",
    "Calculus II",
    "Organic Chemistry",
    "Process Scheduling",
    "High Level Design",
    "Normalization",
    "Linear Algebra",
  ];
  const row2Tags = [
    "Flow State",
    "Spaced Repetition",
    "No Burnout",
    "Time Calibration",
    "Deep Work",
    "Consistency",
    "Peace of Mind",
  ];

  // Option Wheel daily study budgets
  const capacityOptions = [
    {
      label: "Recovery Mode",
      duration: "0m",
      description:
        "For high stress and low sleep days. Acadify removes heavy study blocks to prioritize rest and prevent burnout.",
      color: "#EF4444", // Rose
      intensity: "Relax & Recover",
    },
    {
      label: "Mild Study Flow",
      duration: "30m",
      description:
        "Light revision blocks designed to keep your learning streak alive and maintain momentum with minimal pressure.",
      color: "#FBBF24", // Amber
      intensity: "Low Intensity",
    },
    {
      label: "Steady Progression",
      duration: "90m",
      description:
        "Standard daily study volume matching moderate mental capacity. Gradual target progression toward deadlines.",
      color: "#10B981", // Emerald
      intensity: "Balanced",
    },
    {
      label: "Deep Grind Focus",
      duration: "180m",
      description:
        "Maximum scheduled capacity for high focus days. Dedicated blocks designed to tackle complex and hard topics.",
      color: "#8B5CF6", // Violet
      intensity: "Peak Grind",
    },
  ];

  return (
    <div
      className={`${manrope.className} bg-[#070708] text-white min-h-screen relative overflow-hidden`}
    >
      {/* Global Fixed Background Mesh Shader */}

      {/* Dynamic Splash Cursor Particle trail */}

      {/* Fixed Navbar */}
      <Navbar />

      {/* SECTION 1: HERO FOLD */}

      <section className="relative h-screen overflow-hidden">
        {/* DarkVeil Background */}
        <div className="absolute inset-0 -z-0">
          <DarkVeil
            hueShift={0}
            noiseIntensity={0}
            scanlineIntensity={0}
            speed={0.5}
            scanlineFrequency={0}
            warpAmount={0}
          />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 flex h-full flex-col items-center justify-center text-center px-6">
          <p className={`${fraunces.className} text-violet-400 font-bold tracking-[0.3em] uppercase`}>
            LEARN. TRACK. GROW.
          </p>

          <SplitText
            text={"Acadify\nStudy in Flow"}
            className="text-5xl md:text-7xl font-extrabold whitespace-pre-line"
            delay={50}
            duration={0.6}
          />

          <p className="mt-6 text-white/60 max-w-lg">
            Aligning your study targets with your daily capacity.
          </p>

          <div className="mt-8">
            <SpecularButton onClick={() => router.push("/dashboard?mode=signup")}>Get Started</SpecularButton>
          </div>
        </div>
      </section>

      {/* SECTION 2: THE BLUR TEXT QUOTE */}
      <section className="py-32 px-6 bg-black relative flex flex-col items-center justify-center border-y border-white/[0.03]">
        <div className="max-w-6xl mx-auto text-center space-y-4">
          <p className="text-[10px] font-extrabold text-violet-400 tracking-widest uppercase">
            Mental Peace Core Belief
          </p>
          <BlurText
            text="Consistent progress is key. Protecting your peace of mind is essential."
            delay={200}
            animateBy="words"
            direction="top"
            onAnimationComplete={handleAnimationComplete}
            className="text-5xl mb-8 font-extrabold max-w-4xl mx-auto leading-tight"
          />
        </div>
      </section>

      {/* SECTION 3: THE FLOWING MENU (ONBOARDING PATHS) */}
      <section className="py-24 px-6 relative max-w-6xl mx-auto space-y-12">
        <div className="text-center space-y-2">
          <span className="text-[10px] font-extrabold tracking-widest text-violet-400 uppercase">
            The Three Paths
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            What do you want to learn?
          </h2>
          <p className="text-xs md:text-sm text-white/50 max-w-md mx-auto">
            Choose your learning velocity. Acadify calibrates its schedule
            depending on your background path.
          </p>
        </div>

        <div style={{ height: "600px", position: "relative" }}>
          <FlowingMenu
            items={demoItems}
            speed={15}
            textColor="#ffffff"
            bgColor="#120F17"
            marqueeBgColor="#ffffff"
            marqueeTextColor="#120F17"
            borderColor="#ffffff"
          />
        </div>
      </section>

      {/* SECTION 4: THE LOGOLOOP */}

      <div
        style={{ height: "200px", position: "relative", overflow: "hidden" }}
      >
        {/* Basic horizontal loop */}
        <LogoLoop
          logos={techLogos}
          speed={100}
          direction="left"
          logoHeight={60}
          gap={60}
          hoverSpeed={0}
          scaleOnHover
          fadeOut
          fadeOutColor="#ffffff"
          ariaLabel="Technology partners"
        />
      </div>

      {/* SECTION 5: THE OPTION WHEEL (DAILY CAPACITY) */}
      <section className="max-w-6xl mx-auto py-24">
        <div className="grid md:grid-cols-2 gap-20 items-center">
          <div className="w-6xl">
            <p>Choose Your Study Mode</p>
          </div>

          <div className="h-[320px]">
            <OptionWheel
              items={[
                "Recovery Mode",
                "Mild Study Flow",
                "Steady Progression",
                "Deep Grind Focus",
              ]}
              fontSize={2.5}
              inset={30}
              spacing={1.25}
            />
          </div>
        </div>
      </section>

      {/* SECTION 6: SCROLL VELOCITY PARALLAX */}
      <section className="py-12 bg-black">
        <ScrollVelocity
          texts={["Achieve Goals", "Deep Work"]}
          velocity={100}
          className="custom-scroll-text"
          numCopies={6}
          damping={50}
          stiffness={400}
        />
      </section>

      {/* SECTION 7: FEATURE GRID WITH BORDER GLOW */}
      <section className="py-24 px-6 max-w-6xl mx-auto space-y-14">
        <div className="text-center space-y-2">
          <span className="text-[10px] font-extrabold tracking-widest text-violet-400 uppercase">
            Product Features
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Built for actual study habits
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <BorderGlow glowColor="#EF4444" durationSeconds={6}>
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center border border-red-500/20">
                <CalendarRange className="w-5 h-5 text-red-400" />
              </div>
              <h4 className="text-lg font-bold text-white tracking-tight">
                Rescheduled Backlog
              </h4>
              <p className="text-xs text-white/50 leading-relaxed font-medium">
                Missed a session? Acadify instantly carries it over to its
                backlog bin and schedules it tomorrow alongside other daily
                tasks, balancing your current workload.
              </p>
            </div>
          </BorderGlow>

          {/* Card 2 */}
          <BorderGlow glowColor="#8B5CF6" durationSeconds={8}>
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center border border-violet-500/20">
                <Clock className="w-5 h-5 text-violet-400" />
              </div>
              <h4 className="text-lg font-bold text-white tracking-tight">
                Time Slot Calibration
              </h4>
              <p className="text-xs text-white/50 leading-relaxed font-medium">
                Provide feedback on your study blocks (e.g. Too Short, Too Long)
                and input the exact time you needed. Acadify automatically
                adjusts topic durations in tomorrow's scheduler.
              </p>
            </div>
          </BorderGlow>

          {/* Card 3 */}
          <BorderGlow glowColor="#10B981" durationSeconds={5}>
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                <Brain className="w-5 h-5 text-emerald-400" />
              </div>
              <h4 className="text-lg font-bold text-white tracking-tight">
                Subtopic Checklists
              </h4>
              <p className="text-xs text-white/50 leading-relaxed font-medium">
                Granular subtopic checklists allow you to track exactly which
                parts of a topic you mastered, syncing progress dynamically to
                calculate your core readiness indicators.
              </p>
            </div>
          </BorderGlow>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-12 border-t border-white/[0.05] text-center text-[11px] text-white/20 font-semibold tracking-wider uppercase bg-black">
        <p>© 2026 Acadify. All rights reserved.</p>
      </footer>
    </div>
  );
}
