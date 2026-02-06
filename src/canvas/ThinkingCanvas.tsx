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

/* ================= AI (STUB FOR NOW) ================= */

async function askLLM(prompt: string): Promise<string[]> {
  return ["Expand", "Clarify", "Challenge"];
}

/* ================= COMPONENT ================= */

export default function ThinkingCanvas() {
  const [thoughts, setThoughts] = useState<Thought[]>([
    {
      id: 1,
      text: "Idea",
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      bornAt: Date.now(),
    },
  ]);

  const refs = useRef<Map<number, HTMLDivElement>>(new Map());

  /* ===== CINEMA ===== */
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
        text: w,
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

  return (
    <motion.div
      style={{
        width: "100vw",
        height: "200vh",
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
