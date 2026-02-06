import gsap from "gsap";

let breatheTween: gsap.core.Tween | null = null;

export function focusIn(target: HTMLElement) {
  gsap.set(target, {
    transformPerspective: 800,
    transformOrigin: "center center",
  });

  // Entrance focus
  gsap.fromTo(
    target,
    { scale: 0.95, opacity: 0 },
    {
      scale: 1,
      opacity: 1,
      duration: 1.2,
      ease: "power3.out",
    }
  );

  // Organic breathing (alive feel)
  breatheTween = gsap.to(target, {
    scale: 1.04,
    duration: 3.5,
    yoyo: true,
    repeat: -1,
    ease: "sine.inOut",
  });
}

export function focusOut(target: HTMLElement) {
  if (breatheTween) {
    breatheTween.kill();
    breatheTween = null;
  }

  gsap.to(target, {
    scale: 0.9,
    opacity: 0.3,
    duration: 0.6,
    ease: "power2.out",
  });
}

export function attachParallax(
  target: HTMLElement,
  strength: number = 30
) {
  function onMove(e: MouseEvent) {
    const { innerWidth, innerHeight } = window;

    const x = (e.clientX / innerWidth - 0.5) * strength;
    const y = (e.clientY / innerHeight - 0.5) * strength;

    // Inertial / cinematic response
    gsap.to(target, {
      x,
      y,
      duration: 1.2,
      ease: "power4.out",
    });
  }

  window.addEventListener("mousemove", onMove);

  return () => {
    window.removeEventListener("mousemove", onMove);
  };
}
