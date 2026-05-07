import { createFileRoute, Navigate, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SignUpButton } from "@clerk/tanstack-react-start";
import { useConvexAuth } from "convex/react";

import { Button } from "#/components/ui/button";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

function SignupPage() {
  const { isLoading, isAuthenticated } = useConvexAuth();

  if (isLoading) {
    return (
      <main className="grid min-h-svh place-items-center px-4 text-sm text-muted-foreground">
        Loading sign up...
      </main>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="min-h-svh overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.14),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(120,119,198,0.12),transparent_30%),linear-gradient(180deg,hsl(var(--background)),hsl(var(--muted)/0.35))] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto grid min-h-[calc(90svh-3rem)] w-full max-w-6xl overflow-hidden rounded-[2rem] border border-border/60 bg-[url('/ascii-art-2.png')] bg-cover bg-center bg-no-repeat shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] backdrop-blur-xl lg:grid-cols-[1.1fr_0.9fr]">
        <div className="relative w-full max-w-[600px] aspect-[3/4] overflow-hidden group sm:aspect-auto sm:h-[600px] lg:h-[750px]">
          <div className="absolute inset-0 " />
        </div>

        <section className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="relative flex h-fit min-h-[320px] w-full max-w-md overflow-hidden rounded-[1.75rem] border border-border/70 shadow-none">
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.12),rgba(0,0,0,0.42))]" />

            <div className="relative z-10 bg-card flex w-full flex-col justify-between p-6">
              <div className="space-y-2">
                <h1 className="font-serif text-3xl tracking-tight text-card-foreground">
                  Create your Preplyt account
                </h1>
                <p className="max-w-sm text-sm leading-6 text-card-foreground/78">
                  Use Preplyt to start a new workspace, sync notes, and keep
                  your billing and interviews in one place.
                </p>
              </div>

              <div className="space-y-4 rounded-[1.35rem] border border-white/10 bg-black/35 p-5 backdrop-blur-sm">
                <SignUpButton
                  mode="redirect"
                  fallbackRedirectUrl="/"
                  signInFallbackRedirectUrl="/"
                >
                  <Button type="button" className="h-12 w-full gap-3 text-base">
                    <span className="grid size-5 place-items-center rounded-full bg-white text-[11px] font-bold text-[#4285F4] shadow-sm">
                      G
                    </span>
                    Continue with Google
                    <ArrowRight className="size-4" />
                  </Button>
                </SignUpButton>

                <div className="text-center text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <Link
                    to="/signin"
                    className="font-medium text-foreground underline underline-offset-4"
                  >
                    Sign in
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
