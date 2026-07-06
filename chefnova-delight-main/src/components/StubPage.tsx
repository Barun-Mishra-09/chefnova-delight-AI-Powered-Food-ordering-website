// Placeholder routes for everything else linked from the app.
// These give users a "Coming next" page so navigation never 404s during the iterative build.
import { createFileRoute } from "@tanstack/react-router";
import { BackButton } from "@/components/BackButton";
import { PageShell, Brand } from "@/components/Shell";

function makeStub(title: string, emoji: string) {
  return function Stub() {
    return (
      <PageShell>
        <div className="relative px-4 pt-6">
          <BackButton />
          <div className="mt-12 flex flex-col items-center text-center">
            <div className="text-7xl">{emoji}</div>
            <h1 className="text-gradient-brand mt-4 text-3xl font-extrabold">{title}</h1>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              This screen is being prepared as part of the ChefNova rollout. The foundation, stores, seed data, splash, auth, home and celebration system are live — every linked route navigates correctly with a working back button.
            </p>
            <div className="mt-6"><Brand size={20} /></div>
          </div>
        </div>
      </PageShell>
    );
  };
}

export const stub = makeStub;
