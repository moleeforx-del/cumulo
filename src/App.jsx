import { useEffect, useId, useRef, useState } from "react";
import { motion, useScroll, useTransform, useInView, useReducedMotion } from "framer-motion";
import StaggerTextRise from "./components/originkit/StaggerTextRise";
import ScrollTextHighlight from "./components/originkit/ScrollTextHighlight";
import SmokyText from "./components/originkit/SmokyText";
import Tilt from "./components/originkit/Tilt";
import FibreTear from "./components/originkit/FibreImageTear";
import CursorImageTrail from "./components/originkit/CursorImageTrail";
import RollingCounter from "./components/originkit/RollingCounter";

// Pixel size of a box, for Originkit components that take fixed card sizes.
function useSize() {
  const ref = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, size];
}

const headFont = {
  fontFamily: "'Instrument Serif', Georgia, serif",
  fontSize: "clamp(2.75rem, 7vw, 5.75rem)",
  lineHeight: 0.98,
  letterSpacing: "-0.03em",
  textAlign: "center",
  fontWeight: 400,
};

const Pill = ({ children, dark }) => (
  <span className={`inline-flex items-center gap-2 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider border ${dark ? "border-white/20 text-stone bg-white/5" : "border-choc/15 bg-white text-choc"}`}>
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden><circle cx="5" cy="5" r="4" fill="none" stroke="currentColor" /><circle cx="5" cy="5" r="1.5" fill="currentColor" /></svg>
    {children}
  </span>
);

// Torn-paper edge in the colour of the section below: a pale fibre rim under the
// paper, both roughened by an SVG turbulence filter so no two tears repeat.
let tornSeed = 3;
function Torn({ color, rim = "#F7F4EC" }) {
  const id = useId().replace(/:/g, "");
  const [seed] = useState(() => (tornSeed += 7));
  const shape = (top) => {
    let d = `M0,40 L0,${top}`;
    for (let x = 0; x <= 1440; x += 24) d += ` L${x},${(top + Math.sin(x / 97 + seed) * 4 + Math.sin(x / 31 + seed * 2) * 2).toFixed(1)}`;
    return d + " L1440,40 Z";
  };
  return (
    <svg className="block w-full h-6 md:h-10 -mb-px" viewBox="0 0 1440 40" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <filter id={`r${id}`} x="-2%" y="-60%" width="104%" height="220%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.6" numOctaves="4" seed={seed} />
          <feDisplacementMap in="SourceGraphic" scale="16" />
        </filter>
        <filter id={`f${id}`} x="-2%" y="-60%" width="104%" height="220%">
          <feTurbulence type="fractalNoise" baseFrequency="0.05 0.9" numOctaves="4" seed={seed + 3} />
          <feDisplacementMap in="SourceGraphic" scale="10" />
        </filter>
      </defs>
      <path d={shape(14)} fill={rim} filter={`url(#r${id})`} />
      <path d={shape(20)} fill={color} filter={`url(#f${id})`} />
    </svg>
  );
}

function Nav() {
  return (
    <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between p-3 md:p-5">
      <a href="#" className="flex items-stretch bg-white/95 border border-choc/10 shadow-sm">
        <span className="flex items-center gap-2 pl-3 pr-6 md:pr-16 py-2 font-serif text-2xl leading-none text-choc">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden><path d="M4 13a4 4 0 0 1 1-7.9A5 5 0 0 1 14.6 6 3.5 3.5 0 0 1 16 13Z" fill="#7A2E2E" /></svg>
          Cumulo
        </span>
        <span className="grid place-items-center w-10 bg-oxblood text-stone" aria-hidden>
          <svg width="16" height="10" viewBox="0 0 16 10"><path d="M0 1h16M0 9h16" stroke="currentColor" strokeWidth="1.4" /></svg>
        </span>
      </a>
      <nav className="flex items-center gap-1 md:gap-2 text-sm">
        <a href="#wholesale" className="hidden sm:inline px-4 py-2.5 text-stone hover:text-white">Wholesale</a>
        <a href="#lots" className="px-4 py-2.5 bg-oxblood text-stone hover:bg-choc transition-colors">Shop beans</a>
      </nav>
    </header>
  );
}

