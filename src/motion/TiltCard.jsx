import React, { useRef } from "react";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import { DURATION, EASE_IN_OUT, EASE_OUT, SPRING_TILT } from "./tokens";
import { useFinePointer } from "./hooks";

const cardVariants = {
  hidden: { opacity: 0, y: 36 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.base + 0.1, ease: EASE_OUT } },
};

const imageVariants = {
  hidden: { clipPath: "inset(100% 0% 0% 0%)" },
  visible: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: DURATION.slow, ease: EASE_IN_OUT, delay: 0.08 } },
};

const HOVER = { y: -4, transition: { type: "spring", stiffness: 300, damping: 22 } };

/**
 * Thumbnail link: staggered entrance (driven by the parent's variants),
 * clip-path image reveal, hover lift and a subtle cursor-tracked 3D tilt.
 */
const TiltCard = ({ src, alt, imgClassName, max = 6, children, ...rest }) => {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const tilt = fine && !reduce;
  const rotateX = useSpring(0, SPRING_TILT);
  const rotateY = useSpring(0, SPRING_TILT);
  const rect = useRef(null);

  const handleEnter = (e) => {
    rect.current = e.currentTarget.getBoundingClientRect();
  };

  const handleMove = (e) => {
    if (!tilt || !rect.current) return;
    const r = rect.current;
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    rotateX.set(-py * max);
    rotateY.set(px * max);
  };

  const handleLeave = () => {
    rect.current = null;
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.a
      variants={cardVariants}
      whileHover={HOVER}
      whileFocus={HOVER}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...rest}
    >
      <motion.img
        className={imgClassName}
        src={src}
        alt={alt}
        variants={reduce ? undefined : imageVariants}
        decoding="async"
        draggable="false"
      />
      {children}
    </motion.a>
  );
};

export default TiltCard;
