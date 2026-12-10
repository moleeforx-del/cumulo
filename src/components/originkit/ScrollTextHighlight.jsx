// Originkit: scroll-text-highlight (converted to JSX; demo 100dvh padding removed; reduced-motion guard added)
import { Fragment, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function ScrollTextHighlight({
  text,
  font = {},
  dimColor = "rgba(255,255,255,0.18)",
  highlightColor = "#fff",
  scrollStart = "top 80%",
  scrollEnd = "bottom 45%",
  className = "",
}) {
  const ref = useRef(null);
  const words = text.trim().split(/\s+/);

  useEffect(() => {
    const p = ref.current;
    if (!p) return;
    const targets = p.querySelectorAll(".word");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(targets, { color: highlightColor });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.set(targets, { color: dimColor });
      gsap.to(targets, {
        color: highlightColor,
        stagger: 0.1,
        scrollTrigger: { trigger: p, start: scrollStart, end: scrollEnd, scrub: true },
      });
    }, p);
    return () => ctx.revert();
  }, [text, dimColor, highlightColor, scrollStart, scrollEnd]);

  return (
    <p ref={ref} className={className} style={{ margin: 0, color: dimColor, ...font }}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="word" style={{ color: dimColor }}>{w}</span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </p>
  );
}
