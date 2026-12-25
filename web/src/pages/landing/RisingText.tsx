import { useEffect, useRef, useState, type CSSProperties } from "react";

interface RisingTextProps {
  text: string;
  // Leave out to start when the text scrolls into view.
  shown?: boolean;
}

// Each letter rises from behind the bottom edge of its word.
export function RisingText({ text, shown }: RisingTextProps) {
  const element = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  const waitsForScroll = shown === undefined;

  useEffect(() => {
    if (!waitsForScroll || !element.current) {
      return;
    }

    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          watcher.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    watcher.observe(element.current);

    return () => watcher.disconnect();
  }, [waitsForScroll]);

  let position = 0;

  return (
    <span
      ref={element}
      className={(shown ?? seen) ? "rising rising-shown" : "rising"}
    >
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, wordIndex) => (
          <span key={wordIndex}>
            {wordIndex > 0 && " "}
            <span className="rising-word">
              {[...word].map((letter, letterIndex) => (
                <span
                  key={letterIndex}
                  className="rising-letter"
                  style={{ "--position": position++ } as CSSProperties}
                >
                  {letter}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
