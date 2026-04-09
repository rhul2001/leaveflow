import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Shield, Clock, Calendar, CheckCircle2 } from "lucide-react";

export function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="px-6 py-4 flex items-center justify-between border-b bg-card">
        <div className="flex items-center gap-2 font-bold text-2xl text-primary">
          <Shield className="h-8 w-8" />
          <span>Optime</span>
        </div>
        <div className="flex gap-4">
          <Link href="/sign-in">
            <Button variant="ghost">Sign In</Button>
          </Link>
          <Link href="/sign-up">
            <Button>Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center p-6 max-w-4xl mx-auto">
        <h1 className="text-5xl font-extrabold tracking-tight text-foreground mb-6">
          Time off, <span className="text-primary">simplified.</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-10 max-w-2xl">
          Optime is the modern leave management platform that respects your time. 
          Clear balances, seamless requests, and organized team calendars in one place.
        </p>

        <div className="grid sm:grid-cols-3 gap-8 w-full mb-16 text-left">
          <div className="bg-card border p-6 rounded-xl shadow-sm">
            <Clock className="h-10 w-10 text-primary mb-4" />
            <h3 className="font-semibold text-lg mb-2">Track Balances</h3>
            <p className="text-muted-foreground text-sm">Know exactly how much time you have left across all leave types instantly.</p>
          </div>
          <div className="bg-card border p-6 rounded-xl shadow-sm">
            <CheckCircle2 className="h-10 w-10 text-primary mb-4" />
            <h3 className="font-semibold text-lg mb-2">Fast Approvals</h3>
            <p className="text-muted-foreground text-sm">Managers can review and approve requests with full context and a single click.</p>
          </div>
          <div className="bg-card border p-6 rounded-xl shadow-sm">
            <Calendar className="h-10 w-10 text-primary mb-4" />
            <h3 className="font-semibold text-lg mb-2">Team Calendar</h3>
            <p className="text-muted-foreground text-sm">See who is out when so you can plan projects and coverage without the guesswork.</p>
          </div>
        </div>

        <Link href="/sign-up">
          <Button size="lg" className="h-14 px-8 text-lg shadow-md">
            Start Managing Leave
          </Button>
        </Link>
      </main>

      <footer className="py-6 text-center text-sm text-muted-foreground border-t">
        © {new Date().getFullYear()} Optime Leave Management. All rights reserved.
      </footer>
    </div>
  );
}