// Hovering the steam makes it swirl: a second copy of the hero, run through an
// animated turbulence filter, shows only around the pointer and only over the
// smoke and clouds, so the statue never warps.
function HoverSmoke() {
  const ref = useRef(null);
  const disp = useRef(null);
  const glow = useRef(null);
  const canvas = useRef(null);
  useEffect(() => {
    const el = ref.current, host = el.parentElement.parentElement;
    let target = 0, cur = 0, raf = 0;
    const tick = () => {
      cur += (target - cur) * 0.08;
      disp.current?.setAttribute("scale", cur.toFixed(1));
      el.style.opacity = Math.min(1, cur / 18).toFixed(3);
      glow.current.style.opacity = Math.min(1, cur / 30).toFixed(3);
      raf = Math.abs(target - cur) > 0.2 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    // soft smoke puffs that leave the cursor and rise
    const cv = canvas.current, ctx = cv.getContext("2d"), puffs = [];
    let last = 0, loop = 0;
    const puff = (x, y) => {
      const now = performance.now(); if (now - last < 35) return; last = now;
      puffs.push({ x, y, vx: (Math.random() - 0.5) * 0.6, vy: -0.5 - Math.random() * 0.7, r: 10 + Math.random() * 14, a: 0.32, life: 0 });
      if (puffs.length > 60) puffs.shift();
      if (!loop) loop = requestAnimationFrame(draw);
    };
    const draw = () => {
      const w = cv.clientWidth, h = cv.clientHeight, d = devicePixelRatio || 1;
      if (cv.width !== w * d) { cv.width = w * d; cv.height = h * d; }
      ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h);
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i]; p.life++; p.x += p.vx + Math.sin(p.life / 14 + p.r) * 0.4; p.y += p.vy; p.r += 0.45; p.a *= 0.975;
        if (p.a < 0.01) { puffs.splice(i, 1); continue; }
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(247,240,228,${p.a})`); g.addColorStop(1, "rgba(247,240,228,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
      }
      loop = puffs.length ? requestAnimationFrame(draw) : 0;
    };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      for (const n of [el, glow.current]) { n.style.setProperty("--mx", `${e.clientX - r.left}px`); n.style.setProperty("--my", `${e.clientY - r.top}px`); }
      target = 52; kick(); puff(e.clientX - r.left, e.clientY - r.top);
    };
    const leave = () => { target = 0; kick(); };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(loop); host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); };
  }, []);
  const mask = "radial-gradient(circle 300px at var(--mx, -999px) var(--my, -999px), #000 25%, transparent 75%), radial-gradient(ellipse 40% 46% at 70% 34%, #000 50%, transparent 100%)";
  return (
    <>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter id="smoke-swirl" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.018" numOctaves="3" seed="4">
            <animate attributeName="baseFrequency" dur="9s" values="0.011 0.018;0.015 0.024;0.011 0.018" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap ref={disp} in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <img
        ref={ref}
        src="images/hero.jpg"
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[46%_40%] md:object-[30%_40%]"
        style={{ opacity: 0, filter: "url(#smoke-swirl) brightness(1.06)", WebkitMaskImage: mask, maskImage: mask, WebkitMaskComposite: "source-in", maskComposite: "intersect" }}
      />
      <div ref={glow} aria-hidden className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ opacity: 0, background: "radial-gradient(circle 260px at var(--mx, -999px) var(--my, -999px), rgba(255,226,190,0.85), transparent 70%)" }} />
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
    </>
  );
}

function Hero() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, reduce ? 1.04 : 1.14]);
  return (
    <section ref={ref} className="relative">
      <div className="relative h-[62svh] md:h-[78svh] min-h-[420px] overflow-hidden bg-choc">
        <motion.div style={{ y, scale }} className="absolute inset-0">
          <img
            src="images/hero.jpg"
            alt="Marble statue of a Roman goddess holding a copper coffee pot whose steam turns into clouds, behind a torn oxblood sky"
            className="absolute inset-0 h-full w-full object-cover object-[46%_40%] md:object-[30%_40%]"
          />
          {!reduce && <HoverSmoke />}
        </motion.div>
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-choc/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0"><Torn color="#E4E0D3" /></div>
      </div>

      <div className="relative mx-auto max-w-4xl px-5 pt-8 pb-16 text-center">
        <div className="flex items-center justify-center gap-3 text-sm text-warm">
          <span className="hidden sm:block h-px w-16 bg-choc/15" />
          <span className="text-choc/80">Roasted Tuesday &amp; Friday at 14 Mill Lane</span>
          <span className="hidden sm:block h-px w-16 bg-choc/15" />
        </div>
        <div className="mt-7">
          <StaggerTextRise text="Small-batch coffee," font={headFont} color="#2E1A17" />
          <p className="sr-only">roasted like art</p>
          <div aria-hidden="true">
            <SmokyText text="roasted like art" font={{ ...headFont, fontStyle: "italic" }} color="#8C8279" intensity={7} animationMode="inPlace" appearTransition={{ type: "tween", ease: "easeOut", duration: 2.4, delay: 0.5 }} />
          </div>
        </div>
        <p className="mx-auto mt-6 max-w-md text-warm">
          Twelve-kilo lots, roasted by hand every Tuesday and Friday, shipped within a day of leaving the drum.
        </p>
        <div className="mt-8 flex justify-center gap-2">
          <a href="#lots" className="bg-oxblood px-6 py-3 text-sm text-stone hover:bg-choc transition-colors">This week's lots</a>
          <a href="#subscribe" className="bg-white px-6 py-3 text-sm text-choc border border-choc/10 hover:border-choc/40 transition-colors">Subscribe</a>
        </div>
      </div>
    </section>
  );
}

const facts = ["Guji Hambela, Ethiopia", "Finca La Loma, Colombia", "Huehue Alto, Guatemala", "12-kilo lots", "96-hour rest", "Roasted Tuesday & Friday", "Tasting Saturdays at 10"];

function CafeStrip() {
  const row = [...facts, ...facts];
  return (
    <section aria-label="On the roaster this week" className="border-y border-choc/15 overflow-hidden bg-stone">
      <div className="marquee flex w-max">
        {row.map((c, i) => (
          <div key={i} aria-hidden={i >= facts.length} className="flex h-20 shrink-0 items-center gap-8 px-8 font-serif text-2xl text-choc/60">
            {c}<span className="h-2 w-2 rotate-45 bg-oxblood/60" aria-hidden />
          </div>
        ))}
      </div>
    </section>
  );
}

const tabs = [
  { id: "Source", title: ["Bought by the farm,", "not the container"], body: "We buy whole lots from eleven farms we visit every harvest, and pay on average 2.4× the fair-trade floor.", items: [["Direct trade", "Same farms, every year"], ["Cupped at origin", "86+ points or we pass"], ["Paid up front", "Before the beans ship"], ["Traceable", "Down to the hillside plot"]] },
  { id: "Roast", title: ["Twelve kilos", "at a time"], body: "A 1962 Probat drum, a thermometer, and a roaster who tastes every batch. Each lot gets its own curve.", items: [["Hand-logged curves", "Every batch, every time"], ["Light to medium", "Sweetness over smoke"], ["Twice a week", "Tuesday and Friday"], ["Cupped daily", "Nothing ships untasted"]] },
  { id: "Rest", title: ["Patience is", "an ingredient"], body: "Beans rest four days to de-gas before they're packed, so your first cup tastes like your tenth.", items: [["4-day rest", "For filter and espresso"], ["Valve bags", "Compostable, nitrogen-free"], ["Roast date printed", "No best-before guesswork"], ["Small runs", "Never more than we can sell"]] },
  { id: "Ship", title: ["From drum to door", "in two days"], body: "Packed by the same hands that roasted it, carbon-neutral post, and a tasting card in every bag.", items: [["Ships in 24h", "From roast day"], ["Plastic-free", "Paper, card and twine"], ["Tasting cards", "Brew guide per lot"], ["Pause anytime", "Subscriptions flex"]] },
];

function RoastCard() {
  // ponytail: static sample curve, not live roast data
  const pts = [[0, 70], [10, 52], [20, 46], [30, 40], [40, 33], [50, 27], [60, 22], [70, 18], [80, 15], [90, 13], [100, 12]];
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x * 2.6},${y}`).join(" ");
  return (
    <div className="w-60 sm:w-72 bg-white/95 backdrop-blur border border-choc/10 shadow-xl p-4 text-choc">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium">Roast curve · Lot 27</span>
        <span className="font-mono text-[10px] bg-oxblood/10 text-oxblood px-1.5 py-0.5">FROM THE LOG</span>
      </div>
      <svg viewBox="0 0 260 80" className="mt-3 w-full" aria-label="Bean temperature rising over a 10 minute roast">
        {[20, 40, 60].map((y) => <line key={y} x1="0" x2="260" y1={y} y2={y} stroke="#E4E0D3" strokeDasharray="3 3" />)}
        <path d={d} fill="none" stroke="#7A2E2E" strokeWidth="2" />
        <circle cx="182" cy="18" r="4" fill="#7A2E2E" />
      </svg>
      <div className="mt-2 grid grid-cols-3 text-[10px] text-warm font-mono">
        <span>CHARGE 0:00</span><span className="text-center">1ST CRACK 8:12</span><span className="text-right">DROP 9:40</span>
      </div>
    </div>
  );
}

function FeatureTear() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  return (
    <div ref={ref} className="relative w-full aspect-square overflow-hidden">
      <FibreTear play={inView} background="#E4E0D3" paper="#E4E0D3" images={[{ fill: "#D9D3C2" }, { image: { src: "images/feature.jpg" } }]} style={{ position: "absolute", inset: 0 }} />
      <span className="sr-only">Marble statue hands cupping ripe red coffee cherries, emerging from torn paper clouds</span>
    </div>
  );
}

