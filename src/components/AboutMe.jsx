import React, { useEffect, useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import MaskText from "../motion/MaskText";
import Magnetic from "../motion/Magnetic";
import { useFinePointer } from "../motion/hooks";
import { EASE_IN_OUT, EASE_OUT, SPRING_SOFT } from "../motion/tokens";

const ABOUT_TEXT =
  "Software Engineer and Information Systems graduate with a strong foundation in full-stack web development and a growing specialization in Artificial Intelligence, Machine Learning, and Data Science. Experienced in building web applications, backend services, REST APIs, and data-driven solutions using modern development frameworks and tools. Strong analytical and problem-solving abilities, with an interest in developing scalable, intelligent, and maintainable software solutions.";

const AboutMe = () => {
  const sectionRef = useRef(null);
  const reduce = useReducedMotion();
  const fine = useFinePointer();

  // Portrait drifts slightly slower than the page as the hero scrolls away.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const scrollShift = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 70]);

  // Portrait follows the cursor by a few pixels.
  const px = useSpring(0, SPRING_SOFT);
  const py = useSpring(0, SPRING_SOFT);

  useEffect(() => {
    if (!fine || reduce) return undefined;
    const onMove = (e) => {
      px.set((e.clientX / window.innerWidth - 0.5) * -18);
      py.set((e.clientY / window.innerHeight - 0.5) * -14);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      px.set(0);
      py.set(0);
    };
  }, [fine, reduce, px, py]);

  return (
    <section id="about" ref={sectionRef}>
      <motion.div style={{ y: scrollShift }}>
        <motion.img
          className="me"
          src="me.png"
          alt="me"
          style={{ x: px, y: py }}
          initial={{ opacity: 0, scale: 1.08, clipPath: "inset(100% 0% 0% 0%)" }}
          animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0%)" }}
          transition={{
            duration: 1.1,
            ease: EASE_IN_OUT,
            delay: 0.1,
            opacity: { duration: 0.5, delay: 0.1 },
            scale: { duration: 1.4, ease: EASE_OUT, delay: 0.1 },
          }}
        />
      </motion.div>
      <div className="x">
        <MaskText as="h1" text="WISSAL YAHIA" trigger="mount" delay={0.25} />
        <motion.p
          initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.55 }}
        >
          {ABOUT_TEXT}
        </motion.p>
        <div className="cv">
          <Magnetic
            as="a"
            href="/cv.pdf"
            target="_blank"
            strength={0.35}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.85 }}
            whileTap={{ scale: 0.94 }}
          >
            <img src="cv.png" alt="cv" />
          </Magnetic>
        </div>
      </div>
    </section>
  );
};

export default AboutMe;
