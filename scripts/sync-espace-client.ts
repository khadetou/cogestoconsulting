/**
 * Imports the "Espace client Cogesto" prototype into the site.
 *
 * The prototype is plain HTML/CSS/JS written outside this repository. Its files
 * are kept unchanged in `espace-client-upstream/`. This script:
 *   1. copies its scripts and data to `public/espace-client-app/`, rewriting the
 *      relative addresses they use so they work from the site's routes;
 *   2. generates `src/espace-client/markup.generated.ts`, the page markup the
 *      React host injects (the prototype's own styles are not imported: the
 *      site's design lives in `src/espace-client/*.css`).
 *
 * To take a new version of the prototype: replace the files in
 * `espace-client-upstream/`, update `source.json`, then run
 *   bun scripts/sync-espace-client.ts
 * Every rewrite below states how many matches it expects, so a change in the
 * prototype that this script no longer understands stops the import.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import process from "node:process"
import { portalHtml, portalJs, planJs } from "./espace-odoo"
import { adminJs } from "./espace-odoo-admin"
import { guideJs } from "./espace-odoo-guide"
import { importJs } from "./espace-odoo-import"
import { pdfJs } from "./espace-odoo-pdf"

const root = process.cwd()
const upstreamDir = join(root, "espace-client-upstream")
const publicDir = join(root, "public/espace-client-app")
const generatedFile = join(root, "src/espace-client/markup.generated.ts")

/** Page addresses on the site. */
const PORTAL_URL = "/espace-client"
const PLAN_URL = "/espace-client/business-plan"
/** Where the static files are served from. */
const STATIC_URL = "/espace-client-app"

type Rule = {
  /** Text or pattern to find in the prototype. */
  find: string | RegExp
  replace: string
  /** Exact number of matches expected; the import fails otherwise. */
  count: number
  why: string
}

function read(relativePath: string) {
  return readFileSync(join(upstreamDir, relativePath), "utf8")
}

function write(file: string, content: string) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}

