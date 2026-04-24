import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { PLANS, type PlanId } from "@/lib/plans";
import { toast } from "sonner";
import { Clock, BookOpen, TrendingUp, MessageSquare, LogOut, Sparkles, Send } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface Profile {
  id: string;
  full_name: string;
  enrollment_code: string;
  plan: PlanId;
  language: string;
  status: "awaiting_payment" | "awaiting_confirmation" | "accepted" | "rejected";
  personal_password_set: boolean;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    supabase.auth.onAuthStateChange((_e, session) => {
      if (!session) navigate("/login");
    });
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { navigate("/login"); return; }
      const { data } = await supabase.from("profiles").select("*").eq("user_id", session.user.id).maybeSingle();
      if (mounted) { setProfile(data as Profile | null); setLoading(false); }
    })();
    return () => { mounted = false; };
  }, [navigate]);

  const logout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (loading) return <div className="min-h-screen bg-hero" />;
  if (!profile) return null;

  // Status gates
  if (profile.status === "awaiting_payment") {
    return <Gate title="Complete your payment" body="You haven't submitted your M-Pesa code yet." cta="Go to Payment" onClick={() => navigate("/payment")} onLogout={logout} />;
  }
  if (profile.status === "awaiting_confirmation") {
    return <Gate title="Awaiting confirmation" body="Your payment is being verified by the admin. You'll get access as soon as Reynold confirms the M-Pesa transaction." onLogout={logout} />;
  }
  if (profile.status === "rejected") {
    return <Gate title="Payment not confirmed" body="Your enrollment was rejected. Please contact support or re-submit your M-Pesa code." cta="Try Payment Again" onClick={() => navigate("/payment")} onLogout={logout} />;
  }
  if (profile.status === "accepted" && !profile.personal_password_set) {
    return <SetPassword profile={profile} onDone={() => setProfile({ ...profile, personal_password_set: true })} onLogout={logout} />;
  }

  return <LearnerHome profile={profile} onLogout={logout} />;
};

const Gate = ({ title, body, cta, onClick, onLogout }: { title: string; body: string; cta?: string; onClick?: () => void; onLogout: () => void }) => (
  <div className="min-h-screen bg-hero">
    <Navbar />
    <section className="container py-20 max-w-lg">
      <Card className="bg-card-gradient border-border p-8 text-center">
        <Clock className="size-12 text-primary mx-auto mb-4" />
        <h1 className="text-2xl mb-2">{title}</h1>
        <p className="text-muted-foreground mb-6">{body}</p>
        {cta && <Button onClick={onClick} className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">{cta}</Button>}
        <Button variant="ghost" onClick={onLogout} className="mt-3 w-full"><LogOut className="size-4 mr-2" /> Log out</Button>
      </Card>
    </section>
    <Footer />
  </div>
);

const SetPassword = ({ profile, onDone, onLogout }: { profile: Profile; onDone: () => void; onLogout: () => void }) => {
  const [code, setCode] = useState("");
  const [pwd, setPwd] = useState("");
  const [pwd2, setPwd2] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().toUpperCase() !== profile.enrollment_code) return toast.error("Student ID doesn't match");
    if (pwd.length < 6) return toast.error("Password must be at least 6 characters");
    if (pwd !== pwd2) return toast.error("Passwords don't match");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: pwd });
    if (error) { setLoading(false); return toast.error(error.message); }
    await supabase.from("profiles").update({ personal_password_set: true }).eq("id", profile.id);
    setLoading(false);
    toast.success("Welcome aboard! Your account is fully set up.");
    onDone();
  };

  return (
    <div className="min-h-screen bg-hero">
      <Navbar />
      <section className="container py-12 max-w-2xl">
        <Card className="bg-card-gradient border-primary/30 p-8 mb-5">
          <Sparkles className="size-10 text-primary mb-3" />
          <h1 className="text-3xl mb-3">Welcome, {profile.full_name}!</h1>
          <h2 className="text-lg mb-3">Student Rules & Instructions</h2>
          <ul className="text-sm text-muted-foreground space-y-2 mb-3 list-disc pl-5">
            <li>Your <b className="text-foreground">Student ID</b> is <span className="text-primary font-mono">{profile.enrollment_code}</span>. Keep it safe — it's your unique identity at Master Coding.</li>
            <li>Set a personal password below. Use it together with your Student ID for future sessions.</li>
            <li>Be respectful in the community forum. Help others, ask freely, ship often.</li>
            <li>Code every day. Even 30 minutes compounds into mastery.</li>
            <li>Reach out to Reynold any time through the AI tutor or contact page.</li>
          </ul>
        </Card>
        <Card className="bg-card-gradient border-border p-8">
          <h2 className="text-xl mb-5">Confirm your Student ID & set a personal password</h2>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-sm">Re-enter your Student ID</label>
              <input className="w-full mt-1 px-3 py-2 rounded-md bg-input border border-border" value={code} onChange={(e) => setCode(e.target.value)} placeholder="MC-XXXXX" />
            </div>
            <div>
              <label className="text-sm">New personal password</label>
              <input type="password" className="w-full mt-1 px-3 py-2 rounded-md bg-input border border-border" value={pwd} onChange={(e) => setPwd(e.target.value)} />
            </div>
            <div>
              <label className="text-sm">Confirm password</label>
              <input type="password" className="w-full mt-1 px-3 py-2 rounded-md bg-input border border-border" value={pwd2} onChange={(e) => setPwd2(e.target.value)} />
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">
              {loading ? "Saving..." : "Activate My Account"}
            </Button>
            <Button type="button" variant="ghost" onClick={onLogout} className="w-full"><LogOut className="size-4 mr-2" /> Log out</Button>
          </form>
        </Card>
      </section>
      <Footer />
    </div>
  );
};

