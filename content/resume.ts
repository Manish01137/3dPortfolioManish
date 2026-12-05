import { site } from "./site";

export const experience = [
  {
    n: "01",
    range: `${site.since} — Present`,
    title: "Founder & Lead Developer",
    org: "Independent studio, Bangalore",
    href: "",
    text: `Built ${site.projectsShipped} projects for clients in ${site.countries.length} countries while leading a team of 6+ specialists.`,
  },
  {
    n: "02",
    range: "", // add dates here; the line is hidden while empty
    title: "Freelance Full-Stack Developer",
    org: "Independent",
    href: "",
    text: "Built websites, e-commerce stores and web apps for clients across India, UAE and Australia — from first call to launch and ongoing support.",
  },
];

export const education = [
  {
    n: "01",
    range: "2023 — 2027",
    title: "B.Tech, Information Technology",
    org: "Alliance University, Bengaluru",
    href: "",
    text: "CGPA 8.1.",
  },
  {
    n: "02",
    range: "Certification",
    title: "Microsoft Azure Fundamentals (AZ-900)",
    org: "Microsoft",
    href: "",
    text: "Cloud concepts and core Azure services.",
  },
  {
    n: "03",
    range: "Certification",
    title: "Machine Learning",
    org: "NPTEL — IIT Madras",
    href: "",
    text: "Foundations of machine learning.",
  },
];

export const values = [
  { title: "Numbers over noise", text: "Every design decision should earn its place by helping a visitor become a customer." },
  { title: "Speed is a feature", text: "Fast pages convert better and rank higher. Performance is part of the brief, not an afterthought." },
  { title: "Founder-level care", text: "You work with the person who builds it. No hand-offs, no black boxes, clear weekly updates." },
  { title: "Ship, then sharpen", text: "Launch quickly, measure honestly, iterate with data." },
];
