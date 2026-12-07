import { createFileRoute } from "@tanstack/react-router"

import { EspaceClientHost } from "@/espace-client/host"

export const Route = createFileRoute("/espace-client")({
  head: () => ({
    meta: [
      { title: "Espace client | Cogesto Consulting" },
      {
        name: "description",
        content:
          "Un seul compte pour faire le point sur votre entreprise, construire votre business plan et travailler avec votre consultant Cogesto.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: EspaceClientPage,
})

function EspaceClientPage() {
  return <EspaceClientHost view="portal" />
}
