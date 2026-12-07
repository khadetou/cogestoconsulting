import { createFileRoute } from "@tanstack/react-router"

import { EspaceClientHost } from "@/espace-client/host"

export const Route = createFileRoute("/espace-client_/business-plan")({
  head: () => ({
    meta: [
      { title: "Business plan | Espace client Cogesto Consulting" },
      {
        name: "description",
        content:
          "Construisez votre business plan pas à pas dans votre espace client Cogesto, puis transmettez-le à votre consultant.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: BusinessPlanPage,
})

function BusinessPlanPage() {
  return <EspaceClientHost view="plan" />
}
