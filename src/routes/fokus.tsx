import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { FocusPage } from "@/components/focus-page";

export const Route = createFileRoute("/fokus")({
  head: () => ({
    meta: [
      { title: "Fokus – Vår Familj" },
      {
        name: "description",
        content:
          "Barnvänliga fokusövningar med en uppgift i taget, visuella timers, tysta tuggor och hjärngympa som ger stjärnor.",
      },
      { property: "og:title", content: "Fokus – Vår Familj" },
      {
        property: "og:description",
        content: "Träna koncentration med lugna timers och korta lekfulla uppdrag för barn.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FocusRoute,
});

function FocusRoute() {
  return (
    <AppShell>
      <FocusPage />
    </AppShell>
  );
}
