// Every piece of portfolio content lives here, so the sections stay presentational.

export const PROFILE = {
  name: "Wissal Yahia",
  firstName: "Wissal",
  lastName: "Yahia",
  role: "Software Engineer · AI & Data",
  email: "yahiawissal76@gmail.com",
  cv: "/cv.pdf",
  lead:
    "Software Engineering and Information Systems graduate building web applications, REST APIs and data-driven solutions, with a growing specialization in Artificial Intelligence, Machine Learning and Data Science.",
  about:
    "Software Engineer and Information Systems graduate with a strong foundation in full-stack web development and a growing specialization in Artificial Intelligence, Machine Learning, and Data Science. Experienced in building web applications, backend services, REST APIs, and data-driven solutions using modern development frameworks and tools. Strong analytical and problem-solving abilities, with an interest in developing scalable, intelligent, and maintainable software solutions.",
  focus: [
    "Machine Learning",
    "RAG & LLMs",
    "Natural Language Processing",
    "Computer Vision",
    "Data Science & Analytics",
    "Full-Stack Development",
  ],
};

export const NAV = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "certifications", label: "Certifications" },
  { id: "contact", label: "Contact" },
];

export const SERVICES = [
  {
    title: "Full-Stack Development",
    text: "Web applications, backend services and REST APIs built with modern frameworks and tools.",
    tags: ["Django", "Flask", "FastAPI", "React"],
  },
  {
    title: "AI & Machine Learning",
    text: "Machine learning, RAG, LLM, NLP and computer vision, from experimentation to working applications.",
    tags: ["ML", "RAG", "LLM", "NLP", "CV"],
  },
  {
    title: "Data Science & Analytics",
    text: "Collecting, clustering, classifying and analysing data to support data-driven decisions.",
    tags: ["Scraping", "Clustering", "Classification", "BI"],
  },
];

export const STACK = [
  { name: "Python", kind: "Language", logo: "/img/python.webp" },
  { name: "PyTorch", kind: "Deep learning", logo: "/img/pytorch.webp" },
  { name: "TensorFlow", kind: "Deep learning", logo: "/img/tensorflow.webp" },
  { name: "Scikit-learn", kind: "Machine learning", logo: "/img/scikit-learn.webp" },
  { name: "Django", kind: "Web framework", logo: "/img/django.webp" },
  { name: "Flask", kind: "Web framework", logo: "/img/flask.webp" },
  { name: "FastAPI", kind: "API framework", logo: "/img/fastapi.webp" },
];

export const COMPETENCIES = [
  "Machine Learning",
  "Deep Learning",
  "RAG",
  "LLMs",
  "NLP",
  "Computer Vision",
  "REST APIs",
  "React",
  "Scrapy",
  "Jupyter",
  "Data Analysis",
  "Business Intelligence",
];

export const TIMELINE = [
  {
    kind: "Experience",
    org: "KIFAHI",
    title: "Internship",
    detail: "BI Bot & Data Analysis",
    start: "Jan 2026",
    end: "May 2026",
    datetime: ["2026-01", "2026-05"],
    logo: "/img/kifahi.webp",
  },
  {
    kind: "Education",
    org: "University of Science Gabes",
    title: "Licence Diploma",
    detail: "Software Engineering and Information Systems",
    start: "Sep 2023",
    end: "Jun 2026",
    datetime: ["2023-09", "2026-06"],
    logo: "/img/fsg.webp",
  },
];

export const PROJECTS = [
  {
    title: "AI-7j",
    summary: "LLM-based chatbot powered by Flask and React.",
    tags: ["LLM", "Flask", "React"],
    href: "https://github.com/sevenjunebaby/AI-7j",
    glyph: "chat",
  },
  {
    title: "RAG",
    summary: "Retrieval-Augmented Generation system.",
    tags: ["RAG", "LLM", "Chatbot"],
    href: "https://github.com/sevenjunebaby/RAG",
    glyph: "rag",
  },
  {
    title: "Xpro",
    summary: "Object detection application powered by FastAPI.",
    tags: ["Deep Learning", "FastAPI", "Computer Vision"],
    href: "https://github.com/sevenjunebaby/Xpro",
    glyph: "detect",
  },
  {
    title: "Machine Learning",
    summary: "Machine learning and deep learning notebooks.",
    tags: ["Machine Learning", "Deep Learning"],
    href: "https://github.com/sevenjunebaby/Machine_Learning",
    glyph: "network",
  },
  {
    title: "Clustering",
    summary: "Scraping and clustering data from websites.",
    tags: ["Scrapy", "Clustering", "Data"],
    href: "https://github.com/sevenjunebaby/Clustering",
    glyph: "cluster",
  },
  {
    title: "Classification",
    summary: "Classification using machine learning.",
    tags: ["Machine Learning", "Classification"],
    href: "https://github.com/sevenjunebaby/Classification",
    glyph: "classify",
  },
];

export const CERTIFICATIONS = [
  {
    title: "Career Essentials in Generative AI by Microsoft and LinkedIn",
    issuer: "LinkedIn Learning",
    date: "Feb 2026",
    href: "/CertificateOfCompletion_Career Essentials in Generative AI by Microsoft and LinkedIn.pdf",
    cover: "/img/cert-1.webp",
  },
  {
    title: "Ethics in the Age of Generative AI",
    issuer: "LinkedIn Learning",
    date: "Feb 2026",
    href: "/CertificateOfCompletion_Ethics in the Age of Generative AI.pdf",
    cover: "/img/cert-2.webp",
  },
  {
    title: "Everyday AI Concepts",
    issuer: "LinkedIn Learning",
    date: "Feb 2026",
    href: "/CertificateOfCompletion_Everyday AI Concepts.pdf",
    cover: "/img/cert-3.webp",
  },
  {
    title: "What Is Generative AI?",
    issuer: "LinkedIn Learning",
    date: "Feb 2026",
    href: "/CertificateOfCompletion_What Is Generative AI.pdf",
    cover: "/img/cert-4.webp",
  },
  {
    title: "Your Top AI Questions Answered: AI Literacy for Everyone",
    issuer: "LinkedIn Learning",
    date: "Feb 2026",
    href: "/CertificateOfCompletion_Your Top AI Questions Answered AI Literacy for Everyone.pdf",
    cover: "/img/cert-5.webp",
  },
  {
    title: "General IA Basics and NLP",
    issuer: "NGB Professional Training School",
    date: "Oct 2024",
    href: "/GeneralIABasicsandNLP.pdf",
    cover: "/img/cert-6.webp",
  },
  {
    title: "1st AI & Applications Workshop",
    issuer: "University of Gabes",
    date: "Feb 2025",
    href: "/ML.pdf",
    cover: "/img/cert-7.webp",
  },
];

export const SOCIALS = [
  { id: "github", label: "GitHub", handle: "@sevenjunebaby", href: "https://github.com/sevenjunebaby" },
  { id: "linkedin", label: "LinkedIn", handle: "wissal-yahia", href: "https://www.linkedin.com/in/wissal-yahia-16793a19b/" },
  { id: "leetcode", label: "LeetCode", handle: "sevenjunebaby", href: "https://leetcode.com/u/sevenjunebaby/" },
  { id: "youtube", label: "YouTube", handle: "@sevenjunebaby", href: "https://www.youtube.com/@sevenjunebaby" },
];

export const SEVENJUNE = { label: "@SEVENJUNE", href: "https://sevenjune.vercel.app/" };
