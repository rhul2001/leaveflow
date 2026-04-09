import { useState } from "react";
import { useUpdateMe, useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, Users, Briefcase, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Role = "employee" | "manager";

export function Onboarding() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { data: existingUser } = useGetMe();
  const updateMe = useUpdateMe();

  const [firstName, setFirstName] = useState(existingUser?.firstName ?? "");
  const [lastName, setLastName] = useState(existingUser?.lastName ?? "");
  const [department, setDepartment] = useState(existingUser?.department ?? "");
  const [role, setRole] = useState<Role>(
    (existingUser?.role as Role) ?? "employee"
  );
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      setError("Please enter your first and last name.");
      return;
    }
    setError("");
    updateMe.mutate(
      { data: { firstName: firstName.trim(), lastName: lastName.trim(), role, department: department.trim() || undefined } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          navigate("/dashboard");
        },
        onError: () => {
          setError("Something went wrong. Please try again.");
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 font-bold text-2xl text-primary mb-4">
            <Shield className="h-8 w-8" />
            <span>LeaveFlow</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome aboard!</h1>
          <p className="text-muted-foreground mt-2">
            Let's set up your profile to get you started.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card border rounded-2xl shadow-sm p-8 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                placeholder="Jane"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                placeholder="Smith"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="department">Department <span className="text-muted-foreground text-xs">(optional)</span></Label>
            <Input
              id="department"
              placeholder="e.g. Engineering, HR, Sales..."
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <Label>I am joining as...</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("employee")}
                className={cn(
                  "flex flex-col items-center gap-3 p-5 rounded-xl border-2 transition-all cursor-pointer text-left",
                  role === "employee"
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border hover:border-primary/50 hover:bg-muted/40"
                )}
              >
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center",
                  role === "employee" ? "bg-primary/10" : "bg-muted"
                )}>
                  <Briefcase className={cn("h-6 w-6", role === "employee" ? "text-primary" : "text-muted-foreground")} />
                </div>
                <div>
                  <div className="font-semibold text-sm">Employee</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Submit leave requests and track balances</div>
                </div>
                {role === "employee" && (
                  <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-white" />
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={() => setRole("manager")}
                className={cn(
                  "flex flex-col items-center gap-3 p-5 rounded-xl border-2 transition-all cursor-pointer text-left",
                  role === "manager"
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border hover:border-primary/50 hover:bg-muted/40"
                )}
              >
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center",
                  role === "manager" ? "bg-primary/10" : "bg-muted"
                )}>
                  <Users className={cn("h-6 w-6", role === "manager" ? "text-primary" : "text-muted-foreground")} />
                </div>
                <div>
                  <div className="font-semibold text-sm">Manager</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Review, approve, and manage team leave</div>
                </div>
                {role === "manager" && (
                  <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-white" />
                  </div>
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">{error}</p>
          )}

          <Button type="submit" className="w-full h-12 text-base" disabled={updateMe.isPending}>
            {updateMe.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Setting up your account...
              </>
            ) : (
              "Continue to Dashboard"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
