import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Users, Briefcase, CalendarDays, Network, ArrowRight, Star } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import heroBg from "@/assets/hero-bg.jpg";

const features = [
  { icon: Users, title: "Alumni Directory", desc: "Search and connect with fellow alumni across industries and locations." },
  { icon: Briefcase, title: "Job Board", desc: "Exclusive career opportunities posted by alumni for alumni." },
  { icon: CalendarDays, title: "Events", desc: "Reunions, webinars, and networking events to stay connected." },
  { icon: Network, title: "Networking", desc: "Build meaningful professional relationships that last a lifetime." },
];

const testimonials = [
  { name: "Sarah Chen", year: "Class of 2018", text: "AlumniConnect helped me land my dream job through a referral from a fellow alumnus. The network is incredibly powerful.", role: "Product Manager at Google" },
  { name: "Marcus Johnson", year: "Class of 2015", text: "The events feature keeps me connected with classmates I haven't seen in years. It's like having your reunion every month.", role: "Founder, TechStart Inc." },
  { name: "Priya Sharma", year: "Class of 2020", text: "As a recent graduate, the mentorship opportunities through this platform have been invaluable for my career growth.", role: "Software Engineer at Meta" },
];

export default function Index() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBg} alt="Alumni networking event" className="h-full w-full object-cover" />
          <div className="absolute inset-0 hero-gradient opacity-85" />
        </div>
        <div className="container relative z-10 flex min-h-[600px] flex-col items-center justify-center py-24 text-center">
          <span className="mb-4 inline-block rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-4 py-1.5 text-sm font-medium text-primary-foreground animate-fade-in">
            🎓 Join 10,000+ Alumni
          </span>
          <h1 className="mb-6 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-primary-foreground md:text-6xl animate-fade-in" style={{ animationDelay: "0.1s" }}>
            Connecting Alumni.{" "}
            <span className="text-accent">Creating Opportunities.</span>
          </h1>
          <p className="mb-8 max-w-xl text-lg text-primary-foreground/80 animate-fade-in" style={{ animationDelay: "0.2s" }}>
            Build lifelong professional networks, discover career opportunities, and stay connected with your alma mater community.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <Button size="lg" asChild className="bg-accent text-accent-foreground hover:bg-accent/90 font-heading font-semibold px-8">
              <Link to="/auth?tab=register">
                Join Now <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
              <Link to="/directory">Explore Directory</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container py-20">
        <div className="mb-12 text-center">
          <h2 className="mb-3 text-3xl font-bold md:text-4xl">Everything You Need to Stay Connected</h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            Our platform provides all the tools you need to maintain and grow your professional alumni network.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <div key={f.title} className="group rounded-xl border bg-card p-6 card-elevated animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <f.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 font-heading text-lg font-semibold">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-y bg-muted/30 py-20">
        <div className="container">
          <div className="mb-12 text-center">
            <h2 className="mb-3 text-3xl font-bold">What Our Alumni Say</h2>
            <p className="text-muted-foreground">Hear from members of our growing community.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.name} className="rounded-xl border bg-card p-6 card-elevated">
                <div className="mb-4 flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                  ))}
                </div>
                <p className="mb-4 text-sm text-muted-foreground leading-relaxed">"{t.text}"</p>
                <div>
                  <p className="font-heading text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role} · {t.year}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="hero-gradient py-16">
        <div className="container text-center">
          <h2 className="mb-4 text-3xl font-bold text-primary-foreground">Ready to Reconnect?</h2>
          <p className="mb-6 text-primary-foreground/80">Join thousands of alumni building meaningful connections.</p>
          <Button size="lg" asChild className="bg-accent text-accent-foreground hover:bg-accent/90 font-heading font-semibold px-8">
            <Link to="/auth?tab=register">Get Started Free <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
}
