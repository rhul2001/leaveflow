import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Shield, Clock, Calendar, CheckCircle2, Briefcase, Users, ArrowRight } from "lucide-react";

export function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="px-6 py-4 flex items-center justify-between border-b bg-card">
        <div className="flex items-center gap-2 font-bold text-2xl text-primary">
          <Shield className="h-8 w-8" />
          <span>LeaveFlow</span>
        </div>
        <div className="flex gap-3">
          <Link href="/sign-in">
            <Button variant="ghost">Sign In</Button>
          </Link>
          <Link href="/sign-up">
            <Button>Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 max-w-5xl mx-auto w-full">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold tracking-tight text-foreground mb-4">
            Time off, <span className="text-primary">simplified.</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            LeaveFlow is the modern leave management platform that respects your time.
            Clear balances, seamless requests, and organized team calendars in one place.
          </p>
        </div>

        {/* Two portal cards */}
        <div className="grid sm:grid-cols-2 gap-6 w-full max-w-2xl mb-14">
          {/* Employee Portal */}
          <div className="bg-card border-2 border-border hover:border-primary/50 rounded-2xl p-8 flex flex-col items-center text-center gap-4 transition-all shadow-sm hover:shadow-md group">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center">
              <Briefcase className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold mb-1">Employee Portal</h2>
              <p className="text-sm text-muted-foreground">
                Submit leave requests, track your balances, and view team availability.
              </p>
            </div>
            <Link href="/sign-in" className="w-full">
              <Button variant="outline" className="w-full gap-2 group-hover:border-primary group-hover:text-primary">
                Sign in as Employee
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* Manager Portal */}
          <div className="bg-card border-2 border-border hover:border-primary/50 rounded-2xl p-8 flex flex-col items-center text-center gap-4 transition-all shadow-sm hover:shadow-md group">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center">
              <Users className="h-8 w-8 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold mb-1">Manager Portal</h2>
              <p className="text-sm text-muted-foreground">
                Review pending requests, approve or reject leave, and monitor your team.
              </p>
            </div>
            <Link href="/sign-in" className="w-full">
              <Button variant="outline" className="w-full gap-2 group-hover:border-primary group-hover:text-primary">
                Sign in as Manager
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-6 w-full max-w-3xl text-left">
          <div className="bg-card border p-5 rounded-xl shadow-sm">
            <Clock className="h-8 w-8 text-primary mb-3" />
            <h3 className="font-semibold mb-1">Track Balances</h3>
            <p className="text-muted-foreground text-sm">Know exactly how much time you have left across all leave types instantly.</p>
          </div>
          <div className="bg-card border p-5 rounded-xl shadow-sm">
            <CheckCircle2 className="h-8 w-8 text-primary mb-3" />
            <h3 className="font-semibold mb-1">Fast Approvals</h3>
            <p className="text-muted-foreground text-sm">Managers can review and approve requests with full context in one click.</p>
          </div>
          <div className="bg-card border p-5 rounded-xl shadow-sm">
            <Calendar className="h-8 w-8 text-primary mb-3" />
            <h3 className="font-semibold mb-1">Team Calendar</h3>
            <p className="text-muted-foreground text-sm">See who is out when so you can plan projects and coverage without guesswork.</p>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-sm text-muted-foreground border-t">
        © {new Date().getFullYear()} LeaveFlow. All rights reserved.
      </footer>
    </div>
  );
}
