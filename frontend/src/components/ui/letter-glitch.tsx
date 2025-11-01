"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface LetterGlitchProps {
  text: string;
  className?: string;
  speed?: number;
  charset?: string;
}

export function LetterGlitch({
  text,
  className,
  speed = 50,
  charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?",
}: LetterGlitchProps) {
  const textRef = useRef<HTMLSpanElement>(null);
  const originalText = useRef(text);

  useEffect(() => {
    originalText.current = text;
    if (!textRef.current) return;

    let iteration = 0;
    const interval = setInterval(() => {
      if (!textRef.current) return;

      textRef.current.innerText = text
        .split("")
        .map((letter, index) => {
          if (index < iteration) {
            return text[index];
          }
          return charset[Math.floor(Math.random() * charset.length)];
        })
        .join("");

      if (iteration >= text.length) {
        clearInterval(interval);
      }

      iteration += 1 / 3;
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed, charset]);

  return (
    <span ref={textRef} className={cn("font-mono", className)}>
      {text}
    </span>
  );
}
