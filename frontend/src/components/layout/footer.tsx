"use client";

import { motion } from "framer-motion";

export function Footer() {
  return (
    <footer className="border-t border-cyan-400/20 mt-16 bg-black/40 backdrop-blur-sm relative z-10">
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center text-sm text-gray-400 font-mono"
        >
          <p className="flex items-center justify-center gap-2">
            <span className="text-cyan-400">&gt;</span>
            <span>Built with</span>
            <span className="text-purple-400">💜</span>
            <span>for developers</span>
            <span className="text-cyan-400 blink">_</span>
          </p>
          <p className="mt-2 text-gray-500">
            &copy; 2025 DevCentral. All rights reserved.
          </p>
        </motion.div>
      </div>
    </footer>
  );
}