const LearnerHome = ({ profile, onLogout }: { profile: Profile; onLogout: () => void }) => {
  const plan = PLANS[profile.plan];
  return (
    <div className="min-h-screen bg-hero">
      <Navbar />
      <section className="container py-10">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl mb-1">Hey, {profile.full_name.split(" ")[0]} 👋</h1>
            <p className="text-muted-foreground">Student ID: <span className="text-primary font-mono">{profile.enrollment_code}</span> · {plan.name} · Learning <b className="text-foreground">{profile.language}</b></p>
          </div>
          <Button variant="outline" onClick={onLogout}><LogOut className="size-4 mr-2" /> Log out</Button>
        </div>

        <Tabs defaultValue="course">
          <TabsList className="mb-6">
            <TabsTrigger value="course"><BookOpen className="size-4 mr-2" /> My Course</TabsTrigger>
            <TabsTrigger value="progress"><TrendingUp className="size-4 mr-2" /> Academic Progress</TabsTrigger>
            <TabsTrigger value="chat"><MessageSquare className="size-4 mr-2" /> AI Tutor</TabsTrigger>
          </TabsList>
          <TabsContent value="course"><CourseTab language={profile.language} plan={plan} /></TabsContent>
          <TabsContent value="progress"><ProgressTab plan={plan} language={profile.language} /></TabsContent>
          <TabsContent value="chat"><ChatTab /></TabsContent>
        </Tabs>
      </section>
      <Footer />
    </div>
  );
};

const TOPICS_BY_LANG: Record<string, string[]> = {
  Python: ["Variables & Data Types", "Functions", "Loops & Control Flow", "Lists & Dictionaries", "Object-Oriented Programming"],
  JavaScript: ["Variables & Scope", "Functions & Closures", "DOM Manipulation", "Async / Promises", "ES6+ Features"],
  "HTML/CSS": ["HTML Structure", "Box Model", "Flexbox", "Grid Layout", "Responsive Design"],
  TypeScript: ["Types & Interfaces", "Generics", "Type Narrowing", "Modules", "Advanced Types"],
  React: ["Components & JSX", "Props & State", "Hooks", "Context", "Routing"],
  "Node.js": ["Modules & npm", "File System", "HTTP Servers", "Express Basics", "Async Patterns"],
  SQL: ["SELECT & WHERE", "JOINs", "Aggregations", "Indexes", "Transactions"],
  Java: ["Syntax & Types", "Classes & Objects", "Inheritance", "Collections", "Streams"],
  "C++": ["Pointers & Memory", "Classes", "STL Containers", "Templates", "Smart Pointers"],
};

