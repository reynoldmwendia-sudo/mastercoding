import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Mail, Phone } from "lucide-react";
import { OWNER_EMAIL, MPESA_NUMBER } from "@/lib/plans";

const Contact = () => (
  <div className="min-h-screen bg-hero">
    <Navbar />
    <section className="container py-20 max-w-2xl">
      <h1 className="text-4xl md:text-5xl text-center mb-3">Get in Touch</h1>
      <p className="text-center text-muted-foreground mb-12">Questions? Want to enroll? Reach out directly.</p>
      <div className="grid sm:grid-cols-2 gap-5">
        <Card className="bg-card-gradient border-border p-7 text-center">
          <Mail className="size-9 text-primary mx-auto mb-4" />
          <h3 className="font-semibold mb-2">Email</h3>
          <a href={`mailto:${OWNER_EMAIL}`} className="text-sm text-muted-foreground hover:text-primary break-all">{OWNER_EMAIL}</a>
        </Card>
        <Card className="bg-card-gradient border-border p-7 text-center">
          <Phone className="size-9 text-primary mx-auto mb-4" />
          <h3 className="font-semibold mb-2">Phone / M-Pesa</h3>
          <a href={`tel:${MPESA_NUMBER}`} className="text-sm text-muted-foreground hover:text-primary">{MPESA_NUMBER}</a>
        </Card>
      </div>
    </section>
    <Footer />
  </div>
);

export default Contact;
