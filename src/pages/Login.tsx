import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Login = () => {
  const navigate = useNavigate();
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const loginEmail = method === "email" ? email : `${phone.replace(/\D/g, "")}@phone.mastercoding.local`;
      const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password });
      if (error) throw error;
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-hero">
      <Navbar />
      <section className="container py-16 max-w-md">
        <Card className="bg-card-gradient border-border p-8">
          <h1 className="text-2xl mb-1">Welcome back</h1>
          <p className="text-muted-foreground text-sm mb-6">Log in to continue your journey.</p>
          <Tabs value={method} onValueChange={(v) => setMethod(v as "email" | "phone")}>
            <TabsList className="grid grid-cols-2 mb-5">
              <TabsTrigger value="email">Email</TabsTrigger>
              <TabsTrigger value="phone">Phone</TabsTrigger>
            </TabsList>
            <form onSubmit={submit} className="space-y-4">
              <TabsContent value="email" className="m-0 space-y-4">
                <div>
                  <Label>Email</Label>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
              </TabsContent>
              <TabsContent value="phone" className="m-0 space-y-4">
                <div>
                  <Label>Phone</Label>
                  <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </div>
              </TabsContent>
              <div>
                <Label>Password</Label>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">
                {loading ? "Signing in..." : "Log In"}
              </Button>
            </form>
          </Tabs>
          <p className="text-center text-sm text-muted-foreground mt-5">
            New here? <Link to="/signup" className="text-primary hover:underline">Create an account</Link>
          </p>
        </Card>
      </section>
      <Footer />
    </div>
  );
};

export default Login;