const CourseTab = ({ language, plan }: { language: string; plan: typeof PLANS.beginner_core | typeof PLANS.fullstack_pro }) => {
  const [topic, setTopic] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const topics = TOPICS_BY_LANG[language] || [];

  const loadNotes = async (t: string) => {
    setTopic(t); setContent(""); setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-notes", { body: { language, topic: t } });
      if (error) throw error;
      setContent(data.content);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load notes");
    } finally { setLoading(false); }
  };

  return (
    <div className="grid md:grid-cols-[280px_1fr] gap-6">
      <Card className="bg-card-gradient border-border p-5">
        <h3 className="font-semibold mb-3">{language} Modules</h3>
        <div className="space-y-1.5">
          {topics.map((t) => (
            <button key={t} onClick={() => loadNotes(t)}
              className={`w-full text-left text-sm px-3 py-2 rounded-md transition-colors ${topic === t ? "bg-primary/15 text-primary" : "hover:bg-muted text-muted-foreground hover:text-foreground"}`}>
              {t}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-5">Plan includes: {plan.languages.join(", ")}</p>
      </Card>
      <Card className="bg-card-gradient border-border p-7 min-h-[400px]">
        {!topic && <div className="h-full grid place-items-center text-muted-foreground"><div className="text-center"><Sparkles className="size-10 mx-auto mb-3 text-primary" /><p>Pick a module to load AI-generated notes.</p></div></div>}
        {loading && <p className="text-muted-foreground">Generating notes...</p>}
        {content && (
          <article className="prose prose-invert prose-sm max-w-none prose-pre:bg-background prose-pre:border prose-pre:border-border">
            <ReactMarkdown>{content}</ReactMarkdown>
          </article>
        )}
      </Card>
    </div>
  );
};

const ProgressTab = ({ plan, language }: { plan: typeof PLANS.beginner_core | typeof PLANS.fullstack_pro; language: string }) => (
  <Card className="bg-card-gradient border-border p-7">
    <h3 className="text-xl mb-4">Your Learning Path: {language}</h3>
    <div className="space-y-4">
      {plan.features.map((f, i) => (
        <div key={f} className="flex gap-3 items-center">
          <div className="size-8 rounded-full bg-muted grid place-items-center text-xs font-bold">{i + 1}</div>
          <div className="flex-1">{f}</div>
          <div className="text-xs text-muted-foreground">In progress</div>
        </div>
      ))}
    </div>
  </Card>
);

const ChatTab = () => {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = { role: "user" as const, content: input };
    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs);
    setInput(""); setLoading(true);

    try {
      const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
        body: JSON.stringify({ messages: newMsgs }),
      });
      if (!resp.ok || !resp.body) throw new Error("Chat failed");
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = ""; let acc = "";
      setMessages((p) => [...p, { role: "assistant", content: "" }]);
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let i: number;
        while ((i = buf.indexOf("\n")) !== -1) {
          let line = buf.slice(0, i); buf = buf.slice(i + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const j = line.slice(6).trim();
          if (j === "[DONE]") break;
          try {
            const parsed = JSON.parse(j);
            const c = parsed.choices?.[0]?.delta?.content;
            if (c) { acc += c; setMessages((p) => p.map((m, idx) => idx === p.length - 1 ? { ...m, content: acc } : m)); }
          } catch { buf = line + "\n" + buf; break; }
        }
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Chat error");
    } finally { setLoading(false); }
  };

  return (
    <Card className="bg-card-gradient border-border p-5 flex flex-col h-[560px]">
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">
        {messages.length === 0 && (
          <div className="h-full grid place-items-center text-center text-muted-foreground">
            <div><MessageSquare className="size-10 mx-auto mb-3 text-primary" /><p>Hi! I'm <b className="text-foreground">CodeMate</b>, your AI tutor.</p><p className="text-sm">Ask me anything about coding.</p></div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
              <article className="prose prose-invert prose-sm max-w-none prose-pre:bg-background prose-pre:my-2"><ReactMarkdown>{m.content || "..."}</ReactMarkdown></article>
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={send} className="flex gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask CodeMate anything..." className="flex-1 px-4 py-2.5 rounded-md bg-input border border-border" disabled={loading} />
        <Button type="submit" disabled={loading || !input.trim()} className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground"><Send className="size-4" /></Button>
      </form>
    </Card>
  );
};

export default Dashboard;
