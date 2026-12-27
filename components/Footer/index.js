import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Socials from "../Socials";
import Button from "../Button";

// Terminal-style animation: >>> print("Let's work together!")
const PROMPT = ">>> ";
const CODE_PARTS = [
  { text: "print", className: "text-blue-500 dark:text-blue-400" },
  { text: "(", className: "" },
  {
    text: "\"Let's work together!\"",
    className: "text-green-600 dark:text-green-400",
  },
  { text: ")", className: "" },
];
const FULL_LENGTH = CODE_PARTS.reduce((n, part) => n + part.text.length, 0);
const OUTPUT = "Let's work together!";

const TypingPrompt = () => {
  const ref = useRef(null);
  const [started, setStarted] = useState(false);
  const [typed, setTyped] = useState(0);
  const [showOutput, setShowOutput] = useState(false);
  const [cursorOn, setCursorOn] = useState(true);

  // Start typing when the footer scrolls into view
  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) {
      setStarted(true);
      setTyped(FULL_LENGTH);
      setShowOutput(true);
      return;
    }
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setStarted(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Type one character at a time
  useEffect(() => {
    if (!started || typed >= FULL_LENGTH) return;
    const timer = setTimeout(
      () => setTyped((n) => n + 1),
      typed === 0 ? 400 : 70
    );
    return () => clearTimeout(timer);
  }, [started, typed]);

  // Show the output line once typing is done
  useEffect(() => {
    if (typed < FULL_LENGTH || showOutput) return;
    const timer = setTimeout(() => setShowOutput(true), 500);
    return () => clearTimeout(timer);
  }, [typed, showOutput]);

  // Blinking cursor
  useEffect(() => {
    const interval = setInterval(() => setCursorOn((c) => !c), 530);
    return () => clearInterval(interval);
  }, []);

  let remaining = typed;
  const visibleParts = CODE_PARTS.map((part, i) => {
    const shown = part.text.slice(0, Math.max(0, remaining));
    remaining -= part.text.length;
    return (
      <span key={i} className={part.className}>
        {shown}
      </span>
    );
  });

  const cursor = <span style={{ opacity: cursorOn ? 1 : 0 }}>▍</span>;

  return (
    <div
      ref={ref}
      className="font-mono text-base tablet:text-3xl laptop:text-5xl leading-relaxed"
    >
      <span className="sr-only">{OUTPUT}</span>
      <div aria-hidden="true">
        <div className="break-words">
          <span className="opacity-50">{PROMPT}</span>
          {visibleParts}
          {!showOutput && cursor}
        </div>
        <div style={{ visibility: showOutput ? "visible" : "hidden" }}>
          {OUTPUT}
        </div>
        <div style={{ visibility: showOutput ? "visible" : "hidden" }}>
          <span className="opacity-50">{PROMPT}</span>
          {showOutput && cursor}
        </div>
      </div>
    </div>
  );
};

const Footer = ({ showContact = true }) => {
  const router = useRouter();

  return (
    <>
      <div className="mt-5 laptop:mt-40 p-2 laptop:p-0">
        {showContact && (
          <div>
            <h1 className="text-2xl text-bold">Contact.</h1>
            <div className="mt-10">
              <TypingPrompt />
            </div>
            <div className="mt-8">
              <Button type="primary" onClick={() => router.push("/contact")}>
                Get in touch
              </Button>
            </div>
          </div>
        )}
        <div className="mt-10">
          <Socials />
        </div>
      </div>
      <h1 className="text-sm text-bold mt-2 laptop:mt-10 p-2 laptop:p-0">
        Made with ♥ by Carlo Leonardi
      </h1>
    </>
  );
};

export default Footer;
