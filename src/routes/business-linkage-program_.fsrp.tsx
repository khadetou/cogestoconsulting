import { createFileRoute } from "@tanstack/react-router"

import { FsrpProgramPage } from "@/components/fsrp-program-page"
import { buildBreadcrumbSchema, buildSeoHead, buildServiceSchema, seoPages } from "@/lib/seo"

export const Route = createFileRoute("/business-linkage-program_/fsrp")({
  head: () =>
    buildSeoHead({
      ...seoPages.fsrp,
      jsonLd: [
        buildServiceSchema(seoPages.fsrp, "Accompagnement des projets agricoles et d’élevage au financement à coûts partagés du FSRP"),
        buildBreadcrumbSchema([
          { name: "Accueil", path: "/" },
          { name: "Programme FSRP / PRSA", path: seoPages.fsrp.path },
        ]),
      ],
    }),
  component: FsrpProgramPage,
})