function LotPhoto({ slug, name }) {
  const [ref, { w, h }] = useSize();
  return (
    <div ref={ref} className="absolute inset-0">
      {w > 0 && <Tilt image={`images/lot-${slug}.jpg`} alt={`Illustration for ${name}`} cardWidth={w} cardHeight={h} scale={100} tilt={9} corner={0} shade={60} background="transparent" />}
    </div>
  );
}

function Process() {
  const [active, setActive] = useState(tabs[1].id);
  const t = tabs.find((x) => x.id === active);
  return (
    <section id="process" className="mx-auto max-w-7xl px-5 py-20 md:py-28 grid gap-12 lg:grid-cols-2 items-center">
      <div>
        <div role="tablist" aria-label="How we work" className="inline-flex p-1 bg-oxblood w-full sm:w-auto">
          {tabs.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === active} onClick={() => setActive(x.id)}
              className={`relative flex-1 sm:flex-none px-3 sm:px-6 py-2 text-sm transition-colors ${x.id === active ? "text-choc" : "text-stone/85 hover:text-white"}`}>
              {x.id === active && <motion.span layoutId="tab" className="absolute inset-0 bg-white" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
              <span className="relative">{x.id}</span>
            </button>
          ))}
        </div>
        <motion.div key={t.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h2 className="mt-10 font-serif text-5xl md:text-6xl leading-[0.95] tracking-tight">{t.title[0]}<br /><span className="text-warm italic">{t.title[1]}</span></h2>
          <p className="mt-5 max-w-md text-warm">{t.body}</p>
          <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-7 max-w-lg">
            {t.items.map(([a, b]) => (
              <div key={a} className="flex gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-oxblood" aria-hidden />
                <div><dt className="font-medium">{a}</dt><dd className="text-sm text-warm">{b}</dd></div>
              </div>
            ))}
          </dl>
        </motion.div>
      </div>
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.9 }} className="relative">
        <FeatureTear />
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.4, duration: 0.8 }} className="absolute top-4 right-4 md:top-8 md:right-8">
          <RoastCard />
        </motion.div>
      </motion.div>
    </section>
  );
}

