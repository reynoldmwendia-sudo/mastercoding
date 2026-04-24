import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BugHuntGame } from "@/components/BugHuntGame";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { ArrowRight, Code2, Cpu, Layers, Rocket, Sparkles, Terminal, Zap } from "lucide-react";
import { PLANS } from "@/lib/plans";

const Index = () => {
  return (
    <div className="min-h-screen bg-hero">
      <Navbar />

      {/* Hero */}
      <section className="container py-20 md:py-32 text-center relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 size-72 bg-primary/20 blur-[120px] rounded-full -z-10" />
        <div className="absolute bottom-0 right-1/4 size-72 bg-secondary/20 blur-[120px] rounded-full -z-10" />
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-sm mb-6">
          <Sparkles className="size-4 text-primary" /> Mentorship by Reynold Mwendia
        </div>
        <h1 className="text-5xl md:text-7xl font-bold mb-6">
          Master Coding.<br />
          <span className="text-gradient">From Zero to Hireable.</span>
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
          A no-BS curriculum that turns absolute beginners into full-stack developers. Real projects. Real mentorship. Real careers.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Button asChild size="lg" className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground shadow-glow text-base">
            <Link to="/signup">Start Learning <ArrowRight className="ml-2 size-4" /></Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="text-base">
            <Link to="/curriculum">View Curriculum</Link>
          </Button>
        </div>
      </section>

      {/* Three pillars */}
      <section className="container py-20">
        <h2 className="text-3xl md:text-4xl text-center mb-14">Three Pillars to Mastery</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Cpu, title: "Fundamentals", desc: "Master the syntax, logic, and core concepts of modern programming languages." },
            { icon: Layers, title: "Frontend Mastery", desc: "Build interactive, highly polished user interfaces that feel alive." },
            { icon: Terminal, title: "Backend Architecture", desc: "Design robust APIs, manage databases, and deploy scalable servers." },
          ].map((p, i) => (
            <Card key={i} className="bg-card-gradient border-border p-7 hover:border-primary/40 transition-all hover:shadow-glow">
              <div className="size-12 rounded-lg bg-gradient-to-br from-primary to-primary-glow grid place-items-center mb-5">
                <p.icon className="size-6 text-primary-foreground" />
              </div>
              <h3 className="text-xl mb-2">{i + 1}. {p.title}</h3>
              <p className="text-muted-foreground">{p.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Plans */}
      <section className="container py-20" id="plans">
        <h2 className="text-3xl md:text-4xl text-center mb-4">Choose Your Path</h2>
        <p className="text-center text-muted-foreground mb-14">Pay once. Learn for life. Get hired.</p>
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {Object.values(PLANS).map((plan, i) => (
            <Card key={plan.id} className={`p-8 bg-card-gradient relative ${i === 1 ? "border-primary shadow-glow" : "border-border"}`}>
              {i === 1 && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground text-xs font-bold">
                  MOST POPULAR
                </span>
              )}
              <h3 className="text-2xl mb-1">{plan.name}</h3>
              <p className="text-muted-foreground text-sm mb-5">{plan.description}</p>
              <div className="mb-6">
                <span className="text-4xl font-bold">KSh {plan.price.toLocaleString()}</span>
              </div>
              <ul className="space-y-2.5 mb-7">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2 text-sm"><Zap className="size-4 text-primary flex-shrink-0 mt-0.5" /> {f}</li>
                ))}
              </ul>
              <Button asChild className="w-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">
                <Link to={`/signup?plan=${plan.id}`}>Get {plan.name}</Link>
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* Game */}
      <section className="container py-20">
        <h2 className="text-3xl md:text-4xl text-center mb-4">Quick Break: Debug the Bugs 🐞</h2>
        <p className="text-center text-muted-foreground mb-10">A little fun before you become a full-stack legend.</p>
        <div className="max-w-3xl mx-auto"><BugHuntGame /></div>
      </section>

      {/* CTA */}
      <section className="container py-20">
        <Card className="p-12 text-center bg-gradient-to-br from-primary/10 via-card to-secondary/10 border-primary/30">
          <Rocket className="size-12 text-primary mx-auto mb-4" />
          <h2 className="text-3xl md:text-4xl mb-3">Ready to write your first line?</h2>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">Join the next cohort and start your journey today.</p>
          <Button asChild size="lg" className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground shadow-glow">
            <Link to="/signup">Enroll Now <Code2 className="ml-2 size-4" /></Link>
          </Button>
        </Card>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
