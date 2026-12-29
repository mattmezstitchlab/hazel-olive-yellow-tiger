import { createFileRoute } from "@tanstack/react-router";
import { WeddingInfoPage } from "@/components/wedding/info";
export const Route = createFileRoute("/fonctionnalites")({ component: () => <WeddingInfoPage kind="fonctionnalites" /> });
