import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk } from "@clerk/react";
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useGetMe } from "@workspace/api-client-react";

import { Layout } from "@/components/layout";
import { Home } from "@/pages/home";
import { Onboarding } from "@/pages/onboarding";
import { Dashboard } from "@/pages/dashboard";
import { LeavesList } from "@/pages/leaves/index";
import { NewLeave } from "@/pages/leaves/new";
import { LeaveDetail } from "@/pages/leaves/detail";
import { CalendarView } from "@/pages/calendar";
import { Balances } from "@/pages/balances";
import NotFound from "@/pages/not-found";

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env file");
}

function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-muted/30">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-muted/30">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/dashboard" />
      </Show>
      <Show when="signed-out">
        <Home />
      </Show>
    </>
  );
}

/**
 * Wraps a protected page.
 * - If signed out → redirect to home
 * - If signed in but no name → redirect to onboarding
 * - Otherwise render in Layout
 */
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { data: user, isLoading } = useGetMe();

  return (
    <>
      <Show when="signed-in">
        {isLoading ? null : !user?.firstName ? (
          <Redirect to="/onboarding" />
        ) : (
          <Layout>
            <Component />
          </Layout>
        )}
      </Show>
      <Show when="signed-out">
        <Redirect to="/" />
      </Show>
    </>
  );
}

/**
 * Onboarding route — only accessible when signed in; if already set up, skip to dashboard.
 */
function OnboardingRoute() {
  const { data: user, isLoading } = useGetMe();

  return (
    <>
      <Show when="signed-in">
        {isLoading ? null : user?.firstName ? (
          <Redirect to="/dashboard" />
        ) : (
          <Onboarding />
        )}
      </Show>
      <Show when="signed-out">
        <Redirect to="/" />
      </Show>
    </>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ClerkQueryClientCacheInvalidator />
          <Switch>
            <Route path="/" component={HomeRedirect} />
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />
            <Route path="/onboarding" component={OnboardingRoute} />

            <Route path="/dashboard" component={() => <ProtectedRoute component={Dashboard} />} />
            <Route path="/leaves" component={() => <ProtectedRoute component={LeavesList} />} />
            <Route path="/leaves/new" component={() => <ProtectedRoute component={NewLeave} />} />
            <Route path="/leaves/:id" component={() => <ProtectedRoute component={LeaveDetail} />} />
            <Route path="/calendar" component={() => <ProtectedRoute component={CalendarView} />} />
            <Route path="/balances" component={() => <ProtectedRoute component={Balances} />} />

            <Route component={NotFound} />
          </Switch>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
