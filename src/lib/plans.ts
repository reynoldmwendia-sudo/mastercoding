export const PLANS = {
  beginner_core: {
    id: "beginner_core" as const,
    name: "Beginner Core",
    price: 1500,
    description: "Foundations to start coding with confidence.",
    languages: ["Python", "JavaScript", "HTML/CSS"],
    features: [
      "Introduction to programming logic",
      "Core computer science fundamentals",
      "First steps in beginner languages",
      "Basic syntax and structure",
      "Access to community forum",
    ],
  },
  fullstack_pro: {
    id: "fullstack_pro" as const,
    name: "Full Stack Pro",
    price: 6000,
    description: "Become hireable. From zero to deployed apps.",
    languages: ["Python", "JavaScript", "HTML/CSS", "TypeScript", "React", "Node.js", "SQL", "Java", "C++"],
    features: [
      "Everything in Beginner Core",
      "Mastery of all languages",
      "Full-stack web & app development",
      "Real-world portfolio projects",
      "1-on-1 mentorship & code reviews",
      "Interview prep & resume building",
    ],
  },
};

export type PlanId = keyof typeof PLANS;

export function generateEnrollmentCode(): string {
  const n = Math.floor(10000 + Math.random() * 90000);
  return `MC-${n}`;
}

export const MPESA_NUMBER = "0786282873";
export const OWNER_EMAIL = "reynoldmwendia@gmail.com";
export const OWNER_NAME = "Reynold Mwendia";
