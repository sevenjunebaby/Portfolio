// Shared motion language: one easing family, a few durations, consistent stagger.
export const EASE_OUT = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT = [0.65, 0, 0.35, 1];

export const DURATION = { fast: 0.35, base: 0.7, slow: 1.1 };
export const STAGGER = { tight: 0.06, base: 0.09, loose: 0.14 };

export const SPRING_SOFT = { stiffness: 120, damping: 20, mass: 0.6 };
export const SPRING_MAGNET = { stiffness: 220, damping: 18, mass: 0.5 };
export const SPRING_TILT = { stiffness: 260, damping: 22, mass: 0.5 };

// Reveal once, shortly after the element enters, so nobody waits for content.
export const VIEWPORT = { once: true, amount: 0.2 };

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base, ease: EASE_OUT },
  },
};

export const stagger = (staggerChildren = STAGGER.base, delayChildren = 0) => ({
  hidden: {},
  visible: { transition: { staggerChildren, delayChildren } },
});

export const inView = {
  initial: "hidden",
  whileInView: "visible",
  viewport: VIEWPORT,
};
