import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { RoutineClockPanel } from "@/components/routine-clock-panel";

export const Route = createFileRoute("/klocka")({
  head: () => ({
    meta: [
      { title: "Rutinklocka – Vår Familj" },
      {
        name: "description",
        content:
          "Stor analog rutinklocka som visar dagens tidsblock, hur mycket tid som är kvar av timmen och vilka uppgifter som gäller just nu.",
      },
      { property: "og:title", content: "Rutinklocka – Vår Familj" },
      {
        property: "og:description",
        content:
          "Barnvänlig analog klocka med färgade tidsblock, nedräkning och dagens uppgifter.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClockPage,
});

function ClockPage() {
  return (
    <AppShell fitted>
      <RoutineClockPanel />
    </AppShell>
  );
}
