import { createFileRoute } from "@tanstack/react-router";
import { WeddingPrivateStudio } from "@/components/wedding/experience";

export const Route = createFileRoute("/builder")({ component: () => <WeddingPrivateStudio autoCreate /> });
