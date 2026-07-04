"use client";

import DarkVeil from "@/components/ui/DarkVeil";
import SplitText from "@/components/ui/SplitText";
import { Manrope } from "next/font/google";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["800"],
});
export default function Home() {
  return (
    <>
      <div className="fixed inset-0 -z-10 w-full h-full">
        <DarkVeil
          hueShift={0}
          noiseIntensity={0}
          scanlineIntensity={0}
          speed={0.5}
          scanlineFrequency={0}
          warpAmount={0}
        />
      </div>

      <main className="relative z-10 flex h-screen items-center justify-center">
        <SplitText
          text=""
          className={`${manrope.className} text-6xl h-20 font-extrabold text-white`}
          delay={50}
          duration={0.6}
        />
      </main>
    </>
  );
}