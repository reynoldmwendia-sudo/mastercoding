import { useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { PLANS, generateEnrollmentCode, type PlanId } from "@/lib/plans";
import { z } from "zod";

const schema = z.object({
  fullName: z.string().trim().min(2, "Name too short").max(80),
  email: z.string().trim().email("Invalid email").max(255).optional().or(z.literal("")),
  phone: z.string().trim().min(7, "Phone too short").max(20).optional().or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters").max(72),
});

const Signup = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialPlan = (params.get("plan") as PlanId) || "beginner_core";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [plan, setPlan] = useState<PlanId>(initialPlan);
  const [language, setLanguage] = useState("");
  const [loading, setLoading] = useState(false);

  const planLanguages = PLANS[plan].languages;

  const handleAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const result = schema.safeParse({ fullName, email, phone, password });
    if (!result.success) {
      toast.error(result.error.issues[0].message);
      return;
    }
    if (method === "email" && !email) return toast.error("Email required");
    if (method === "phone" && !phone) return toast.error("Phone required");
    setStep(2);
  };

  const handlePlan = () => {
    if (!language) return toast.error("Select a language to learn");
    setStep(3);
    submit();
  };

  const submit = async () => {
    setLoading(true);
    try {
      const fakeEmail = method === "email" ? email : `${phone.replace(/\D/g, "")}@phone.mastercoding.local`;
      const { data, error } = await supabase.auth.signUp({
        email: fakeEmail,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          data: { full_name: fullName },
        },
      });
      if (error) throw error;
      if (!data.user) throw new Error("Signup failed");

      const code = generateEnrollmentCode();
      const { error: pErr } = await supabase.from("profiles").insert({
        user_id: data.user.id,
        full_name: fullName,
        email: method === "email" ? email : null,
        phone: method === "phone" ? phone : null,
        plan,
        language,
        enrollment_code: code,
        status: "awaiting_payment",
      });
      if (pErr) throw pErr;

      toast.success(`Account created! Your student ID: ${code}`);
      navigate("/payment");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Signup failed";
      toast.error(msg);
      setStep(2);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-hero">
      <Navbar />
      <section className="container py-16 max-w-xl">
        <div className="flex justify-center gap-2 mb-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className={`h-2 w-16 rounded-full ${step >= n ? "bg-primary" : "bg-muted"}`} />
          ))}
        </div>

        {step === 1 && (
          <Card className="bg-card-gradient border-border p-8">
            <h1 className="text-2xl mb-1">Create your account</h1>
            <p className="text-muted-foreground text-sm mb-6">Sign up with email or phone.</p>
            <Tabs value={method} onValueChange={(v) => setMethod(v as "email" | "phone")}>
              <TabsList className="grid grid-cols-2 mb-5">
                <TabsTrigger value="email">Email</TabsTrigger>
                <TabsTrigger value="phone">Phone</TabsTrigger>
              </TabsList>
              <form onSubmit={handleAccount} className="space-y-4">
                <div>
                  <Label>Full name</Label>
                  <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Jane Doe" required />
                </div>
                <TabsContent value="email" className="m-0">
                  <Label>Email</Label>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
                </TabsContent>
                <TabsContent value="phone" className="m-0">
                  <Label>Phone</Label>
                  <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="07XXXXXXXX" />
                </TabsContent>
                <div>
                  <Label>Password</Label>
                  <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" required />
                </div>
                <Button type="submit" className="w-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">Continue</Button>
              </form>
            </Tabs>
          </Card>
        )}

        {step === 2 && (
          <Card className="bg-card-gradient border-border p-8">
            <h1 className="text-2xl mb-1">Choose your plan</h1>
            <p className="text-muted-foreground text-sm mb-6">Pick what fits your goals — and the language you want to start with.</p>
            <RadioGroup value={plan} onValueChange={(v) => { setPlan(v as PlanId); setLanguage(""); }} className="space-y-3 mb-6">
              {Object.values(PLANS).map((p) => (
                <Label key={p.id} className={`block p-5 rounded-lg border cursor-pointer transition-all ${plan === p.id ? "border-primary bg-primary/5" : "border-border"}`}>
                  <div className="flex items-start gap-3">
                    <RadioGroupItem value={p.id} className="mt-1" />
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-semibold">{p.name}</span>
                        <span className="text-primary font-bold">KSh {p.price.toLocaleString()}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{p.description}</p>
                    </div>
                  </div>
                </Label>
              ))}
            </RadioGroup>
            <div className="mb-6">
              <Label>What do you want to learn?</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger><SelectValue placeholder="Select a language" /></SelectTrigger>
                <SelectContent>
                  {planLanguages.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">Back</Button>
              <Button onClick={handlePlan} disabled={loading} className="flex-1 bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">
                {loading ? "Creating..." : "Continue to Payment"}
              </Button>
            </div>
          </Card>
        )}
      </section>
      <Footer />
    </div>
  );
};

export default Signup;