function rewrite(label: string, text: string, rules: Array<Rule>) {
  let output = text

  for (const rule of rules) {
    const pattern =
      typeof rule.find === "string"
        ? new RegExp(rule.find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")
        : rule.find
    const found = output.match(pattern)?.length ?? 0

    if (found !== rule.count) {
      throw new Error(
        `${label}: expected ${rule.count} match(es) for "${rule.why}", found ${found}. ` +
          "The prototype changed: review this rule before importing."
      )
    }

    output = output.replace(pattern, rule.replace)
  }

  return output
}

function between(label: string, text: string, start: string, end: string) {
  const from = text.indexOf(start)
  const to = text.indexOf(end, from)

  if (from < 0 || to < 0) {
    throw new Error(`${label}: could not find the expected page section.`)
  }

  return text.slice(from, to + end.length)
}

/* The site's palette for what the scripts draw on screen (charts, score bars). */
const SITE_GOLD = "#978360"
const SITE_NAVY = "#152036"
const SITE_DANGER = "#c10007"
const SITE_SUCCESS = "#007a55"

const siteLinks: Rule = {
  find: /https:\/\/www\.cogestoconsulting\.com\/?(?=["#a-z])/g,
  replace: "/",
  count: 0,
  why: "links to the public site become site-relative",
}

// ---------------------------------------------------------------- portal page
const portalMarkup = portalHtml(
  rewrite(
    "index.html",
    between(
      "index.html",
      read("index.html"),
      '<header class="top">',
      "</footer>"
    ),
    [
      {
        find: 'href="business-plan/#',
        replace: `href="${PLAN_URL}#`,
        count: 5,
        why: "links to the business-plan module",
      },
      {
        find: 'href="api.php?a=admin_export"',
        replace: `href="${PORTAL_URL}/api.php?a=admin_export"`,
        count: 1,
        why: "administration export link",
      },
      { ...siteLinks, count: 1 },
    ]
  )
)

write(
  join(publicDir, "assets/app.js"),
  portalJs(
    rewrite("assets/app.js", read("assets/app.js"), [
      {
        find: "fetch('api.php?a=",
        replace: `fetch('${PORTAL_URL}/api.php?a=`,
        count: 2,
        why: "client-space API calls",
      },
      {
        find: "fetch('business-plan/api.php?a=",
        replace: `fetch('${PLAN_URL}/api.php?a=`,
        count: 1,
        why: "business-plan API calls",
      },
      {
        find: /(["'])business-plan\/#/g,
        replace: `$1${PLAN_URL}#`,
        count: 2,
        why: "links to a business plan",
      },
      {
        find: "fetch('assets/referentiel.json')",
        replace: `fetch('${STATIC_URL}/assets/referentiel.json')`,
        count: 1,
        why: "question bank",
      },
      { find: /#C9A84C/gi, replace: SITE_GOLD, count: 3, why: "chart gold" },
      { find: /#c0392b/gi, replace: SITE_DANGER, count: 1, why: "low score" },
      { find: /#2e7d5b/gi, replace: SITE_SUCCESS, count: 1, why: "high score" },
    ])
  )
)

write(
  join(publicDir, "assets/rapport.js"),
  rewrite("assets/rapport.js", read("assets/rapport.js"), [
    {
      find: "'business-plan/vendor/",
      replace: `'${STATIC_URL}/business-plan/vendor/`,
      count: 4,
      why: "export libraries",
    },
  ])
)

for (const name of ["assets/referentiel.json", "business-plan/modeles.json"]) {
  write(join(root, "odoo-online/data", name.split("/")[1]), read(name))
}
write(
  join(publicDir, "assets/referentiel.json"),
  read("assets/referentiel.json")
)

// ------------------------------------------------------- business-plan module
const planPage = read("business-plan/index.html")

const planMarkup = rewrite(
  "business-plan/index.html (page)",
  between(
    "business-plan/index.html (page)",
    planPage,
    '<div class="utility" id="siteUtil">',
    '<div class="toast" id="toast" role="status"></div>'
  ),
  [
    {
      find: 'href="../#diagnostics"',
      replace: `href="${PORTAL_URL}#diagnostics"`,
      count: 2,
      why: "links back to the client space",
    },
    { ...siteLinks, count: 13 },
  ]
)

const inlineScripts = [...planPage.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map((match) => match[1])
  .sort((a, b) => b.length - a.length)
const planScript = inlineScripts.at(0)

if (!planScript || planScript.length < 100_000) {
  throw new Error(
    "business-plan/index.html: could not find the module's script."
  )
}

write(
  join(publicDir, "business-plan/app.js"),
  adminJs(
    importJs(
      pdfJs(
        guideJs(
          planJs(
            rewrite("business-plan/index.html (script)", planScript.trimStart(), [
              {
                find: '"api.php?a=',
                replace: `"${PLAN_URL}/api.php?a=`,
                count: 8,
                why: "business-plan API calls and download links",
              },
              {
                find: '"vendor/',
                replace: `"${STATIC_URL}/business-plan/vendor/`,
                count: 8,
                why: "export and import libraries",
              },
              {
                find: `<h2 class="h2">Partir d\\'un modèle ou d\\'un cas pratique</h2><p class="lead">Chaque modèle est un business plan complet. Une copie est créée dans votre espace : vous l\\'adaptez ensuite à votre projet.</p>`,
                replace: `<h2 class="h2">Modèles préparés par Cogesto</h2><p class="lead">Des exemples pour vous aider à démarrer, les mêmes pour tous les clients. Une copie est créée dans votre espace et vous l’adaptez à votre projet. Votre dossier n’est jamais visible par les autres clients.</p>`,
                count: 1,
                why: "models must not read as other clients' plans",
              },
              {
                find: `<article class="pcard tpl"><div><h3>'+esc(p.titre)+'</h3></div>`,
                replace: `<article class="pcard tpl"><div><h3>'+esc(p.titre)+'</h3><span class="ownerTag">Modèle Cogesto</span></div>`,
                count: 1,
                why: "each model is labelled as one",
              },
              {
                find: 'location.href="../#"',
                replace: `location.href="${PORTAL_URL}#"`,
                count: 1,
                why: "return to the client space when signed out",
              },
              {
                find: 'href="https://www.cogestoconsulting.com/"',
                replace: 'href="/"',
                count: 1,
                why: "link to the public site becomes site-relative",
              },
              {
                find: `["Chiffre d'affaires","ca","#162055"],["EBE","ebe","#C9A84C"],["Résultat net","rn","#6f7bb8"]`,
                replace: `["Chiffre d'affaires","ca","${SITE_NAVY}"],["EBE","ebe","${SITE_GOLD}"],["Résultat net","rn","#8a9ab5"]`,
                count: 1,
                why: "on-screen chart series",
              },
            ])
          )
        )
      )
    )
  )
)

write(
  join(publicDir, "business-plan/fsrp.js"),
  rewrite("business-plan/fsrp.js", read("business-plan/fsrp.js"), [
    {
      find: "'fsrp-modele.js'",
      replace: `'${STATIC_URL}/business-plan/fsrp-modele.js'`,
      count: 1,
      why: "FSRP workbook model",
    },
    {
      find: "'vendor/jszip.min.js'",
      replace: `'${STATIC_URL}/business-plan/vendor/jszip.min.js'`,
      count: 1,
      why: "zip library",
    },
  ])
)

write(
  join(publicDir, "business-plan/fsrp-modele.js"),
  read("business-plan/fsrp-modele.js")
)
write(
  join(publicDir, "business-plan/modeles.json"),
  read("business-plan/modeles.json")
)

// ------------------------------------------------------------ generated module
const source = JSON.parse(read("source.json")) as { version: string }

write(
  generatedFile,
  [
    "// Generated by scripts/sync-espace-client.ts from espace-client-upstream/.",
    "// Do not edit: change the prototype files or the script, then run it again.",
    "",
    `export const espaceClientVersion = ${JSON.stringify(source.version + "-odoo6")}`,
    "",
    `export const portalMarkup = ${JSON.stringify(portalMarkup)}`,
    "",
    `export const businessPlanMarkup = ${JSON.stringify(planMarkup)}`,
    "",
  ].join("\n")
)

console.log(
  `Espace client ${source.version} imported: ` +
    `${portalMarkup.length} + ${planMarkup.length} characters of page markup, ` +
    `scripts written to ${publicDir.replace(`${root}/`, "")}.`
)

// Share the builder's French labels with the adviser view in Odoo.
const labels = Object.fromEntries([
  ...Array.from(
    planScript.matchAll(/\["(\w+)","([^"]+)","(?:select|text|area)"/g),
    (match) => [match[1], match[2]]
  ),
  ...Array.from(
    planScript.matchAll(/hyp\("([^"]+)","(\w+)","([^"]+)"/g),
    (match) => [match[2], match[1] + " (" + match[3] + ")"]
  ),
])
if (!labels.nom || !labels.ca1)
  throw new Error("Business plan field labels missing")
write(
  join(root, "odoo-online/data/labels.json"),
  JSON.stringify(labels, null, 2) + "\n"
)
