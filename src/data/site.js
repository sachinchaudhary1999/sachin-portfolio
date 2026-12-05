import avatar from "../assets/profile.webp";

// Everything you are likely to edit lives in src/data. Components only render it.
export const site = {
  name: "Sachin Chaudhary",
  role: "Full-Stack Developer (MERN)",
  url: "https://sachin-portfolio-black.vercel.app",
  avatar,
  headline: "I build products from UI to API.",
  summary:
    "MERN developer focused on booking, ordering, authentication, and admin workflows. I build responsive interfaces and the APIs that support them.",
  // Set `open` to false to hide the status pill.
  availability: { open: true, text: "Open to new opportunities" },
  // Add your public email to show a "Copy email" button and palette action.
  email: "sachinchaudhary9794@gmail.com",
  // Add the international number with country code and digits only to show the WhatsApp contact action.
  whatsappNumber: "919794142370",
  whatsappMessage: "Hi Sachin, I found your portfolio and would like to discuss an opportunity.",
  resumeUrl:
    "https://drive.google.com/file/d/16gNyK4Q6_viF3iOquEuwbyy2cMwv1v4w/view?usp=sharing",
  github: { user: "sachinchaudhary1999", url: "https://github.com/sachinchaudhary1999" },
  linkedin: "https://www.linkedin.com/in/sachin-chaudhary-ba6a08293",
};

export const nav = [
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "github", label: "GitHub" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];
