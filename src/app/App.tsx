import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import gsap from "gsap";

/* ================= TYPES ================= */

type Thought = {
  id: number;
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  bornAt: number;
};

let ID = 100;

/* ================= AI (LLM READY – SAFE) ================= */

// This is REAL architecture, but disabled until you add a key
async function askLLM(prompt: string): Promise<string[]> {
  if (!import.meta.env.VITE_OPENAI_KEY) {
    // fallback logic-AI
    return ["Expand", "Clarify", "Challenge"];
  }

  // REAL LLM call (kept minimal & safe)
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${import.meta.env.VITE_OPENAI_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
    }),
  });

  const data = await res.json();
  return data.choices[0].message.content
    .split(",")
    .slice(0, 3);
}

/* ================= APP ================= */

export default function App() {
  /* ===== MEMORY ===== */
  const [thoughts, setThoughts] = useState<Thought[]>(() => {
    const saved = localStorage.getItem("co-think-memory");
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 1,
            text: "Idea",
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            bornAt: Date.now(),
          },
        ];
  });

  useEffect(() => {
    localStorage.setItem("co-think-memory", JSON.stringify(thoughts));
  }, [thoughts]);

  const refs = useRef<Map<number, HTMLDivElement>>(new Map());

  /* ===== CINEMA (SCROLL = TIME) ===== */
  const { scrollYProgress } = useScroll();
  const fade = useTransform(scrollYProgress, [0, 0.3], [1, 0.2]);
  const depth = useTransform(scrollYProgress, [0, 1], [1, 1.4]);

  /* ===== PHYSICS LOOP ===== */
  useEffect(() => {
    let running = true;

    const tick = () => {
      if (!running) return;

      setThoughts((prev) =>
        prev.map((a) => {
          let vx = a.vx - a.x * 0.0004;
          let vy = a.vy - a.y * 0.0004;

          prev.forEach((b) => {
            if (a.id === b.id) return;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.sqrt(dx * dx + dy * dy) + 0.01;
            const f = 0.002 / dist;
            vx += dx * f;
            vy += dy * f;
          });

          vx *= 0.92;
          vy *= 0.92;

          return {
            ...a,
            vx,
            vy,
            x: a.x + vx,
            y: a.y + vy,
          };
        })
      );

      requestAnimationFrame(tick);
    };

    tick();
    return () => {
      running = false;
    };
  }, []);

  /* ===== FOCUS + AI ===== */
  const focusThought = async (t: Thought) => {
    const ideas = await askLLM(t.text);

    setThoughts((prev) => [
      ...prev,
      ...ideas.map((w, i) => ({
        id: ID++,
        text: w.trim(),
        x: t.x + Math.cos(i) * 140,
        y: t.y + Math.sin(i) * 140,
        vx: 0,
        vy: 0,
        bornAt: Date.now(),
      })),
    ]);

    refs.current.forEach((el, id) => {
      gsap.to(el, {
        scale: id === t.id ? 1.25 : 0.85,
        opacity: id === t.id ? 1 : 0.35,
        duration: 0.6,
        ease: "power3.out",
      });
    });
  };

  /* ================= UI ================= */

  return (
    <motion.div
      style={{
        width: "100vw",
        height: "200vh", // cinema scroll space
        background: "#0a0a0a",
        color: "white",
      }}
    >
      <motion.div
        style={{
          position: "fixed",
          inset: 0,
          opacity: fade,
          scale: depth,
          overflow: "hidden",
        }}
      >
        {thoughts.map((t) => (
          <motion.div
            key={t.id}
            drag
            dragMomentum={false}
            onDrag={(e, info) => {
              t.x += info.delta.x;
              t.y += info.delta.y;
            }}
            onClick={() => focusThought(t)}
            ref={(el) => el && refs.current.set(t.id, el)}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: `translate(${t.x}px, ${t.y}px)`,
              padding: "14px 22px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.08)",
              backdropFilter: "blur(14px)",
              cursor: "grab",
              userSelect: "none",
              fontFamily: "Inter, system-ui, sans-serif",
            }}
          >
            {t.text}
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
