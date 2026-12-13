import React from "react";
import { motion } from "framer-motion";
import MaskText from "../motion/MaskText";
import Magnetic from "../motion/Magnetic";
import { EASE_OUT, STAGGER, fadeUp, inView, stagger } from "../motion/tokens";

const LINKS = [
  { href: "mailto:yahiawissal76@gmail.com", src: "gmail.png", alt: "email" },
  { href: "https://leetcode.com/u/sevenjunebaby/", src: "leetcode.png", alt: "leetcode" },
  { href: "https://github.com/sevenjunebaby", src: "github.png", alt: "github" },
  { href: "https://www.linkedin.com/in/wissal-yahia-16793a19b/", src: "linkedin.png", alt: "linkedin" },
  { href: "https://www.youtube.com/@sevenjunebaby", src: "youtube.png", alt: "youtube" },
];

const iconVariants = {
  hidden: { opacity: 0, y: 22, scale: 0.85 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: EASE_OUT } },
};

const Contact = () => {
  return (
    <section id="contact">
      <MaskText as="h3" text="Connect" />
      <motion.div className="links" variants={stagger(STAGGER.tight, 0.1)} {...inView}>
        {LINKS.map((link) => (
          <motion.div className="cnt" key={link.alt} variants={iconVariants}>
            <Magnetic as="a" href={link.href} strength={0.4} lift={4} whileTap={{ scale: 0.92 }}>
              <img src={link.src} alt={link.alt} className="cnt-img" />
            </Magnetic>
          </motion.div>
        ))}
      </motion.div>
      <motion.h6 variants={fadeUp} {...inView}>
        {"  "}Owner of AI Agent <a href="https://sevenjune.vercel.app/"> @SEVENJUNE </a>
      </motion.h6>
    </section>
  );
};

export default Contact;
