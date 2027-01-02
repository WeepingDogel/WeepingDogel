import type { gsap as GSAP } from "gsap";
// No permanent frame loop. Pointer easing runs only after actual input.
export function attachDepth(el: HTMLElement, gsap: typeof GSAP) {
  const layers = [
    [".sky", -5],
    [".orbit", 10],
    [".face", 4],
    [".starlight", 15],
  ] as const;
  const movers = layers.map(([selector, gain]) => {
    const node = el.querySelector(selector)!;
    const options = { duration: 0.48, ease: "power3.out" };
    const x = gsap.quickTo(node, "x", options),
      y = gsap.quickTo(node, "y", options);
    return (dx: number, dy: number) => {
      x(dx * gain);
      y(dy * gain);
    };
  });
  function move(e: PointerEvent) {
    if (e.pointerType === "touch" || !el.classList.contains("running")) return;
    const rect = el.getBoundingClientRect();
    const dx = (2 * (e.clientX - rect.left)) / rect.width - 1,
      dy = (2 * (e.clientY - rect.top)) / rect.height - 1;
    movers.forEach((set) => set(dx, dy));
  }
  function reset() {
    movers.forEach((set) => set(0, 0));
  }
  const events = new AbortController();
  const { signal } = events;
  el.addEventListener("pointermove", move, { signal, passive: true });
  el.addEventListener("pointerleave", reset, { signal });
  el.addEventListener("pointercancel", reset, { signal });
  el.addEventListener("click", reset, { signal });
  return () => events.abort();
}

// Reveal only once. Cards use their body so switching groups cannot fight the reveal.
export function revealSections(root: HTMLElement) {
  const tweens = new Set<Animation>();
  const sections = new IntersectionObserver(
    (entries) => {
      let index = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const node = entry.target;
        sections.unobserve(node);
        if (entry.boundingClientRect.top < 70 || document.hidden) continue;
        const tween = node.animate(
          [
            { opacity: 0.48, transform: "translateY(16px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          {
            duration: 480,
            delay: Math.min(index++, 4) * 65,
            easing: "cubic-bezier(.22,1,.36,1)",
            fill: "backwards",
          },
        );
        tween.onfinish = () => tweens.delete(tween);
        tweens.add(tween);
      }
    },
    { rootMargin: "0px 0px -4% 0px" },
  );
  root
    .querySelectorAll(
      ".block-section h2,.repo .card-body,#intro>div,#skills>div>ul,.skill-group,#devices .spec,#gh-stats a",
    )
    .forEach((node) => sections.observe(node));
  const footer = document.querySelector("footer");
  if (footer) sections.observe(footer);
  return () => {
    sections.disconnect();
    tweens.forEach((tween) => tween.cancel());
  };
}
