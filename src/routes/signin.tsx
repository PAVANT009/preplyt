import { createFileRoute, Navigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SignInButton } from "@clerk/tanstack-react-start";
import { useConvexAuth } from "convex/react";
import { PixelatedCanvas } from "#/components/auth/side-ipsum";
import { Link } from "@tanstack/react-router";
import { Button } from "#/components/ui/button";

export const Route = createFileRoute("/signin")({
  component: LoginPage,
});

function LoginPage() {
  const { isLoading, isAuthenticated } = useConvexAuth();

  if (isLoading) {
    return (
      <main className="grid min-h-svh place-items-center px-4 text-sm text-muted-foreground">
        Loading sign in...
      </main>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="min-h-svh overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.14),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(120,119,198,0.12),transparent_30%),linear-gradient(180deg,hsl(var(--background)),hsl(var(--muted)/0.35))] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto grid min-h-[calc(90svh-3rem)] w-full max-w-6xl overflow-hidden rounded-[2rem] border border-border/60 bg-[url('/ascii-art.png')] bg-cover bg-center bg-no-repeat shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] backdrop-blur-xl lg:grid-cols-[1.1fr_0.9fr]">
        <div className="relative w-full max-w-[600px] aspect-[3/4] overflow-hidden group sm:aspect-auto sm:h-[600px] lg:h-[750px]">
          <div className="absolute inset-0 " />

          {/* <PixelatedCanvas */}
          {/*   src="/ascii-art.png" */}
          {/*   width={600} */}
          {/*   height={750} */}
          {/*   cellSize={3} */}
          {/*   dotScale={3} */}
          {/*   shape="square" */}
          {/*   backgroundColor="#000000" */}
          {/*   dropoutStrength={0.4} */}
          {/*   interactive */}
          {/*   distortionStrength={3} */}
          {/*   distortionRadius={80} */}
          {/*   distortionMode="swirl" */}
          {/*   followSpeed={0.2} */}
          {/*   jitterStrength={4} */}
          {/*   jitterSpeed={4} */}
          {/*   sampleAverage */}
          {/*   tintStrength={0.2} */}
          {/*   className="hidden md:block grayscale-100" */}
          {/* /> */}
        </div>

        <section className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="relative flex h-fit min-h-[320px] w-full max-w-md overflow-hidden rounded-[1.75rem] border border-border/70 shadow-none">
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.12),rgba(0,0,0,0.42))]" />

            <div className="relative z-10 bg-card flex w-full flex-col justify-between p-6">
              <div className="space-y-2">
                <h1 className="font-serif text-3xl tracking-tight text-card-foreground">
                  Sign in to Preplyt
                </h1>
                <p className="max-w-sm text-sm leading-6 text-card-foreground/78">
                  Use Preplyt to access interviews, notes, and billing.
                </p>
              </div>

              <div className="space-y-4 rounded-[1.35rem] border border-white/10 bg-black/35 p-5 backdrop-blur-sm">
                <SignInButton
                  mode="redirect"
                  fallbackRedirectUrl="/"
                  signUpFallbackRedirectUrl="/"
                >
                  <Button type="button" className="h-12 w-full gap-3 text-base">
                    <span className="grid size-5 place-items-center rounded-full bg-white text-[11px] font-bold text-[#4285F4] shadow-sm">
                      G
                    </span>
                    Continue with Google
                    <ArrowRight className="size-4" />
                  </Button>
                </SignInButton>

                <div className="text-center text-sm text-muted-foreground">
                  Need an account?{" "}
                  <Link
                    to="/signup"
                    className="font-medium text-foreground underline underline-offset-4"
                  >
                    Sign up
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
