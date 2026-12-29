import { createFileRoute } from "@tanstack/react-router";
import { WeddingLanding } from "@/components/wedding/landing";

export const Route = createFileRoute("/wedding")({ component: () => <WeddingLanding /> });
