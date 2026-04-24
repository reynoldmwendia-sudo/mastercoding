import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Shield, Mail, Check, X, LogOut, Users } from "lucide-react";
import { PLANS } from "@/lib/plans";

type Stage = "credentials" | "otp" | "panel";

interface Student {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  plan: keyof typeof PLANS;
  language: string;
  enrollment_code: string;
  mpesa_code: string | null;
  status: "awaiting_payment" | "awaiting_confirmation" | "accepted" | "rejected";
  created_at: string;
}

const Admin = () => {
  const [stage, setStage] = useState<Stage>("credentials");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [shownOtp, setShownOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);

  useEffect(() => {
    if (sessionStorage.getItem("admin_token")) {
      setStage("panel");
      loadStudents();
    }
  }, []);

  const loadStudents = async () => {
    const { data, error } = await supabase.functions.invoke("admin-students", { body: { action: "list" } });
    if (error) return toast.error(error.message);
    setStudents(data.students || []);
  };

  const requestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.functions.invoke("admin-otp", { body: { action: "request", username, password } });
    setLoading(false);
    if (error || data?.error) return toast.error(data?.error || error?.message || "Login failed");
    setShownOtp(data.otp);
    setStage("otp");
    toast.success("OTP generated");
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.functions.invoke("admin-otp", { body: { action: "verify", code: otpInput } });
    setLoading(false);
    if (error || data?.error) return toast.error(data?.error || error?.message || "Invalid code");
    sessionStorage.setItem("admin_token", data.token);
    setStage("panel");
    loadStudents();
  };

  const updateStatus = async (id: string, status: Student["status"]) => {
    const { error } = await supabase.functions.invoke("admin-students", { body: { action: "update_status", studentId: id, status } });
    if (error) return toast.error(error.message);
    toast.success(`Student ${status === "accepted" ? "accepted" : "rejected"}`);
    loadStudents();
  };

  const logout = () => { sessionStorage.removeItem("admin_token"); setStage("credentials"); setUsername(""); setPassword(""); setOtpInput(""); };

  if (stage === "credentials") {
    return (
      <div className="min-h-screen bg-hero">
        <Navbar />
        <section className="container py-16 max-w-md">
          <Card className="bg-card-gradient border-border p-8">
            <Shield className="size-10 text-primary mb-3" />
            <h1 className="text-2xl mb-1">Admin Login</h1>
            <p className="text-muted-foreground text-sm mb-6">Authorized personnel only.</p>
            <form onSubmit={requestOtp} className="space-y-4">
              <div><Label>Username</Label><Input value={username} onChange={(e) => setUsername(e.target.value)} required /></div>
              <div><Label>Password</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
              <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">
                {loading ? "Verifying..." : "Continue"}
              </Button>
            </form>
          </Card>
        </section>
        <Footer />
      </div>
    );
  }

  if (stage === "otp") {
    return (
      <div className="min-h-screen bg-hero">
        <Navbar />
        <section className="container py-16 max-w-md">
          <Card className="bg-card-gradient border-border p-8">
            <Mail className="size-10 text-primary mb-3" />
            <h1 className="text-2xl mb-1">Enter your one-time code</h1>
            <p className="text-muted-foreground text-sm mb-4">A 6-digit code was sent to <b className="text-foreground">reynoldmwendia@gmail.com</b>.</p>
            <div className="bg-primary/10 border border-primary/30 rounded-lg p-4 mb-5 text-center">
              <p className="text-xs text-muted-foreground mb-1">DEV: Your OTP</p>
              <p className="text-3xl font-mono tracking-[0.4em] text-primary">{shownOtp}</p>
            </div>
            <form onSubmit={verifyOtp} className="space-y-4">
              <Input value={otpInput} onChange={(e) => setOtpInput(e.target.value)} placeholder="000000" maxLength={6} className="text-center text-2xl tracking-[0.4em] font-mono" />
              <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">
                {loading ? "Verifying..." : "Verify & Continue"}
              </Button>
            </form>
          </Card>
        </section>
        <Footer />
      </div>
    );
  }

  const grouped = {
    awaiting_confirmation: students.filter((s) => s.status === "awaiting_confirmation"),
    awaiting_payment: students.filter((s) => s.status === "awaiting_payment"),
    accepted: students.filter((s) => s.status === "accepted"),
    rejected: students.filter((s) => s.status === "rejected"),
  };

  return (
    <div className="min-h-screen bg-hero">
      <Navbar />
      <section className="container py-10">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl mb-1">Admin Panel</h1>
            <p className="text-muted-foreground">Manage student enrollments</p>
          </div>
          <Button variant="outline" onClick={logout}><LogOut className="size-4 mr-2" /> Log out</Button>
        </div>

        <div className="grid sm:grid-cols-4 gap-4 mb-8">
          <Stat label="Awaiting Confirmation" value={grouped.awaiting_confirmation.length} color="text-primary" />
          <Stat label="Awaiting Payment" value={grouped.awaiting_payment.length} color="text-muted-foreground" />
          <Stat label="Accepted" value={grouped.accepted.length} color="text-accent" />
          <Stat label="Rejected" value={grouped.rejected.length} color="text-destructive" />
        </div>

        <Section title="Awaiting Payment Confirmation" students={grouped.awaiting_confirmation} onAccept={(id) => updateStatus(id, "accepted")} onReject={(id) => updateStatus(id, "rejected")} />
        <Section title="Awaiting Payment" students={grouped.awaiting_payment} />
        <Section title="Accepted Students" students={grouped.accepted} />
        <Section title="Rejected" students={grouped.rejected} />
      </section>
      <Footer />
    </div>
  );
};

const Stat = ({ label, value, color }: { label: string; value: number; color: string }) => (
  <Card className="bg-card-gradient border-border p-5">
    <div className={`text-3xl font-bold ${color}`}>{value}</div>
    <div className="text-xs text-muted-foreground mt-1">{label}</div>
  </Card>
);

const Section = ({ title, students, onAccept, onReject }: { title: string; students: Student[]; onAccept?: (id: string) => void; onReject?: (id: string) => void }) => (
  <div className="mb-10">
    <h2 className="text-xl font-semibold mb-3 flex items-center gap-2"><Users className="size-5 text-primary" /> {title} <span className="text-muted-foreground text-sm">({students.length})</span></h2>
    {students.length === 0 ? (
      <Card className="bg-card-gradient border-border p-6 text-center text-sm text-muted-foreground">No students here.</Card>
    ) : (
      <div className="space-y-3">
        {students.map((s) => (
          <Card key={s.id} className="bg-card-gradient border-border p-5 flex flex-wrap gap-4 items-center justify-between">
            <div className="flex-1 min-w-[260px]">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold">{s.full_name}</span>
                <Badge variant="outline" className="font-mono">{s.enrollment_code}</Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                {s.email || s.phone} · {PLANS[s.plan].name} · {s.language}
              </div>
              <div className="text-xs mt-1">
                {s.mpesa_code ? (
                  <span>M-Pesa code: <b className="text-primary font-mono">{s.mpesa_code}</b></span>
                ) : (
                  <span className="text-muted-foreground italic">awaiting confirmation</span>
                )}
              </div>
            </div>
            {onAccept && onReject && (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => onAccept(s.id)} className="bg-accent text-accent-foreground hover:bg-accent/90"><Check className="size-4 mr-1" /> Accept Student</Button>
                <Button size="sm" variant="destructive" onClick={() => onReject(s.id)}><X className="size-4 mr-1" /> Reject</Button>
              </div>
            )}
          </Card>
        ))}
      </div>
    )}
  </div>
);

export default Admin;