function CountUp({ to, suffix = "", prefix = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) return setN(to);
    let raf, start;
    const step = (ts) => {
      start ??= ts;
      const p = Math.min((ts - start) / 1600, 1);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, reduce]);
  return <span ref={ref}>{prefix}{n.toLocaleString()}{suffix}</span>;
}

function Story() {
  return (
    <section id="about" className="bg-choc text-stone">
      <div className="bg-stone"><Torn color="#2E1A17" /></div>
      <div className="mx-auto max-w-5xl px-5 py-20 md:py-28 text-center">
        <Pill dark>About us</Pill>
        <ScrollTextHighlight
          className="mt-10 font-serif text-[2rem] sm:text-5xl md:text-6xl leading-[1.05] tracking-tight"
          text="Cumulo began in 2014 as one secondhand drum in a former bakery. We still roast the way we started: small lots, long rests, and a cup tasted before every bag is sealed, because great coffee should feel as considered as a painting."
          dimColor="rgba(228,224,211,0.22)"
          highlightColor="#E4E0D3"
        />
        <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone/20">
          {[[11, "", "Partner farms, every harvest"], [12, " kg", "Largest batch we roast"], [96, " hrs", "Rest before every bag ships"]].map(([n, s, l]) => (
            <div key={l} className="py-6 sm:py-0">
              <div className="font-serif text-6xl md:text-7xl"><CountUp to={n} suffix={s} /></div>
              <div className="mt-2 text-sm text-stone/60">{l}</div>
            </div>
          ))}
        </div>
      </div>
      <Torn color="#7A2E2E" />
    </section>
  );
}

