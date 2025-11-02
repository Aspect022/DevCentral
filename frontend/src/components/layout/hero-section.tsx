"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { LetterGlitchBackground } from "@/components/ui/letter-glitch-background";
import GlitchText from "@/components/ui/glitch-text";
import { useState, useEffect } from "react";

export function HeroSection() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Use a timeout to avoid the setState-in-effect warning
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="relative flex flex-col items-center justify-center min-h-screen text-center overflow-hidden bg-[#0A0A0A] pt-16">
      <LetterGlitchBackground glitchSpeed={50} />
      
      <div className="relative z-10 container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6"
        >
          <GlitchText speed={0.5} enableShadows={true} enableOnHover={false}>
            DevCentral
          </GlitchText>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-xl md:text-2xl text-gray-300 mb-4 font-mono"
        >
          <div className="h-8 flex items-center justify-center">
            {mounted ? (
              <TypewriterComponent />
            ) : (
              <span>AI x Code x Collaboration</span>
            )}
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-4 text-lg text-gray-400 max-w-3xl mx-auto mb-8"
        >
          Your unified developer ecosystem for code, AI, and collaboration.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              size="lg"
              asChild
              className="bg-gradient-to-r from-cyan-500 to-purple-600 text-white hover:shadow-lg hover:shadow-cyan-500/50 transition-all border-0"
            >
              <Link href="/auth/signin">Get Started</Link>
            </Button>
          </motion.div>
          
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="border-cyan-400 text-cyan-300 hover:bg-cyan-400/10 hover:shadow-lg hover:shadow-cyan-400/50 transition-all"
            >
              <Link href="#features">Learn More</Link>
            </Button>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-12 text-sm text-gray-500"
        >
          Powered by Next.js, FastAPI, and MongoDB
        </motion.div>
      </div>
    </section>
  );
}

function TypewriterComponent() {
  const [text, setText] = useState("");
  const fullText = "AI x Code x Collaboration";
  
  useEffect(() => {
    let i = 0;
    const typingInterval = setInterval(() => {
      if (i < fullText.length) {
        setText(fullText.substring(0, i + 1));
        i++;
      } else {
        clearInterval(typingInterval);
      }
    }, 100);

    return () => clearInterval(typingInterval);
  }, []);

  return (
    <>
      {text}
      <span className="text-cyan-400 blink">_</span>
    </>
  );
}
