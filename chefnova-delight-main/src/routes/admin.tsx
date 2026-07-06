import { createFileRoute } from "@tanstack/react-router";
import { stub } from "@/components/StubPage";
export const Route = createFileRoute("/admin")({ component: stub("admin", "🍳") });