const lots = [
  { name: "Guji Hambela", origin: "Ethiopia · Washed", notes: [["Jasmine"], ["bergamot"], ["white peach"]], price: 21, slug: "guji" },
  { name: "Finca La Loma", origin: "Colombia · Honey", notes: [["Cacao"], ["red apple"], ["panela"]], price: 19, slug: "laloma" },
  { name: "Huehue Alto", origin: "Guatemala · Natural", notes: [["Plum"], ["molasses"], ["clove"]], price: 20, slug: "huehue" },
];

function Lots() {
  return (
    <section id="lots" className="bg-oxblood text-stone">
      <div className="mx-auto max-w-7xl px-5 py-20 md:py-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <Pill dark>On the roaster</Pill>
            <h2 className="mt-6 font-serif text-5xl md:text-6xl leading-[0.95] tracking-tight">This week's lots<br /><span className="italic text-stone/55">while they last</span></h2>
          </div>
          <p className="max-w-sm text-stone/70">Three coffees, roasted Friday. When a lot sells out it's gone until next harvest.</p>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {lots.map((l, i) => (
            <motion.article key={l.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ delay: i * 0.12, duration: 0.8 }}
              className="group bg-choc border border-white/10 flex flex-col">
              <div className="relative aspect-[4/5] overflow-hidden">
                <LotPhoto slug={l.slug} name={l.name} />
                <div className="pointer-events-none absolute inset-x-5 bottom-5 bg-white p-4 text-choc shadow-xl">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-warm">Tastes like</div>
                  <p className="mt-1 font-serif text-2xl leading-tight">{l.notes.map(([n]) => n).join(", ")}</p>
                </div>
              </div>
              <div className="flex items-end justify-between p-5">
                <div><h3 className="font-serif text-3xl">{l.name}</h3><p className="text-sm text-stone/60">{l.origin}</p></div>
                <a href="#subscribe" className="font-mono text-xs border border-stone/30 px-3 py-2 hover:bg-stone hover:text-choc transition-colors" aria-label={`Add ${l.name}, ${l.price} dollars`}>${l.price} / 250g</a>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
      <Torn color="#E4E0D3" />
    </section>
  );
}

const methods = [
  { id: "Pour-over", dose: 15, water: 250, grind: "Medium-fine, like sea salt", time: "3:00", temp: 94,
    steps: ["Rinse the paper and warm the cup.", "Pour twice the coffee's weight in water and wait 40 seconds.", "Pour the rest in slow circles, in three goes.", "Let it drain. Swirl before you drink."] },
  { id: "AeroPress", dose: 17, water: 220, grind: "Fine, like table salt", time: "2:00", temp: 90,
    steps: ["Turn the press upside down and add the coffee.", "Pour all the water and stir five times.", "Cap it, wait a minute and a half.", "Flip it onto the cup and press for 30 seconds."] },
  { id: "Moka pot", dose: 18, water: 180, grind: "Fine, a little coarser than espresso", time: "4:30", temp: 100,
    steps: ["Fill the base with just-boiled water to the valve.", "Fill the basket level. Don't press it down.", "Medium heat, lid open.", "Take it off when it starts to gurgle. Cool the base under the tap."] },
];

