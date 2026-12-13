import React from "react";
import { motion } from "framer-motion";
import MaskText from "../motion/MaskText";
import TiltCard from "../motion/TiltCard";
import { DURATION, EASE_IN_OUT, EASE_OUT, STAGGER, fadeUp, inView, stagger } from "../motion/tokens";

const panelVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base + 0.1, ease: EASE_OUT, staggerChildren: 0.18, delayChildren: 0.15 },
  },
};

const cycleVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3, staggerChildren: STAGGER.base } },
};

const lineVariants = {
  hidden: { scaleY: 0 },
  visible: { scaleY: 1, transition: { duration: 0.9, ease: EASE_IN_OUT } },
};

const CYCLES = [
  {
    title: "EDUCATION",
    lines: ["Licence Diploma", "Software Engineering and Information Systems", "University of Science Gabes"],
    start: "September 2023",
    end: "June 2026",
  },
  {
    title: "EXPERIENCE",
    lines: ["KIFAHI", "Internship | BI Bot & Data Analysis"],
    start: "January 2026",
    end: "May 2026",
  },
];

const CERT_ROWS = [
  [
    { href: "/CertificateOfCompletion_Career Essentials in Generative AI by Microsoft and LinkedIn.pdf", src: "cer1.png", alt: "cer1" },
    { href: "/CertificateOfCompletion_Ethics in the Age of Generative AI.pdf", src: "cer2.png", alt: "cer2" },
    { href: "/CertificateOfCompletion_Everyday AI Concepts.pdf", src: "cer3.png", alt: "cer3" },
  ],
  [
    { href: "/CertificateOfCompletion_What Is Generative AI.pdf", src: "cer4.png", alt: "cer4" },
    { href: "/CertificateOfCompletion_Your Top AI Questions Answered AI Literacy for Everyone.pdf", src: "cer5.png", alt: "cer5" },
    { href: "/GeneralIABasicsandNLP.pdf", src: "cer6.png", alt: "cer6" },
    { href: "/ML.pdf", src: "cer7.png", alt: "cer7" },
  ],
];

const CertRow = ({ certs }) => (
  <motion.div className="a3" variants={stagger(STAGGER.tight)} {...inView}>
    {certs.map((cert) => (
      <TiltCard
        key={cert.src}
        href={cert.href}
        target="_blank"
        rel="noopener noreferrer"
        src={cert.src}
        alt={cert.alt}
        imgClassName="pdf-thumbnail"
      />
    ))}
  </motion.div>
);

const Portfolio = () => {
  return (
    <section id="portfolio">
      <motion.div className="a2" variants={panelVariants} {...inView}>
        <div className="education">
          {CYCLES.map((cycle) => (
            <motion.div className="cycle" key={cycle.title} variants={cycleVariants}>
              <motion.div className="content" variants={fadeUp}>
                <h3 className="gradient-text">{cycle.title}</h3>
                <h5>
                  {cycle.lines.map((line) => (
                    <React.Fragment key={line}>
                      {line}
                      <br />
                    </React.Fragment>
                  ))}
                </h5>
              </motion.div>

              <div className="timeline">
                <motion.img src="line.png" alt="timeline" variants={lineVariants} style={{ originY: 0 }} />
              </div>

              <motion.div className="dates" variants={fadeUp}>
                <h5>{cycle.start}</h5>
                <h5>{cycle.end}</h5>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <br /><br /><br /><br /><br /><br /><br />

      <MaskText as="h3" text="CERTIFICATIONS" />
      <br />
      <CertRow certs={CERT_ROWS[0]} />
      <div>
        <br />
        <CertRow certs={CERT_ROWS[1]} />
      </div>
    </section>
  );
};

export default Portfolio;
