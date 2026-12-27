"use client";

import { createElement, type ElementType } from "react";

type SplitTextProps = {
  text: string;
  as?: ElementType;
  className?: string;
  /** Split to characters (default) or whole words only. */
  unit?: "char" | "word";
  /** Extra class for each generated character span. */
  charClassName?: string;
  wordClassName?: string;
};

/**
 * Splits type into animatable spans while keeping it a single readable node
 * for assistive technology: the wrapper carries the sentence as its label and
 * the fragments are hidden from the accessibility tree.
 */
export function SplitText({
  text,
  as = "span",
  className,
  unit = "char",
  charClassName = "ac-char",
  wordClassName = "ac-word",
}: SplitTextProps) {
  const words = text.split(" ");

  return createElement(
    as,
    { className, "aria-label": text, role: "text" },
    <span aria-hidden="true">
      {words.map((word, w) => (
        <span className="ac-word" key={`${word}-${w}`}>
          {unit === "word" ? (
            <span className={wordClassName}>{word}</span>
          ) : (
            Array.from(word).map((char, c) => (
              <span className={charClassName} key={`${char}-${c}`}>
                {char}
              </span>
            ))
          )}
          {w < words.length - 1 ? <span className="ac-space"> </span> : null}
        </span>
      ))}
    </span>,
  );
}

/** A short, punchy line where every word gets its own mask for a reveal. */
export function MaskedLine({
  text,
  className,
  as = "span",
}: {
  text: string;
  className?: string;
  as?: ElementType;
}) {
  return createElement(
    as,
    { className, "aria-label": text, role: "text" },
    <span aria-hidden="true" style={{ display: "inline" }}>
      {text.split(" ").map((word, i) => (
        <span
          key={`${word}-${i}`}
          className="ac-mask-word"
          style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom" }}
        >
          <span className="ac-mask-inner" style={{ display: "inline-block", willChange: "transform" }}>
            {word}
          </span>
          <span className="ac-space"> </span>
        </span>
      ))}
    </span>,
  );
}
