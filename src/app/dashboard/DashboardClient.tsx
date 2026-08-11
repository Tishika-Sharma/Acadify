"use client";

import { useState, useEffect, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Boxes,
  Users,
  Code2,
  GitFork,
  ChevronRight,
  TrendingUp,
  Calendar,
  Home,
  Info,
  Sparkles,
  Zap,
  CheckSquare,
  Square,
  Undo2,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  BookOpen,
  School,
  GraduationCap,
  Briefcase,
  X,
  Layers,
  LogOut,
  User as UserIcon,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  HeartPulse,
  Target,
  Edit3,
} from "lucide-react";
import SheetCard from "@/components/ui/SheetCard";
import ProgressRing from "@/components/ui/ProgressRing";
import { PREDEFINED_SHEETS } from "@/lib/predefinedSheets";
import { SCHOOL_PREDEFINED_SUBJECTS, SchoolSubjectPreset } from "@/lib/schoolPredefined";
import AuthModal from "@/components/auth/AuthModal";
import ExamDateModal from "@/components/dashboard/ExamDateModal";
import MentalHealthModal from "@/components/dashboard/MentalHealthModal";
import EditTopicModal from "@/components/dashboard/EditTopicModal";

function calculateDaysRemaining(dateVal: string | Date | null | undefined): number | null {
  if (!dateVal) return null;
  const exam = new Date(dateVal);
  if (isNaN(exam.getTime())) return null;

  const examMidnight = typeof dateVal === "string" && dateVal.includes("-")
    ? new Date(parseInt(dateVal.split("-")[0]), parseInt(dateVal.split("-")[1]) - 1, parseInt(dateVal.split("-")[2]))
    : new Date(exam.getUTCFullYear(), exam.getUTCMonth(), exam.getUTCDate());

  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const diffMs = examMidnight.getTime() - todayMidnight.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

interface DashboardClientProps {
  initialUser?: { id: string; email: string; userType: string; name?: string } | null;
  initialSubjects: any[];
  initialPlanDay: any;
}

export default function DashboardClient({
  initialUser = null,
  initialSubjects,
  initialPlanDay,
}: DashboardClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [loadingSheetId, setLoadingSheetId] = useState<string | null>(null);
  const [generatingPlan, setGeneratingPlan] = useState(false);

  // Authenticated User & Locked Profile state
  const [currentUser, setCurrentUser] = useState<any>(initialUser || null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(!initialUser);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "signup">("signin");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get("mode");
      if (mode === "signin" || mode === "signup") {
        setAuthModalMode(mode);
        setShowAuthModal(true);
        // Clean up URL query parameter so it never re-triggers on refresh
        window.history.replaceState({}, "", "/dashboard");
        // Always reset current user state and clear old session cookie
        setCurrentUser(null);
        fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
      }
    }
  }, []);

  const handleAuthSuccess = (user: any) => {
    setCurrentUser(user);
    setShowAuthModal(false);
    if (typeof window !== "undefined") {
      window.history.replaceState({}, "", "/dashboard");
    }
    startTransition(() => {
      router.refresh();
    });
  };

  const activeUserId = currentUser?.id || "demo-school-student";
  const userPath = (currentUser?.userType || "school") as "school" | "college" | "certification";

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error(err);
    }
    setCurrentUser(null);
    setShowAuthModal(true);
  };

  // Syllabus Preview Modal state (Clean Chapters View Only)
  const [previewSubject, setPreviewSubject] = useState<SchoolSubjectPreset | null>(null);

  // Custom Subject / Topic Creator Modal State
  const [showCustomSubjectModal, setShowCustomSubjectModal] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [newTopicName, setNewTopicName] = useState("");
  const [newSubjectDifficulty, setNewSubjectDifficulty] = useState<number>(3);
  const [newSubtopicsText, setNewSubtopicsText] = useState<string>("");
  const [creatingSubject, setCreatingSubject] = useState(false);

  // Custom Topic Inline Input state
  const [addingTopicToSubjectId, setAddingTopicToSubjectId] = useState<string | null>(null);
  const [inlineTopicName, setInlineTopicName] = useState("");
  const [inlineDifficulty, setInlineDifficulty] = useState<number>(3);
  const [inlineSubtopicsText, setInlineSubtopicsText] = useState<string>("");

  // Exam Date, Mental Health & Edit Topic Modal States
  const [showExamDateModal, setShowExamDateModal] = useState(false);
  const [showMentalHealthModal, setShowMentalHealthModal] = useState(false);
  const [editingTopicData, setEditingTopicData] = useState<{
    subjectId: string;
    subjectName: string;
    topic: any;
  } | null>(null);

  // Standard / Class Filter States (Class 11 vs Class 12)
  const [selectedStandardFilter, setSelectedStandardFilter] = useState<"all" | "Class 11" | "Class 12">("all");
  const [previewClassFilter, setPreviewClassFilter] = useState<"all" | "Class 11" | "Class 12">("all");

  // Active Subject Minimizer/Maximizer state
  const [collapsedSubjectIds, setCollapsedSubjectIds] = useState<Record<string, boolean>>({});

  const toggleSubjectCollapse = (subjectId: string) => {
    setCollapsedSubjectIds((prev) => ({
      ...prev,
      [subjectId]: !prev[subjectId],
    }));
  };

  const handleExpandAll = () => {
    setCollapsedSubjectIds({});
  };

  const handleCollapseAll = () => {
    const allCollapsed: Record<string, boolean> = {};
    for (const sub of Array.from(trackedSubjectsMap.values())) {
      allCollapsed[sub._id] = true;
    }
    setCollapsedSubjectIds(allCollapsed);
  };

  // Map user database subjects to names
  const trackedSubjectsMap = useMemo(() => {
    const map = new Map<string, any>();
    for (const sub of initialSubjects) {
      if (sub.userId === activeUserId) {
        map.set(sub.name, sub);
      }
    }
    return map;
  }, [initialSubjects, activeUserId]);

  // Keep track of active sheet for progress widget
  const [activeSheetId, setActiveSheetId] = useState<string>("school-maths");

  // Time predictions calibration state
  const [loggingSessionId, setLoggingSessionId] = useState<string | null>(null);
  const [loggingStatus, setLoggingStatus] = useState<"done" | "carried_over" | null>(null);
  const [feedbackType, setFeedbackType] = useState<"too_short" | "perfect" | "too_long" | null>(null);
  const [timeAdjustment, setTimeAdjustment] = useState<number>(0);
  const [savingLogId, setSavingLogId] = useState<string | null>(null);

  // Time slot predictions overlay trigger
  const startSessionLogging = (sessionId: string, status: "done" | "carried_over") => {
    setLoggingSessionId(sessionId);
    setLoggingStatus(status);
    setFeedbackType(null);
    setTimeAdjustment(0);
  };

  // Submit calibration log API call
  const submitSessionLog = async (sessionId: string) => {
    setSavingLogId(sessionId);
    try {
      const res = await fetch("/api/plan/session/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          status: loggingStatus,
          timeFeedback: feedbackType,
          timeAdjustment,
        }),
      });

      if (res.ok) {
        setLoggingSessionId(null);
        setLoggingStatus(null);
        setFeedbackType(null);
        setTimeAdjustment(0);
        startTransition(() => {
          router.refresh();
        });
      }
    } catch (err) {
      console.error("Error logging session:", err);
    } finally {
      setSavingLogId(null);
    }
  };

  // Handle tracking/untracking subjects
  const handleTrackToggle = async (
    sheetId: string,
    action: "track" | "untrack",
    classLevel: "Class 11" | "Class 12" | "all" = "all"
  ) => {
    setLoadingSheetId(sheetId);
    try {
      const res = await fetch("/api/subjects/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sheetId, action, classLevel, userId: activeUserId }),
      });

      if (res.ok) {
        if (action === "track") {
          setActiveSheetId(sheetId);
        }
        startTransition(() => {
          router.refresh();
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSheetId(null);
    }
  };

  // Handle custom subject creation
  const handleCreateCustomSubject = async () => {
    if (!newSubjectName.trim()) return;
    setCreatingSubject(true);
    try {
      const parsedSubtopics = newSubtopicsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/subjects/custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_subject",
          userId: activeUserId,
          subjectName: newSubjectName,
          difficulty: newSubjectDifficulty,
          topicName: newTopicName || "General Fundamentals",
          subtopics: parsedSubtopics,
        }),
      });

      if (res.ok) {
        setShowCustomSubjectModal(false);
        setNewSubjectName("");
        setNewTopicName("");
        setNewSubtopicsText("");
        setNewSubjectDifficulty(3);
        startTransition(() => {
          router.refresh();
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreatingSubject(false);
    }
  };

  // Handle adding an inline topic to an existing subject
  const handleAddInlineTopic = async (subjectId: string) => {
    if (!inlineTopicName.trim()) return;
    try {
      const parsedSubtopics = inlineSubtopicsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/subjects/custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_topic",
          userId: activeUserId,
          subjectId,
          topicName: inlineTopicName,
          difficulty: inlineDifficulty,
          subtopics: parsedSubtopics,
        }),
      });

      if (res.ok) {
        setAddingTopicToSubjectId(null);
        setInlineTopicName("");
        setInlineSubtopicsText("");
        setInlineDifficulty(3);
        startTransition(() => {
          router.refresh();
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle deleting a topic from a subject
  const handleDeleteTopic = async (subjectId: string, topicName: string) => {
    try {
      const res = await fetch("/api/subjects/custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_topic",
          userId: activeUserId,
          subjectId,
          topicName,
        }),
      });

      if (res.ok) {
        startTransition(() => {
          router.refresh();
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle deleting an entire subject
  const handleDeleteSubject = async (subjectId: string) => {
    try {
      const res = await fetch("/api/subjects/custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_subject",
          userId: activeUserId,
          subjectId,
        }),
      });

      if (res.ok) {
        startTransition(() => {
          router.refresh();
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle plan generation
  const handleGeneratePlan = async () => {
    setGeneratingPlan(true);
    try {
      const res = await fetch("/api/plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: activeUserId }),
      });
      if (res.ok) {
        startTransition(() => {
          router.refresh();
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingPlan(false);
    }
  };

  const sessions = initialPlanDay?.sessions ?? [];
  const activeSessions = sessions.filter((s: any) => s.status === "planned");
  const completedSessions = sessions.filter((s: any) => s.status === "done");
  const rescheduledSessions = sessions.filter((s: any) => s.status === "carried_over");

  const bannerText = initialPlanDay?.dailyRecommendation ?? "Track your subjects to generate daily topic study routines.";

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#070708] text-white flex flex-col items-center justify-center p-6 text-center relative overflow-hidden select-none font-sans">
        {/* Glow background accent */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-md w-full bg-[#0F0F12] border border-white/[0.08] rounded-3xl p-8 shadow-2xl space-y-6 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center mx-auto shadow-lg shadow-violet-600/30">
            <Sparkles className="w-7 h-7 text-white" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-white tracking-tight">
              Authentication Required
            </h2>
            <p className="text-xs text-white/50 leading-relaxed">
              Please sign up or sign in to access your personalized Acadify study planner and student dashboard.
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <button
              onClick={() => {
                setAuthModalMode("signup");
                setShowAuthModal(true);
              }}
              className="w-full bg-violet-600 hover:bg-violet-500 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all shadow-lg shadow-violet-600/30 cursor-pointer"
            >
              Create Account (Sign Up)
            </button>

            <button
              onClick={() => {
                setAuthModalMode("signin");
                setShowAuthModal(true);
              }}
              className="w-full bg-white/[0.04] hover:bg-white/[0.08] text-white border border-white/[0.08] font-bold py-3 px-4 rounded-xl text-xs transition-all cursor-pointer"
            >
              Sign In to Existing Account
            </button>

            <a
              href="/"
              className="text-xs text-white/40 hover:text-white transition-colors pt-2 block font-semibold"
            >
              ← Return to Landing Page
            </a>
          </div>
        </div>

        <AuthModal
          isOpen={showAuthModal}
          initialMode={authModalMode}
          onClose={() => setShowAuthModal(false)}
          onSuccess={handleAuthSuccess}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070708] text-white flex select-none font-sans">
      {/* Left Sidebar Navigation */}
      <aside className="w-64 shrink-0 border-r border-white/[0.04] bg-[#0A0A0C]/80 backdrop-blur-md p-6 flex flex-col justify-between z-10">
        <div className="space-y-8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center shadow-lg shadow-violet-600/30">
              <Sparkles className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-white/90 to-white/60 bg-clip-text text-transparent">
              Acadify
            </span>
          </div>

          <nav className="flex flex-col gap-1">
            <a
              href="/dashboard"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-white/[0.04] text-white font-semibold text-sm transition-all border border-white/[0.02] border-l-2 border-l-violet-500"
            >
              <Home className="w-4 h-4 text-violet-400" />
              Dashboard
            </a>
            <a
              href="/onboarding"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.02] text-sm transition-all"
            >
              <BookOpen className="w-4 h-4" />
              Syllabus Wizard
            </a>
          </nav>
        </div>

        <div className="border-t border-white/[0.05] pt-4 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-violet-600/20 border border-violet-500/30 flex items-center justify-center font-bold text-xs text-violet-300 shrink-0">
              {userPath === "school" ? "SCH" : userPath === "college" ? "COL" : "PRN"}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">
                {userPath === "school" ? "School Student" : userPath === "college" ? "College Student" : "Certification Profile"}
              </p>
              <p className="text-[10px] text-white/40 truncate">{currentUser?.email || "Student Account"}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setAuthModalMode("signin");
                setShowAuthModal(true);
              }}
              className="flex-1 py-1.5 px-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white text-[11px] font-bold border border-white/[0.06] transition-all cursor-pointer text-center"
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setAuthModalMode("signup");
                setShowAuthModal(true);
              }}
              className="flex-1 py-1.5 px-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-bold shadow-md shadow-violet-600/30 transition-all cursor-pointer text-center"
            >
              Sign Up
            </button>
          </div>

          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/[0.03] hover:bg-red-500/10 text-white/60 hover:text-red-400 border border-white/[0.05] text-xs font-bold transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto px-8 py-8 space-y-8">
        {/* TOP LOCKED PROFILE HEADER */}
        <div className="border border-white/[0.06] bg-[#141416]/50 backdrop-blur-md rounded-2xl p-4.5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 shrink-0">
              {userPath === "school" ? (
                <School className="w-5 h-5" />
              ) : userPath === "college" ? (
                <GraduationCap className="w-5 h-5" />
              ) : (
                <Briefcase className="w-5 h-5" />
              )}
            </div>
            <div>
              <h1 className="text-base font-extrabold text-white tracking-tight flex items-center gap-2">
                {userPath === "school"
                  ? "School Student Dashboard (Class 11 & 12 NCERT)"
                  : userPath === "college"
                  ? "College Student Dashboard"
                  : "Certification & Professional Dashboard"}
              </h1>
              <p className="text-xs text-white/40">
                {currentUser?.email ? `Logged in as ${currentUser.email}` : "Your locked student workspace"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setShowExamDateModal(true)}
              className="bg-violet-950/60 hover:bg-violet-900/80 text-violet-300 border border-violet-700/40 px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-md"
            >
              <Calendar className="w-4 h-4 text-violet-400" />
              Exam Dates & Planner
            </button>

            <button
              onClick={() => setShowMentalHealthModal(true)}
              className="bg-pink-950/50 hover:bg-pink-900/70 text-pink-300 border border-pink-700/40 px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-md"
            >
              <HeartPulse className="w-4 h-4 text-pink-400" />
              Mental Health & Progress
            </button>

            <button
              onClick={() => setShowCustomSubjectModal(true)}
              className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-violet-600/30"
            >
              <Plus className="w-4 h-4 text-white" />
              Create Subject
            </button>
          </div>
        </div>

        {/* AI Recommendation Focus Banner */}
        <div className="bg-violet-950/10 border border-violet-800/25 rounded-2xl p-4 flex items-start gap-3 shadow-md backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-violet-600/10 rounded-full blur-2xl pointer-events-none" />
          <Zap className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold tracking-wider text-violet-400 uppercase">
              AI Recommendation Focus
            </p>
            <p className="text-xs text-white/80 leading-relaxed">{bannerText}</p>
          </div>
        </div>

        {/* SECTION 1: CURATED SCHOOL SUBJECT CARDS */}
        {userPath === "school" && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-2">
                  <School className="w-5 h-5 text-violet-400" />
                  School Subject Presets (NCERT & Sumita Arora)
                </h2>
                <p className="text-xs text-white/40">
                  Select your class standard or preview chapters before adding to active subjects.
                </p>
              </div>

              {/* Class Standard Filter Segmented Controls */}
              <div className="flex items-center gap-1.5 bg-white/[0.03] p-1.5 rounded-2xl border border-white/[0.06] shrink-0">
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider px-2">Standard:</span>
                <button
                  onClick={() => setSelectedStandardFilter("all")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedStandardFilter === "all"
                      ? "bg-violet-600 text-white shadow-md shadow-violet-600/30 border border-violet-500"
                      : "text-white/50 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  All (11 & 12)
                </button>
                <button
                  onClick={() => setSelectedStandardFilter("Class 11")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedStandardFilter === "Class 11"
                      ? "bg-violet-600 text-white shadow-md shadow-violet-600/30 border border-violet-500"
                      : "text-white/50 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  Class 11 Only
                </button>
                <button
                  onClick={() => setSelectedStandardFilter("Class 12")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedStandardFilter === "Class 12"
                      ? "bg-violet-600 text-white shadow-md shadow-violet-600/30 border border-violet-500"
                      : "text-white/50 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  Class 12 Only
                </button>
              </div>
            </div>

            {/* School Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SCHOOL_PREDEFINED_SUBJECTS.map((preset) => {
                const isTracked = trackedSubjectsMap.has(preset.name) ||
                  trackedSubjectsMap.has(`${preset.name} (Class 11)`) ||
                  trackedSubjectsMap.has(`${preset.name} (Class 12)`);
                const isLoading = loadingSheetId === preset.id;

                const filteredChapterCount = selectedStandardFilter === "all"
                  ? preset.chapters.length
                  : preset.chapters.filter((c) => c.classLevel === selectedStandardFilter).length;

                return (
                  <div
                    key={preset.id}
                    className="relative group border border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.04] backdrop-blur-md rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all duration-300 shadow-lg overflow-hidden"
                  >
                    <div
                      className="absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10 rounded-2xl"
                      style={{
                        background: `radial-gradient(110px circle at 50% 50px, ${preset.accentColor}15, transparent)`,
                      }}
                    />

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span
                          className="text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider border"
                          style={{
                            borderColor: `${preset.accentColor}33`,
                            color: preset.accentColor,
                            backgroundColor: `${preset.accentColor}0D`,
                          }}
                        >
                          {preset.category}
                        </span>
                        <span className="text-[10px] font-bold text-white/40">
                          {filteredChapterCount} Chapters ({selectedStandardFilter === "all" ? "11 & 12" : selectedStandardFilter})
                        </span>
                      </div>

                      <h3 className="text-lg font-black text-white tracking-tight">{preset.name}</h3>
                      <p className="text-xs text-white/50 leading-relaxed">{preset.description}</p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-white/[0.03]">
                      <button
                        onClick={() => {
                          setPreviewClassFilter(selectedStandardFilter);
                          setPreviewSubject(preset);
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] text-white/70 hover:text-white text-xs font-bold border border-white/[0.05] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5 text-violet-400" />
                        Preview Chapters
                      </button>

                      <button
                        onClick={() => handleTrackToggle(preset.id, isTracked ? "untrack" : "track", selectedStandardFilter)}
                        disabled={isLoading}
                        className={`py-2 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                          isTracked
                            ? "bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20"
                            : "bg-violet-600 hover:bg-violet-500 text-white shadow-md shadow-violet-600/20"
                        }`}
                      >
                        {isLoading ? "Updating..." : isTracked ? "Remove Subject" : `+ Add (${selectedStandardFilter === "all" ? "All" : selectedStandardFilter})`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* SECTION 2: MY TRACKED SUBJECTS & TEXTBOOK SECTION TOPICS */}
        <section className="space-y-4 pt-4 border-t border-white/[0.05]">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-violet-400" />
              My Active Syllabus & Section Topics 
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-xs text-white/40">
                {trackedSubjectsMap.size} subjects active
              </span>
              {trackedSubjectsMap.size > 0 && (
                <div className="flex items-center gap-1.5 bg-white/[0.03] p-1 rounded-xl border border-white/[0.05]">
                  <button
                    onClick={handleExpandAll}
                    className="text-[11px] font-bold text-white/60 hover:text-white px-2.5 py-1 rounded-lg hover:bg-white/[0.05] transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Maximize2 className="w-3 h-3 text-violet-400" />
                    Expand All
                  </button>
                  <button
                    onClick={handleCollapseAll}
                    className="text-[11px] font-bold text-white/60 hover:text-white px-2.5 py-1 rounded-lg hover:bg-white/[0.05] transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Minimize2 className="w-3 h-3 text-violet-400" />
                    Collapse All
                  </button>
                </div>
              )}
            </div>
          </div>

          {trackedSubjectsMap.size === 0 ? (
            <div className="border border-white/[0.05] bg-white/[0.01] backdrop-blur-md rounded-2xl p-8 text-center space-y-3">
              <p className="text-xs text-white/50 max-w-sm mx-auto">
                No subjects added yet. Select subject cards above or click "+ Create Custom Subject" to add your textbook chapters and topics.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {Array.from(trackedSubjectsMap.values()).map((sub: any) => {
                const isCollapsed = collapsedSubjectIds[sub._id] || false;

                return (
                  <div
                    key={sub._id}
                    className="border border-white/[0.05] bg-[#141416]/40 backdrop-blur-md rounded-2xl p-5 space-y-4 shadow-lg"
                  >
                    <div className="flex items-center justify-between border-b border-white/[0.03] pb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: sub.color || "#8B5CF6" }}
                        />
                        <h3 className="font-extrabold text-white text-base">{sub.name}</h3>
                        <span className="text-[10px] text-white/40 bg-white/[0.03] px-2 py-0.5 rounded border border-white/[0.05]">
                          {sub.topics.length} Section Topics
                        </span>
                        {sub.examDate && (
                          <span className="text-[10px] font-extrabold text-violet-300 bg-violet-950/60 border border-violet-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1 font-mono">
                            <Calendar className="w-3 h-3 text-violet-400" />
                            {(() => {
                              const diff = calculateDaysRemaining(sub.examDate);
                              if (diff === null) return null;
                              return diff > 0 ? `${diff} Days to Exam` : diff === 0 ? "EXAM TODAY!" : "Exam Passed";
                            })()}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleSubjectCollapse(sub._id)}
                          className="text-xs font-bold text-white/70 hover:text-white flex items-center gap-1.5 cursor-pointer bg-white/[0.04] hover:bg-white/[0.08] px-3 py-1.5 rounded-lg border border-white/[0.06] transition-all"
                          title={isCollapsed ? "Expand topics grid" : "Minimize topics grid"}
                        >
                          {isCollapsed ? (
                            <>
                              <ChevronDown className="w-3.5 h-3.5 text-violet-400" />
                              Expand Topics
                            </>
                          ) : (
                            <>
                              <ChevronUp className="w-3.5 h-3.5 text-violet-400" />
                              Minimize Topics
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => setAddingTopicToSubjectId(addingTopicToSubjectId === sub._id ? null : sub._id)}
                          className="text-xs font-bold text-violet-400 hover:text-violet-300 flex items-center gap-1 cursor-pointer bg-violet-500/10 px-3 py-1.5 rounded-lg border border-violet-500/20"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add Custom Topic
                        </button>

                        <button
                          onClick={() => handleDeleteSubject(sub._id)}
                          className="text-xs font-bold text-red-400 hover:text-red-300 flex items-center gap-1.5 cursor-pointer bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 rounded-lg border border-red-500/20 transition-all"
                          title="Remove subject"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove Subject
                        </button>
                      </div>
                    </div>

                    {!isCollapsed && (
                      <>
                        {addingTopicToSubjectId === sub._id && (
                          <div className="bg-[#0A0A0C] border border-violet-500/30 rounded-xl p-4 space-y-3 shadow-xl">
                            <div className="flex items-center justify-between">
                              <h5 className="text-xs font-extrabold text-white">Add New Chapter / Topic to {sub.name}</h5>
                              <button
                                onClick={() => setAddingTopicToSubjectId(null)}
                                className="text-white/40 hover:text-white text-xs cursor-pointer"
                              >
                                ✕
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label className="text-[10px] font-extrabold text-white/60 uppercase">Topic Title</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Chapter 3: Dynamic Programming"
                                  value={inlineTopicName}
                                  onChange={(e) => setInlineTopicName(e.target.value)}
                                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-violet-500"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] font-extrabold text-white/60 uppercase">Difficulty & Block Time</label>
                                <div className="grid grid-cols-5 gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/[0.08]">
                                  {[
                                    { level: 1, duration: "30m" },
                                    { level: 2, duration: "45m" },
                                    { level: 3, duration: "60m" },
                                    { level: 4, duration: "90m" },
                                    { level: 5, duration: "120m" },
                                  ].map((d) => (
                                    <button
                                      key={d.level}
                                      type="button"
                                      onClick={() => setInlineDifficulty(d.level)}
                                      className={`py-1 text-center rounded-lg transition-all cursor-pointer ${
                                        inlineDifficulty === d.level
                                          ? "bg-violet-600 text-white font-bold"
                                          : "text-white/40 hover:text-white"
                                      }`}
                                    >
                                      <span className="block text-[10px]">{d.level}★</span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between items-center">
                                <label className="text-[10px] font-extrabold text-white/60 uppercase">Subtopics (Optional)</label>
                                <span className="text-[9px] text-white/40">Comma separated list</span>
                              </div>
                              <input
                                type="text"
                                placeholder="e.g. 0-1 Knapsack, Longest Common Subsequence, Memoization"
                                value={inlineSubtopicsText}
                                onChange={(e) => setInlineSubtopicsText(e.target.value)}
                                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-violet-500"
                              />
                            </div>

                            <div className="flex justify-end gap-2 pt-1">
                              <button
                                onClick={() => setAddingTopicToSubjectId(null)}
                                className="px-3 py-1.5 text-xs font-bold text-white/50 hover:text-white cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => handleAddInlineTopic(sub._id)}
                                className="bg-violet-600 hover:bg-violet-500 text-white text-xs px-4 py-1.5 rounded-xl font-bold transition-all cursor-pointer shadow-md shadow-violet-600/30"
                              >
                                Save Topic & Subtopics
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Section Topics Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                          {sub.topics.map((top: any) => (
                            <div
                              key={top._id || top.name}
                              className="bg-white/[0.01] border border-white/[0.04] rounded-xl p-3.5 flex flex-col justify-between gap-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[9px] font-extrabold text-violet-400 uppercase tracking-wider bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">
                                      {top.chapter || "Chapter Topic"}
                                    </span>
                                    {top.selfDifficulty && (
                                      <span className="text-[9px] font-bold text-amber-300 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20 font-mono">
                                        {top.selfDifficulty}★
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs font-bold text-white/90 pt-1 leading-snug">{top.name}</p>
                                  {top.subtopics && top.subtopics.length > 0 && (
                                    <span className="text-[10px] text-white/40 block">
                                      {top.subtopics.filter((st: any) => st.status === "done").length}/{top.subtopics.length} Subtopics Completed
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    onClick={() => setEditingTopicData({ subjectId: sub._id, subjectName: sub.name, topic: top })}
                                    className="text-white/30 hover:text-violet-400 transition-colors p-1 cursor-pointer"
                                    title="Edit topic difficulty & subtopics"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteTopic(sub._id, top.name)}
                                    className="text-white/20 hover:text-red-400 transition-colors p-1 cursor-pointer"
                                    title="Delete topic"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* SECTION 3: TODAY'S SCHEDULED WORKSPACE ROUTINE */}
        <section className="space-y-4 pt-6 border-t border-white/[0.05]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-white/90 flex items-center gap-2">
                <Clock className="w-5 h-5 text-violet-400" />
                Today's Scheduled Study Routine
              </h3>
              <p className="text-xs text-white/40">
                Calibrated study slots targeting 1:30h (90m) and 2:00h (120m) section topic sessions.
              </p>
            </div>
            {initialPlanDay && activeSessions.length > 0 && (
              <button
                onClick={handleGeneratePlan}
                disabled={generatingPlan}
                className="text-xs text-violet-400 hover:text-violet-300 font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
              >
                Regenerate Routine
              </button>
            )}
          </div>

          {!initialPlanDay ? (
            <div className="border border-white/[0.05] bg-white/[0.01] backdrop-blur-md rounded-2xl p-8 text-center space-y-4">
              <p className="text-sm text-white/50 max-w-sm mx-auto leading-relaxed">
                No routine generated yet for today. Save your daily mental check-in to compute custom capacity plans.
              </p>
              <button
                onClick={handleGeneratePlan}
                disabled={generatingPlan}
                className="bg-violet-600 hover:bg-violet-500 hover:shadow-[0_0_20px_rgba(139,92,246,0.3)] text-white px-6 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 disabled:opacity-50 cursor-pointer"
              >
                {generatingPlan ? "Recalculating Load..." : "Generate Today's Routine"}
              </button>
            </div>
          ) : activeSessions.length === 0 ? (
            <div className="border border-white/[0.05] bg-white/[0.01] backdrop-blur-md rounded-2xl p-8 text-center text-sm text-white/40">
              {sessions.length > 0
                ? "All scheduled study slots complete! Great work today."
                : "No study sessions scheduled today. Rest & recover!"}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeSessions.map((sess: any) => {
                const isLoggingThis = loggingSessionId === sess._id;

                return (
                  <div
                    key={sess._id}
                    className="relative group border border-white/[0.05] bg-[#141416]/40 backdrop-blur-md rounded-2xl p-5 min-h-[170px] flex flex-col justify-between hover:border-white/[0.09] transition-all duration-300 shadow-lg overflow-hidden"
                  >
                    {isLoggingThis ? (
                      <div className="absolute inset-0 bg-[#0E0E10] p-5 flex flex-col justify-between z-20">
                        {feedbackType === null ? (
                          <div className="space-y-4 flex-1 flex flex-col justify-center">
                            <p className="text-xs font-bold text-white/80 text-center">
                              How did the {sess.durationMinutes}-minute ({sess.durationMinutes / 60}h) topic slot feel?
                            </p>
                            <div className="grid grid-cols-3 gap-2">
                              <button
                                onClick={() => setFeedbackType("too_short")}
                                className="py-2 px-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold border border-red-500/10 transition-all cursor-pointer"
                              >
                                Too Short
                              </button>
                              <button
                                onClick={() => {
                                  setFeedbackType("perfect");
                                  setTimeAdjustment(0);
                                }}
                                className="py-2 px-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/10 transition-all cursor-pointer"
                              >
                                Perfect
                              </button>
                              <button
                                onClick={() => setFeedbackType("too_long")}
                                className="py-2 px-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-xs font-bold border border-amber-500/10 transition-all cursor-pointer"
                              >
                                Too Long
                              </button>
                            </div>
                          </div>
                        ) : feedbackType === "too_short" ? (
                          <div className="space-y-3 flex-1 flex flex-col justify-center">
                            <p className="text-xs font-bold text-white/70 text-center">
                              How much more time did you need?
                            </p>
                            <div className="flex flex-wrap justify-center gap-1.5">
                              {[15, 30, 45, 60].map((mins) => (
                                <button
                                  key={mins}
                                  onClick={() => setTimeAdjustment(mins)}
                                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                                    timeAdjustment === mins
                                      ? "bg-red-500 text-white border-red-500 shadow-md shadow-red-500/25"
                                      : "bg-white/[0.02] text-white/60 border-white/[0.05] hover:text-white"
                                  }`}
                                >
                                  +{mins}m
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : feedbackType === "too_long" ? (
                          <div className="space-y-3 flex-1 flex flex-col justify-center">
                            <p className="text-xs font-bold text-white/70 text-center">
                              How early did you finish?
                            </p>
                            <div className="flex flex-wrap justify-center gap-1.5">
                              {[15, 30, 45].map((mins) => (
                                <button
                                  key={mins}
                                  onClick={() => setTimeAdjustment(-mins)}
                                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                                    timeAdjustment === -mins
                                      ? "bg-amber-500 text-black border-amber-500 shadow-md shadow-amber-500/25"
                                      : "bg-white/[0.02] text-white/60 border-white/[0.05] hover:text-white"
                                  }`}
                                >
                                  -{mins}m
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="flex-1 flex flex-col justify-center items-center gap-2">
                            <CheckCircle2 className="w-8 h-8 text-emerald-400 animate-bounce" />
                            <p className="text-xs text-white/70">Time slot calibrated. Saving...</p>
                          </div>
                        )}

                        <div className="flex items-center justify-between border-t border-white/[0.05] pt-3 mt-1">
                          <button
                            onClick={() => {
                              setLoggingSessionId(null);
                              setLoggingStatus(null);
                              setFeedbackType(null);
                              setTimeAdjustment(0);
                            }}
                            className="text-white/40 hover:text-white text-xs font-bold transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>

                          {(feedbackType === "perfect" || timeAdjustment !== 0) && (
                            <button
                              onClick={() => submitSessionLog(sess._id)}
                              disabled={savingLogId === sess._id}
                              className="bg-violet-600 hover:bg-violet-500 text-white text-xs px-4 py-1.5 rounded-lg font-bold shadow-md shadow-violet-600/15 transition-all cursor-pointer"
                            >
                              {savingLogId === sess._id ? "Saving..." : "Save Calibration"}
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="space-y-3">
                          <div className="flex justify-between items-start">
                            <div className="space-y-0.5">
                              <p className="text-[9px] font-bold text-violet-400 uppercase tracking-widest">
                                {sess.subjectName}
                              </p>
                              <h4 className="font-extrabold text-white text-sm tracking-tight">
                                {sess.topicName}
                              </h4>
                            </div>
                            <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-violet-500/20 bg-violet-500/10 text-violet-400">
                              {sess.durationMinutes} mins ({sess.durationMinutes / 60}h)
                            </span>
                          </div>
                        </div>

                        <div className="flex justify-between items-center border-t border-white/[0.03] pt-4 mt-5">
                          <span className="text-[11px] font-semibold text-white/40 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-violet-400" />
                            Target: {sess.durationMinutes / 60} Hours
                          </span>

                          <div className="flex gap-2">
                            <button
                              onClick={() => startSessionLogging(sess._id, "carried_over")}
                              className="text-[10px] font-bold text-white/60 hover:text-white border border-white/[0.05] hover:bg-white/[0.02] px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Undo2 className="w-3 h-3" />
                              Reschedule
                            </button>
                            <button
                              onClick={() => startSessionLogging(sess._id, "done")}
                              className="text-[10px] font-bold bg-violet-600 hover:bg-violet-500 text-white px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
                            >
                              Mark Done
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* SECTION 4: COMPLETED & RESCHEDULED BACKLOG DOCKS */}
        {initialPlanDay && (completedSessions.length > 0 || rescheduledSessions.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8 border-t border-white/[0.05]">
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
                Completed Sessions Today ({completedSessions.length})
              </h4>
              <div className="space-y-2">
                {completedSessions.map((sess: any) => (
                  <div
                    key={sess._id}
                    className="border border-emerald-500/10 bg-emerald-500/[0.01] backdrop-blur-md rounded-xl p-3 flex justify-between items-center text-xs"
                  >
                    <div>
                      <p className="text-[9px] text-emerald-400/60 uppercase font-semibold">
                        {sess.subjectName}
                      </p>
                      <p className="font-bold text-white/80">{sess.topicName}</p>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/10">
                      Done (+{sess.timeAdjustment}m)
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-amber-500 uppercase tracking-widest">
                Carried-Over Backlog ({rescheduledSessions.length})
              </h4>
              <div className="space-y-2">
                {rescheduledSessions.map((sess: any) => (
                  <div
                    key={sess._id}
                    className="border border-amber-500/10 bg-amber-500/[0.01] backdrop-blur-md rounded-xl p-3 flex justify-between items-center text-xs"
                  >
                    <div>
                      <p className="text-[9px] text-amber-400/60 uppercase font-semibold">
                        {sess.subjectName}
                      </p>
                      <p className="font-bold text-white/80">{sess.topicName}</p>
                    </div>
                    <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/10">
                      Rescheduled ({sess.timeAdjustment}m)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* SYLLABUS PREVIEW MODAL (SHOWS ONLY CHAPTERS OF CLASS 11 & 12 BOOKS) */}
      {previewSubject && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-6">
          <div className="bg-[#0E0E10] border border-white/[0.08] rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-white/[0.05] flex items-center justify-between">
              <div>
                <span
                  className="text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider border"
                  style={{
                    borderColor: `${previewSubject.accentColor}33`,
                    color: previewSubject.accentColor,
                    backgroundColor: `${previewSubject.accentColor}0D`,
                  }}
                >
                  {previewSubject.category}
                </span>
                <h3 className="text-xl font-black text-white mt-1">{previewSubject.name} Textbook Chapters</h3>
              </div>
              <button
                onClick={() => setPreviewSubject(null)}
                className="text-white/40 hover:text-white p-2 rounded-lg bg-white/[0.02] border border-white/[0.05] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Class Standard Filter Bar */}
            <div className="px-6 py-3 border-b border-white/[0.05] bg-[#0A0A0C] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-white/60">Filter Chapters by Class:</span>
              <div className="flex items-center gap-1.5 bg-white/[0.03] p-1 rounded-xl border border-white/[0.06]">
                <button
                  onClick={() => setPreviewClassFilter("all")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    previewClassFilter === "all"
                      ? "bg-violet-600 text-white"
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  All ({previewSubject.chapters.length})
                </button>
                <button
                  onClick={() => setPreviewClassFilter("Class 11")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    previewClassFilter === "Class 11"
                      ? "bg-violet-600 text-white"
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  Class 11 ({previewSubject.chapters.filter((c) => c.classLevel === "Class 11").length})
                </button>
                <button
                  onClick={() => setPreviewClassFilter("Class 12")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    previewClassFilter === "Class 12"
                      ? "bg-violet-600 text-white"
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  Class 12 ({previewSubject.chapters.filter((c) => c.classLevel === "Class 12").length})
                </button>
              </div>
            </div>

            {/* Modal Body: Clean Two-Column Grid of CHAPTER TITLES ONLY */}
            <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
              {previewSubject.chapters
                .filter((ch) => previewClassFilter === "all" || ch.classLevel === previewClassFilter)
                .map((ch) => (
                  <div
                    key={ch.classLevel + ch.chapterNumber + ch.title}
                    className="border border-white/[0.04] bg-white/[0.01] hover:bg-white/[0.03] transition-all rounded-xl p-4 flex flex-col justify-between gap-2"
                  >
                    <div className="space-y-1">
                      <span className="text-[9px] font-extrabold text-violet-400 uppercase tracking-wider bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">
                        {ch.classLevel} — Chapter {ch.chapterNumber}
                      </span>
                      <h4 className="text-sm font-extrabold text-white pt-1">{ch.title}</h4>
                    </div>

                    <span className="text-[10px] text-white/40 bg-white/[0.03] px-2.5 py-1 rounded border border-white/[0.05] w-fit font-semibold mt-1">
                      {ch.topics.length} Section Topics Inside
                    </span>
                  </div>
                ))}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-white/[0.05] bg-[#0A0A0C] flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => setPreviewSubject(null)}
                className="px-4 py-2 text-xs font-bold text-white/60 hover:text-white cursor-pointer"
              >
                Close Preview
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    handleTrackToggle(previewSubject.id, "track", "Class 11");
                    setPreviewSubject(null);
                  }}
                  className="px-3.5 py-2 text-xs font-bold bg-white/[0.04] hover:bg-white/[0.08] text-white border border-white/[0.08] rounded-xl transition-all cursor-pointer"
                >
                  + Add Class 11 Only
                </button>
                <button
                  onClick={() => {
                    handleTrackToggle(previewSubject.id, "track", "Class 12");
                    setPreviewSubject(null);
                  }}
                  className="px-3.5 py-2 text-xs font-bold bg-white/[0.04] hover:bg-white/[0.08] text-white border border-white/[0.08] rounded-xl transition-all cursor-pointer"
                >
                  + Add Class 12 Only
                </button>
                <button
                  onClick={() => {
                    handleTrackToggle(previewSubject.id, "track", "all");
                    setPreviewSubject(null);
                  }}
                  className="px-4 py-2 text-xs font-bold bg-violet-600 hover:bg-violet-500 text-white rounded-xl shadow-lg shadow-violet-600/30 transition-all cursor-pointer"
                >
                  + Add Both (Full Syllabus)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE CUSTOM SUBJECT MODAL */}
      {showCustomSubjectModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-6">
          <div className="bg-[#0E0E10] border border-white/[0.08] rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.05] pb-4">
              <h3 className="text-lg font-black text-white">Create Custom Subject</h3>
              <button
                onClick={() => setShowCustomSubjectModal(false)}
                className="text-white/40 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-white/70">Subject Name</label>
                <input
                  type="text"
                  placeholder="e.g. Advanced Bio-Chemistry"
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  className="w-full bg-[#0A0A0C] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-white/70">
                  Subject Difficulty & Allocated Duration
                </label>
                <div className="grid grid-cols-5 gap-1 bg-[#0A0A0C] p-1 rounded-xl border border-white/[0.08]">
                  {[
                    { level: 1, label: "Very Easy", duration: "30m" },
                    { level: 2, label: "Easy", duration: "45m" },
                    { level: 3, label: "Moderate", duration: "60m" },
                    { level: 4, label: "Hard", duration: "90m" },
                    { level: 5, label: "V. Hard", duration: "120m" },
                  ].map((d) => (
                    <button
                      key={d.level}
                      type="button"
                      onClick={() => setNewSubjectDifficulty(d.level)}
                      className={`py-2 px-1 text-center rounded-lg transition-all cursor-pointer ${
                        newSubjectDifficulty === d.level
                          ? "bg-violet-600 text-white font-bold shadow-md shadow-violet-600/30"
                          : "text-white/40 hover:text-white"
                      }`}
                    >
                      <span className="block text-[10px] font-extrabold">{d.level}★</span>
                      <span className="block text-[9px] truncate">{d.duration}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-white/70">First Chapter & Topic Title</label>
                <input
                  type="text"
                  placeholder="e.g. Chapter 1: Enzymatic Kinetics"
                  value={newTopicName}
                  onChange={(e) => setNewTopicName(e.target.value)}
                  className="w-full bg-[#0A0A0C] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-white/70">Subtopics (Optional)</label>
                  <span className="text-[10px] text-white/40">Comma separated list</span>
                </div>
                <textarea
                  rows={2}
                  placeholder="e.g. Substrate Binding, Reaction Kinetics, Inhibition Models"
                  value={newSubtopicsText}
                  onChange={(e) => setNewSubtopicsText(e.target.value)}
                  className="w-full bg-[#0A0A0C] border border-white/[0.08] rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-violet-500 resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.05]">
              <button
                onClick={() => setShowCustomSubjectModal(false)}
                className="px-4 py-2 text-xs font-bold text-white/60 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCustomSubject}
                disabled={creatingSubject || !newSubjectName.trim()}
                className="px-5 py-2 text-xs font-bold bg-violet-600 hover:bg-violet-500 text-white rounded-xl shadow-lg shadow-violet-600/30 cursor-pointer disabled:opacity-50"
              >
                {creatingSubject ? "Creating..." : "Save Subject"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Email OTP Auth & Profile Modal */}
      <AuthModal
        isOpen={showAuthModal}
        initialMode={authModalMode}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
      />

      {/* Target Exam Planner & Countdown Modal */}
      <ExamDateModal
        isOpen={showExamDateModal}
        onClose={() => setShowExamDateModal(false)}
        subjects={Array.from(trackedSubjectsMap.values())}
        userId={activeUserId}
        onSaved={() => {
          setShowExamDateModal(false);
          startTransition(() => {
            router.refresh();
          });
        }}
      />

      {/* Daily Mental Health & Progress Check-in Modal */}
      <MentalHealthModal
        isOpen={showMentalHealthModal}
        onClose={() => setShowMentalHealthModal(false)}
        userId={activeUserId}
        activeSubjects={Array.from(trackedSubjectsMap.values())}
        todayPlanDay={initialPlanDay}
        onSaved={() => {
          setShowMentalHealthModal(false);
          startTransition(() => {
            router.refresh();
          });
        }}
      />

      {/* Edit Topic & Subtopics Modal */}
      <EditTopicModal
        isOpen={Boolean(editingTopicData)}
        onClose={() => setEditingTopicData(null)}
        subjectId={editingTopicData?.subjectId || ""}
        subjectName={editingTopicData?.subjectName || ""}
        topic={editingTopicData?.topic}
        userId={activeUserId}
        onSaved={() => {
          setEditingTopicData(null);
          startTransition(() => {
            router.refresh();
          });
        }}
      />
    </div>
  );
}
