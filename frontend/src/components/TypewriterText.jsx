import React, { useState, useEffect } from "react";

export default function TypewriterText({
  phrases = [],
  typingSpeed = 42,
  deletingSpeed = 22,
  pauseMs = 1800,
}) {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [text, setText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!phrases.length) return;
    const current = phrases[phraseIdx % phrases.length];

    let timeout;
    if (!isDeleting && text === current) {
      timeout = setTimeout(() => setIsDeleting(true), pauseMs);
    } else if (isDeleting && text === "") {
      setIsDeleting(false);
      setPhraseIdx((i) => (i + 1) % phrases.length);
    } else {
      timeout = setTimeout(
        () => {
          setText(
            isDeleting
              ? current.slice(0, text.length - 1)
              : current.slice(0, text.length + 1)
          );
        },
        isDeleting ? deletingSpeed : typingSpeed
      );
    }

    return () => clearTimeout(timeout);
  }, [text, isDeleting, phraseIdx, phrases, typingSpeed, deletingSpeed, pauseMs]);

  return (
    <span className="font-mono text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
      {text}
      <span className="inline-block w-2 h-4 ml-0.5 align-middle bg-zinc-800 dark:bg-zinc-200 animate-cursor" />
    </span>
  );
}