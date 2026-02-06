import gsap from "gsap";

export function gsapPulse(element: HTMLElement) {
  gsap.fromTo(
    element,
    { scale: 0.9 },
    {
      scale: 1,
      duration: 1.2,
      repeat: -1,
      yoyo: true,
      ease: "power2.inOut",
    }
  );
}
