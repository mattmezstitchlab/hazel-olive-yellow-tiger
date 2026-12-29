import type { WeddingPublicView } from "@/lib/wedding/types";
import { createBlankWedding } from "@/lib/wedding/demo";
import { WeddingMiniSite } from "./mini-site";

/** Only the explicit public projection is rendered; private workspace data is never passed here. */
export function WeddingPublicSite({ view }: { view: WeddingPublicView }) {
  const data = createBlankWedding(view.template);
  data.template = view.template;
  data.profile = { ...data.profile, ...view.profile };
  data.sections = view.sections;
  data.events = view.events;
  return <div className="wedding-public-site"><WeddingMiniSite data={data} /><footer style={{ padding: "22px 7%", background: "var(--wed-paper)", color: "var(--wed-ink)", fontSize: 11 }}><a href="/" style={{ color: "inherit" }}>AIME® Wedding · Concevoir une fois. Composer à l’infini.</a></footer></div>;
}
