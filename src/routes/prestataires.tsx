import { createFileRoute } from "@tanstack/react-router";
import { WeddingInfoPage } from "@/components/wedding/info";
export const Route = createFileRoute("/prestataires")({ component: () => <WeddingInfoPage kind="prestataires" /> });
