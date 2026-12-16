// Shared motion language: one easing family, a few durations, consistent stagger.
export const EASE_OUT = [0.16, 1, 0.3, 1];
export const EASE_IN_OUT = [0.65, 0, 0.35, 1];

export const DURATION = { fast: 0.28, base: 0.7, slow: 1 };

// Reveal once, shortly after the element enters, so nobody waits for content.
export const VIEWPORT = { once: true, amount: 0.15, margin: "0px 0px -8% 0px" };

export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE_OUT } },
};

export const stagger = (staggerChildren = 0.08, delayChildren = 0) => ({
  hidden: {},
  visible: { transition: { staggerChildren, delayChildren } },
});

export const inView = { initial: "hidden", whileInView: "visible", viewport: VIEWPORT };
