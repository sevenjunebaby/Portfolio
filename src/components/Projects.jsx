import React from "react";
import { motion } from "framer-motion";
import MaskText from "../motion/MaskText";
import TiltCard from "../motion/TiltCard";
import { DURATION, EASE_OUT, STAGGER, inView, stagger } from "../motion/tokens";

const ROWS = [
  [
    { href: "https://github.com/sevenjunebaby/AI-7j", src: "https://specials-images.forbesimg.com/imageserve/65c08bba43faeeedd41c7a2f/960x0.jpg", alt: "frontend" },
    { href: "https://github.com/sevenjunebaby/RAG", src: "https://technation.news/wp-content/uploads/2025/07/From-LLMs-to-RAG.png", alt: "rag" },
    { href: "https://github.com/sevenjunebaby/Xpro", src: "https://kajabi-storefronts-production.kajabi-cdn.com/kajabi-storefronts-production/file-uploads/blogs/22606/images/1446e76-f181-6047-4e73-8d8ba3c6a50e_object_detection_1.webp", alt: "rag" },
  ],
  [
    { href: "https://github.com/sevenjunebaby/Machine_Learning", src: "https://www.repsol.com/content/dam/repsol-corporate/es/energia-e-innovacion/robot-machine-learning.jpg.transform/rp-rendition-sm/image.jpg", alt: "link" },
    { href: "https://github.com/sevenjunebaby/Clustering", src: "https://online.keele.ac.uk/media/mageplaza/blog/post/d/a/data-clustering.jpg", alt: "link" },
    { href: "https://github.com/sevenjunebaby/Classification", src: "https://www.lepide.com/blog/wp-content/uploads/2020/03/role-of-data-classification.png", alt: "link" },
  ],
];

const panelVariants = {
  hidden: { opacity: 0, y: 48 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.base + 0.2, ease: EASE_OUT } },
};

const ProjectRow = ({ projects }) => (
  <motion.div className="a3" variants={stagger(STAGGER.base, 0.1)} {...inView}>
    {projects.map((project) => (
      <TiltCard key={project.href} href={project.href} src={project.src} alt={project.alt} max={7} />
    ))}
  </motion.div>
);

const Projects = () => {
  return (
    <section id="projects">
      <motion.div className="project" variants={panelVariants} {...inView}>
        <MaskText as="h3" text="SELF-DRIVEN MODELING" delay={0.2} />
        <br />
        <ProjectRow projects={ROWS[0]} />
        <div>
          <br />
          <ProjectRow projects={ROWS[1]} />
        </div>
      </motion.div>
    </section>
  );
};

export default Projects;
