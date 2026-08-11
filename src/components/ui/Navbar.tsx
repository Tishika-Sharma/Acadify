"use client";
import { useRouter } from "next/navigation";
import { Manrope } from "next/font/google";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["700", "800"],
});

export default function Navbar() {
  const router = useRouter();

  return (
    <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-6xl">
      <div className="flex items-center justify-between rounded-full border border-white/10 bg-white/5 backdrop-blur-md px-6 py-3 shadow-2xl">
        {/* Logo */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push("/")}>
          <span className={`${manrope.className} text-white font-extrabold text-lg tracking-tight`}>
            Acadify
          </span>
        </div>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-8">
          <a
            href="#features"
            className={`${manrope.className} text-gray-400 hover:text-white transition-colors text-sm font-semibold`}
          >
            Features
          </a>
          <a
            href="#about"
            className={`${manrope.className} text-gray-400 hover:text-white transition-colors text-sm font-semibold`}
          >
            About
          </a>
        </div>

        {/* CTA buttons (Sign In & Sign Up) */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/dashboard?mode=signin")}
            className={`${manrope.className} text-white hover:text-violet-300 font-bold text-sm px-4 py-2 rounded-full transition-colors cursor-pointer border border-white/10 bg-white/5 hover:bg-white/10`}
          >
            Sign In
          </button>
          <button
            onClick={() => router.push("/dashboard?mode=signup")}
            className={`${manrope.className} bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm px-5 py-2 rounded-full transition-all shadow-lg shadow-violet-600/30 cursor-pointer`}
          >
            Sign Up
          </button>
        </div>
      </div>
    </nav>
  );
}