// Originkit: stagger-text-rise (converted to JSX; reduced-motion guard added)
import { useEffect, useCallback, useMemo } from "react";
import { motion, useAnimate, stagger, useReducedMotion } from "framer-motion";

export default function StaggerTextRise({
  text = "Staggered Letters",
  font = {},
  color = "#111",
  tag = "h1",
  y = 40,
  startOpacity = 0,
  transition = { type: "tween", ease: [0.22, 1, 0.36, 1], duration: 0.9 },
  staggerMs = 28,
  delayMs = 0,
}) {
  const [scope, animate] = useAnimate();
  const reduce = useReducedMotion();
  const o = startOpacity / 100;

  const run = useCallback(() => {
    if (!scope.current) return;
    animate(".char", { y: 0, opacity: 1 }, { ...transition, delay: stagger(staggerMs / 1000) });
  }, [animate, scope, transition, staggerMs]);

  useEffect(() => {
    if (reduce) return;
    const t = setTimeout(run, 50 + delayMs);
    return () => clearTimeout(t);
  }, [run, reduce, delayMs]);

  const chars = useMemo(() => text.split(""), [text]);
  const MotionTag = motion[tag];

  return (
    <MotionTag ref={scope} aria-label={text} style={{ margin: 0, display: "block", whiteSpace: "pre-wrap", color, ...font }}>
      {chars.map((c, i) => (
        <motion.span key={i} aria-hidden className="char" style={{ display: "inline-block", opacity: reduce ? 1 : o, y: reduce ? 0 : y }}>
          {c === " " ? " " : c}
        </motion.span>
      ))}
    </MotionTag>
  );
}
