/**
 * Administration of the business plans, added to the generated plan editor.
 *
 * Shown to the accounts Odoo reports as advisers (`user.role === "admin"`, the
 * group « Cogesto — Conseiller business plans »). Hiding these screens is only
 * a courtesy: Odoo checks the group again on every `admin_…` call and refuses
 * everybody else, so nothing here protects the data by itself.
 *
 * The screens themselves are in espace-odoo-admin.client.js. A plan is opened for reading: `P.lecture` is set, and nothing is ever saved.
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"
import process from "node:process"

function swap(js: string, find: string, replace: string) {
  const count = js.split(find).length - 1
  if (count !== 1)
    throw new Error(`Administration: expected 1 match, found ${count}: ${find}`)
  return js.replace(find, () => replace)
}

const ADMIN = readFileSync(
  join(process.cwd(), "scripts/espace-odoo-admin.client.js"),
  "utf8"
)

export function adminJs(text: string) {
  let js = swap(
    text,
    "function suiviUI(){",
    ADMIN + "function suiviUI(){"
  )
  js = swap(
    js,
    " P=null;showView(false);window.scrollTo(0,0);\n",
    ' P=null;showView(false);window.scrollTo(0,0);\n if(!/^admin-(plan|lire)-/.test(h))admPlan=null;\n if(/^admin(-|$)/.test(h)&&isAdm())return admRoute(h);\n admTurn++;\n'
  )
  // Attachments open inside the module: its styles do not reach the page body,
  // so the window was drawn, unstyled, below the page.
  js = swap(
    js,
    "document.body.appendChild(v);document.body.style.overflow",
    '(document.querySelector(".ec-app")||document.body).appendChild(v);document.body.style.overflow'
  )
  // A plan opened for reading is never saved, nor logged as the client's own export.
  js = swap(
    js,
    "async function save(){\n if(!P)return false;",
    "async function save(){\n if(!P)return false;\n if(P.lecture)return true;"
  )
  js = swap(
    js,
    ' if(result)void api("plan_export"',
    ' if(result&&!P.lecture)void api("plan_export"'
  )
  return swap(
    js,
    '  if(a=="new")return createPlan(',
    '  if(a&&a.startsWith("adm"))return isAdm()&&await admAct(a,b);\n  if(a=="new")return createPlan('
  )
}
