import React, { useRef } from "react";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import { SPRING_MAGNET } from "./tokens";
import { useFinePointer } from "./hooks";

/**
 * Pulls its content gently toward the cursor and springs back on leave.
 * `lift` raises the element on hover (replaces a CSS translateY hover).
 * Disabled on touch devices and with reduced motion (lift is then instant).
 */
const Magnetic = ({ as = "div", strength = 0.3, lift = 0, style, children, ...rest }) => {
  const Comp = motion[as];
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const x = useSpring(0, SPRING_MAGNET);
  const y = useSpring(0, SPRING_MAGNET);
  const rect = useRef(null);
  const magnetic = fine && !reduce;

  const handleEnter = (e) => {
    if (!fine) return;
    rect.current = e.currentTarget.getBoundingClientRect();
    if (reduce) y.jump(-lift);
    else y.set(-lift);
  };

  const handleMove = (e) => {
    if (!magnetic || !rect.current) return;
    const r = rect.current;
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength - lift);
  };

  const handleLeave = () => {
    rect.current = null;
    if (reduce) {
      x.jump(0);
      y.jump(0);
    } else {
      x.set(0);
      y.set(0);
    }
  };

  return (
    <Comp
      style={{ ...style, x, y }}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...rest}
    >
      {children}
    </Comp>
  );
};

export default Magnetic;
