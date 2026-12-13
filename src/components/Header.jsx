import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { EASE_OUT } from "../motion/tokens";

const LINKS = [
  { id: "about", label: "ABOUT" },
  { id: "portfolio", label: "QUALIFICATIONS" },
  { id: "projects", label: "PROJECTS" },
  { id: "contact", label: "CONTACT" },
];

const Header = () => {
  const [active, setActive] = useState("about");
  const [hidden, setHidden] = useState(false);
  const focusWithin = useRef(false);
  const { scrollY } = useScroll();

  // Tuck the header away while reading down, bring it back on any upward scroll.
  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0;
    const shouldHide = current > 240 && current > previous + 4 && !focusWithin.current;
    const shouldShow = current < 240 || current < previous - 4;
    if (shouldHide && !hidden) setHidden(true);
    else if (shouldShow && hidden) setHidden(false);
  });

  // Track the section in view; rAF-throttled and only updates state on change.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      let current = LINKS[0].id;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
        current = LINKS[LINKS.length - 1].id;
      } else {
        const line = window.innerHeight * 0.38;
        for (const { id } of LINKS) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= line) current = id;
        }
      }
      setActive((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <motion.header
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: hidden ? -110 : 0 }}
      transition={{ duration: hidden ? 0.45 : 0.7, ease: EASE_OUT }}
      onFocus={() => {
        focusWithin.current = true;
        setHidden(false);
      }}
      onBlur={() => {
        focusWithin.current = false;
      }}
    >
      <nav>
        {LINKS.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            className={active === id ? "is-active" : undefined}
            aria-current={active === id ? "location" : undefined}
            onClick={() => setActive(id)}
          >
            {active === id && (
              <motion.span
                className="nav-pill"
                layoutId="nav-pill"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            {label}
          </a>
        ))}
      </nav>
    </motion.header>
  );
};

export default Header;