function Brew() {
  const [active, setActive] = useState(methods[0].id);
  const [cups, setCups] = useState(2);
  const m = methods.find((x) => x.id === active);
  const stats = [["Coffee", `${m.dose * cups} g`], ["Water", `${m.water * cups} g`], ["Water temp", `${m.temp}°C`], ["Brew time", m.time]];
  return (
    <section id="brew" className="mx-auto max-w-7xl px-5 py-20 md:py-28">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <Pill>Brew guide</Pill>
          <h2 className="mt-6 font-serif text-5xl md:text-6xl leading-[0.95] tracking-tight">Brew it at home<br /><span className="italic text-warm">the way we do</span></h2>
        </div>
        <p className="max-w-sm text-warm">Pick how you brew and how many cups. The recipe changes to match.</p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.05fr_1fr]">
        <div className="bg-white border border-choc/10 p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div role="tablist" aria-label="Brew method" className="inline-flex p-1 bg-oxblood">
              {methods.map((x) => (
                <button key={x.id} role="tab" aria-selected={x.id === active} onClick={() => setActive(x.id)}
                  className={`relative px-3 sm:px-5 py-2 text-sm transition-colors ${x.id === active ? "text-choc" : "text-stone/85 hover:text-white"}`}>
                  {x.id === active && <motion.span layoutId="brewtab" className="absolute inset-0 bg-white" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
                  <span className="relative">{x.id}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-warm">Cups</span>
              <div className="h-[56px]">
                <RollingCounter count={{ value: 2, min: 1, max: 8 }} onChange={setCups} theme="light" scale={100} corner={0}
                  font={{ fontFamily: "Inter", fontWeight: 500, fontSize: 24 }} textColor="#2E1A17"
                  buttons={{ buttonColor: "#E4E0D3", iconColor: "#2E1A17", iconSize: 16, iconWeight: 2.2 }}
                  motion={{ bounce: 45, stagger: 45, blur: 50 }} sound={false} soundVolume={0} />
              </div>
            </div>
          </div>
          <dl className="mt-8 grid grid-cols-2 sm:grid-cols-4 border-t border-choc/10">
            {stats.map(([k, v]) => (
              <div key={k} className="pt-5 pr-3">
                <dt className="text-xs text-warm">{k}</dt>
                <dd className="mt-1 overflow-hidden font-serif text-4xl">
                  <motion.span key={v} className="block" initial={{ y: "100%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>{v}</motion.span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-warm">Grind: <span className="text-choc">{m.grind}</span></p>
        </div>

        <ol className="space-y-3">
          {m.steps.map((st, i) => (
            <motion.li key={active + i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-start gap-5 border-b border-choc/15 pb-4">
              <span className="font-serif text-5xl leading-none text-oxblood">{i + 1}</span>
              <span className="pt-2 text-lg">{st}</span>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function TastingRoom() {
  const trail = ["images/hero.jpg", "images/lot-guji.jpg", "images/feature.jpg", "images/lot-laloma.jpg", "images/lot-huehue.jpg"];
  return (
    <section id="visit" className="bg-choc text-stone">
      <div className="bg-stone"><Torn color="#2E1A17" /></div>
      <CursorImageTrail
        images={trail}
        imageWidth={190}
        imageHeight={240}
        radius={0}
        frequency={38}
        visibleFor={1}
        labelText=""
        showLabel={false}
        style={{ width: "100%", height: "auto", cursor: "crosshair" }}
      >
        <div className="mx-auto max-w-7xl px-5 py-24 md:py-36 text-center">
          <Pill dark>The tasting room</Pill>
          <h2 className="mt-8 font-serif text-[3.25rem] sm:text-7xl md:text-[7.5rem] leading-[0.9] tracking-tight">Come taste it<br /><span className="italic text-stone/55">warm, at the bar</span></h2>
          <p className="mx-auto mt-8 max-w-md text-stone/70">Every Saturday at ten we pour the week's three lots side by side, free, at the roastery. No booking, eight stools.</p>
          <p className="mt-4 hidden md:block font-mono text-[11px] uppercase tracking-wider text-stone/40">Move your cursor around</p>
        </div>
        <div className="relative mx-auto max-w-7xl px-5 pb-20"><div className="grid gap-px bg-stone/15 border border-stone/15 sm:grid-cols-3 text-left">
          {[["Where", "14 Mill Lane, in the old bakery"], ["When", "Thursday to Sunday, 8 till 3"], ["Tasting", "Saturdays at 10, free"]].map(([a, b]) => (
            <div key={a} className="bg-choc p-6"><div className="font-mono text-xs uppercase text-stone/40">{a}</div><div className="mt-2 font-serif text-3xl">{b}</div></div>
          ))}
        </div></div>
      </CursorImageTrail>
      <Torn color="#E4E0D3" />
    </section>
  );
}

function Subscribe() {
  const [sent, setSent] = useState(false);
  return (
    <section id="subscribe" className="mx-auto max-w-7xl px-5 py-20 md:py-28 grid gap-12 lg:grid-cols-[1.1fr_1fr] items-center">
      <div>
        <Pill>Subscription</Pill>
        <h2 className="mt-6 font-serif text-5xl md:text-7xl leading-[0.95] tracking-tight">A new lot,<br /><span className="italic text-warm">every other Friday</span></h2>
        <p className="mt-6 max-w-md text-warm">Our roaster picks the coffee, you pick the rhythm. Free shipping, skip or pause any time, and a hand-written tasting card in every bag.</p>
        <p id="wholesale" className="mt-10 text-sm text-choc/80">Run a café? <a href="mailto:wholesale@cumulo.coffee" className="underline decoration-oxblood underline-offset-4">Ask about wholesale</a>, we roast to your menu.</p>
      </div>
      <div className="relative">
        <img src="images/hero.jpg" alt="" className="absolute -inset-4 md:-inset-8 h-[calc(100%+2rem)] md:h-[calc(100%+4rem)] w-[calc(100%+2rem)] md:w-[calc(100%+4rem)] object-cover object-[80%_20%] opacity-90" />
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="relative bg-white border border-choc/10 shadow-xl p-6 md:p-8 space-y-5">
          {sent ? (
            <p role="status" className="font-serif text-3xl py-10 text-center">Thank you. Your first bag roasts this Friday.</p>
          ) : (
            <>
              <fieldset>
                <legend className="text-xs font-mono uppercase tracking-wider text-warm">How do you brew?</legend>
                <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                  {["Filter", "Espresso", "Both"].map((b, i) => (
                    <label key={b} className="cursor-pointer">
                      <input type="radio" name="brew" defaultChecked={!i} className="peer sr-only" />
                      <span className="block text-center border border-choc/15 py-2.5 peer-checked:bg-oxblood peer-checked:text-stone peer-checked:border-oxblood peer-focus-visible:outline-2 peer-focus-visible:outline-crema">{b}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="block">
                <span className="text-xs font-mono uppercase tracking-wider text-warm">Bags per delivery</span>
                <select className="mt-2 w-full border border-choc/15 bg-white px-3 py-2.5 text-sm">
                  <option>1 × 250g — $19</option><option>2 × 250g — $36</option><option>1kg — $64</option>
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-mono uppercase tracking-wider text-warm">Email</span>
                <input type="email" required placeholder="you@example.com" className="mt-2 w-full border border-choc/15 px-3 py-2.5 text-sm" />
              </label>
              <button className="w-full bg-oxblood text-stone py-3 text-sm hover:bg-choc transition-colors">Start my subscription</button>
            </>
          )}
        </form>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-choc text-stone/70">
      <div className="bg-stone"><Torn color="#2E1A17" /></div>
      <div className="mx-auto max-w-7xl px-5 pt-14 pb-10 grid gap-10 md:grid-cols-4 text-sm">
        <div className="md:col-span-2">
          <div className="font-serif text-5xl text-stone">Cumulo</div>
          <p className="mt-3 max-w-xs">Small-batch specialty coffee. Roastery &amp; tasting bar, 14 Mill Lane. Open Thu–Sun, 8–3.</p>
        </div>
        <ul className="space-y-2"><li className="font-mono text-xs uppercase text-stone/40 mb-3">Coffee</li><li><a href="#lots" className="hover:text-stone">This week's lots</a></li><li><a href="#subscribe" className="hover:text-stone">Subscriptions</a></li><li><a href="#wholesale" className="hover:text-stone">Wholesale</a></li></ul>
        <ul className="space-y-2"><li className="font-mono text-xs uppercase text-stone/40 mb-3">Roastery</li><li><a href="#process" className="hover:text-stone">How we roast</a></li><li><a href="#about" className="hover:text-stone">Our story</a></li><li><a href="mailto:hello@cumulo.coffee" className="hover:text-stone">hello@cumulo.coffee</a></li></ul>
      </div>
      <div className="mx-auto max-w-7xl px-5 py-6 border-t border-stone/10 font-mono text-[11px] text-stone/40 flex justify-between">
        <span>© 2026 Cumulo Coffee Roasters</span><span>/Roasted Tue &amp; Fri/</span>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <CafeStrip />
        <Process />
        <Story />
        <Lots />
        <Brew />
        <TastingRoom />
        <Subscribe />
      </main>
      <Footer />
    </>
  );
}
