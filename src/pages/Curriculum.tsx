import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Cpu, Layers, Terminal, CheckCircle2 } from "lucide-react";

const Curriculum = () => {
  const sections = [
    {
      icon: Cpu,
      number: "01",
      title: "Fundamentals",
      desc: "Master the syntax, logic, and core concepts of modern programming languages.",
      points: ["Variables, data types & operators", "Control flow & functions", "OOP & data structures", "Algorithms & problem solving", "Git & version control"],
    },
    {
      icon: Layers,
      number: "02",
      title: "Frontend Mastery",
      desc: "Build interactive, highly polished user interfaces that feel alive.",
      points: ["HTML5, CSS3, modern layouts", "JavaScript & TypeScript", "React + Vite + Tailwind", "State management & hooks", "Animations & accessibility"],
    },
    {
      icon: Terminal,
      number: "03",
      title: "Backend Architecture",
      desc: "Design robust APIs, manage databases, and deploy scalable servers.",
      points: ["Node.js + Express", "PostgreSQL & SQL design", "REST & real-time APIs", "Authentication & security", "Cloud deploy & CI/CD"],
    },
  ];

  return (
    <div className="min-h-screen bg-hero">
      <Navbar />
      <section className="container py-20">
        <div className="text-center mb-14">
          <h1 className="text-4xl md:text-6xl mb-4">From Zero to <span className="text-gradient">Full Stack</span></h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A structured, no-BS curriculum designed to make you hireable.
          </p>
        </div>

        <div className="grid gap-6 max-w-4xl mx-auto">
          {sections.map((s) => (
            <Card key={s.number} className="bg-card-gradient border-border p-8 hover:border-primary/40 transition-all">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-shrink-0">
                  <div className="size-16 rounded-xl bg-gradient-to-br from-primary to-primary-glow grid place-items-center shadow-glow">
                    <s.icon className="size-8 text-primary-foreground" />
                  </div>
                  <div className="text-5xl font-bold text-muted-foreground/30 mt-3">{s.number}</div>
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl mb-2">{s.title}</h2>
                  <p className="text-muted-foreground mb-5">{s.desc}</p>
                  <ul className="grid sm:grid-cols-2 gap-2.5">
                    {s.points.map((p) => (
                      <li key={p} className="flex gap-2 text-sm"><CheckCircle2 className="size-4 text-accent flex-shrink-0 mt-0.5" /> {p}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Curriculum;
