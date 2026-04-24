import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Heart, Target, Eye, Compass } from "lucide-react";
import { OWNER_NAME } from "@/lib/plans";

const About = () => (
  <div className="min-h-screen bg-hero">
    <Navbar />
    <section className="container py-20">
      <div className="max-w-3xl mx-auto text-center mb-12">
        <div className="size-32 rounded-full bg-gradient-to-br from-primary via-primary-glow to-secondary mx-auto mb-6 grid place-items-center text-5xl font-bold text-primary-foreground shadow-glow">
          R
        </div>
        <h1 className="text-4xl md:text-5xl mb-3">{OWNER_NAME}</h1>
        <p className="text-primary text-lg mb-6">Founder · Lead Mentor · Master Coder</p>
        <p className="text-muted-foreground text-lg leading-relaxed">
          Reynold Mwendia is a self-taught full-stack engineer turned educator on a mission to democratize world-class
          coding education across Africa and beyond. After years of seeing talented learners locked out of expensive
          bootcamps, he built Master Coding — a no-BS curriculum that takes anyone from absolute beginner to
          hireable developer, with personal mentorship every step of the way.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mt-16">
        {[
          { icon: Target, title: "My Mission", body: "To equip every learner — regardless of background — with the practical coding skills, mentorship, and confidence to build real software and land real jobs." },
          { icon: Eye, title: "My Vision", body: "A world where talent isn't gated by geography or wealth, where any motivated mind can become a software builder and shape the future of technology." },
          { icon: Compass, title: "Main Goal", body: "Train a new generation of African developers who can compete and collaborate on the global stage — building products, startups, and careers that lift entire communities." },
          { icon: Heart, title: "Core Values", body: "Integrity, hard work, generosity of knowledge, and faith. I believe in maintaining religion across the world while building technology that serves humanity." },
        ].map((v) => (
          <Card key={v.title} className="bg-card-gradient border-border p-7">
            <v.icon className="size-8 text-primary mb-4" />
            <h3 className="text-xl mb-2">{v.title}</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">{v.body}</p>
          </Card>
        ))}
      </div>
    </section>
    <Footer />
  </div>
);

export default About;
