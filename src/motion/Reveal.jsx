import React from "react";
import { m } from "framer-motion";
import { DURATION, EASE_OUT, VIEWPORT, fadeUp, inView, stagger } from "./tokens";

/** Fades and lifts its content in once, when scrolled into view. */
export const Reveal = ({ as = "div", delay = 0, children, ...rest }) => {
  const Comp = m[as];
  return (
    <Comp
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: DURATION.base, ease: EASE_OUT, delay }}
      {...rest}
    >
      {children}
    </Comp>
  );
};

/** A list whose children (RevealItem) enter one after another. */
export const RevealGroup = ({ as = "div", gap = 0.08, children, ...rest }) => {
  const Comp = m[as];
  return (
    <Comp variants={stagger(gap)} {...inView} {...rest}>
      {children}
    </Comp>
  );
};

export const RevealItem = ({ as = "div", children, ...rest }) => {
  const Comp = m[as];
  return (
    <Comp variants={fadeUp} {...rest}>
      {children}
    </Comp>
  );
};
