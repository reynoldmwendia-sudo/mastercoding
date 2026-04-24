import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { PLANS, MPESA_NUMBER } from "@/lib/plans";
import { Smartphone, Copy, CheckCircle2 } from "lucide-react";

const Payment = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<{ enrollment_code: string; plan: keyof typeof PLANS; status: string; full_name: string } | null>(null);
  const [mpesaCode, setMpesaCode] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { navigate("/login"); return; }
      const { data } = await supabase.from("profiles").select("enrollment_code, plan, status, full_name").eq("user_id", session.user.id).maybeSingle();
      if (data) setProfile(data);
    })();
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mpesaCode.trim()) return toast.error("Enter the M-Pesa transaction code");
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const { error } = await supabase.from("profiles")
      .update({ mpesa_code: mpesaCode.trim().toUpperCase(), status: "awaiting_confirmation" })
      .eq("user_id", session.user.id);
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Payment submitted! Awaiting admin confirmation.");
    navigate("/dashboard");
  };

  if (!profile) return <div className="min-h-screen bg-hero" />;
  const planInfo = PLANS[profile.plan];

  return (
    <div className="min-h-screen bg-hero">
      <Navbar />
      <section className="container py-16 max-w-2xl">
        <Card className="bg-card-gradient border-primary/30 shadow-glow p-8 mb-6">
          <CheckCircle2 className="size-12 text-accent mx-auto mb-3" />
          <h2 className="text-center text-xl mb-2">Your Student ID is Ready</h2>
          <div className="text-center text-3xl font-bold text-gradient mb-2 tracking-widest">{profile.enrollment_code}</div>
          <p className="text-center text-sm text-muted-foreground">Save this code. You'll need it to set up your personal password after admin approval.</p>
        </Card>

        <Card className="bg-card-gradient border-border p-8">
          <div className="flex items-center gap-3 mb-6">
            <Smartphone className="size-7 text-primary" />
            <div>
              <h1 className="text-2xl">Pay with M-Pesa</h1>
              <p className="text-muted-foreground text-sm">{planInfo.name} · KSh {planInfo.price.toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-background/40 border border-border rounded-lg p-5 mb-6 space-y-3">
            <Step n={1} text="Open M-Pesa → Send Money" />
            <Step n={2} text={<>Send <b className="text-primary">KSh {planInfo.price.toLocaleString()}</b> to <b className="text-primary inline-flex items-center gap-2">{MPESA_NUMBER}
              <button type="button" onClick={() => { navigator.clipboard.writeText(MPESA_NUMBER); toast.success("Copied"); }}><Copy className="size-3.5" /></button>
            </b></>} />
            <Step n={3} text="Copy the M-Pesa transaction code from the SMS" />
            <Step n={4} text="Paste it below and submit for verification" />
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label>M-Pesa Transaction Code</Label>
              <Input value={mpesaCode} onChange={(e) => setMpesaCode(e.target.value)} placeholder="e.g. SK7H8J2L9M" maxLength={20} />
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">
              {loading ? "Submitting..." : "Submit Payment"}
            </Button>
          </form>
        </Card>
      </section>
      <Footer />
    </div>
  );
};

const Step = ({ n, text }: { n: number; text: React.ReactNode }) => (
  <div className="flex gap-3 text-sm">
    <span className="size-6 rounded-full bg-primary text-primary-foreground grid place-items-center text-xs font-bold flex-shrink-0">{n}</span>
    <span className="pt-0.5">{text}</span>
  </div>
);

export default Payment;
