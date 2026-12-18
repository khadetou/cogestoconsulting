import { mkdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"

// Only exercise the throwaway local Odoo database. Credentials are never bundled.
const baseURL = "http://127.0.0.1:3274"
const erp = "http://127.0.0.1:8078"
const fixture = process.env.EC_LOCAL_ACCOUNTS
test.skip(!fixture, "Requires the local Odoo fixture")
async function login(page: Page, key = "client") {
  const accounts = JSON.parse(readFileSync(fixture!, "utf8"))
  const form = page
    .locator("form")
    .filter({ has: page.locator('[name="login"]') })
  await expect(form).toHaveAttribute("action", erp + "/web/login")
  await form.locator('[name="login"]').fill(accounts[key].login)
  await form.locator('[name="password"]').fill(accounts[key].password)
  await form.getByRole("button", { name: "Se connecter" }).click()
}

const shotsDir = process.env.EC_SHOTS_DIR

const viewports = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 820, height: 1180 },
  phone: { width: 390, height: 844 },
}

async function capture(page: Page, device: string, name: string) {
  // The page must never scroll sideways, whatever the screen.
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  )

  expect(overflow, `${name}: horizontal overflow`).toBeLessThanOrEqual(1)

  if (!shotsDir) return

  const directory = join(shotsDir, device)

  mkdirSync(directory, { recursive: true })
  await page.screenshot({
    animations: "disabled",
    fullPage: true,
    path: join(directory, `${name}.png`),
  })
}

async function goToHash(page: Page, hash: string) {
  await page.evaluate((value) => {
    window.location.hash = value
  }, hash)
}

for (const [device, viewport] of Object.entries(viewports)) {
  test.describe(`espace client · ${device}`, () => {
    test.use({ viewport })

    test("one sign-in connects the questionnaire and the Odoo plan", async ({
      page,
    }) => {
      test.setTimeout(240_000)

      const problems: Array<string> = []

      page.on("pageerror", (error) => problems.push(`error: ${error.message}`))
      page.on("response", (response) => {
        if (response.status() >= 400 && response.url().startsWith(baseURL)) {
          problems.push(`${response.status()} ${response.url()}`)
        }
      })

      await page.goto(baseURL + "/login")
      await expect(
        page.locator('header a[href="/espace-client"]:visible')
      ).toHaveCount(0)
      await expect(
        page.getByRole("button", { name: "Se connecter" })
      ).toBeEnabled({ timeout: 30000 })
      await expect(
        page.getByRole("link", { name: "Créer un compte" })
      ).toHaveAttribute(
        "href",
        erp + "/web/signup?redirect=%2Fwebsite%2Faction%2Fcogesto-return"
      )
      await capture(page, device, "01-sign-in")
      await page
        .getByRole("button", { name: "Back-office", exact: true })
        .click()
      await expect(page.locator("input[name=redirect]")).toHaveValue("/odoo")
      await page
        .getByRole("button", { name: "Espace client", exact: true })
        .click()
      await login(page)
      await expect(page.locator("#dTitle")).toContainText("Bonjour Awa", {
        timeout: 30000,
      })
      await page.locator('#vDash .dhead a[href="#nouveau"]').click()
      // ------------------------------------------------ new self-assessment
      await expect(
        page.getByRole("heading", { name: "Nouveau diagnostic" })
      ).toBeVisible()
      await page.locator('.pc[data-p="m"]').click()
      await page
        .locator("#nFils")
        .getByRole("combobox", { name: "Filière" })
        .click()
      await page.getByRole("option", { name: "Aviculture" }).click()
      await page
        .locator("#nFils")
        .getByRole("combobox", { name: "Spéculation" })
        .click()
      await page.getByRole("option", { name: "Poulets de chair" }).click()
      await expect(page.locator("#nFils select[data-k=spe]")).toHaveValue(
        "chair"
      )
      await capture(page, device, "03b-select-open-check")
      await expect(page.locator("#nGo")).toBeEnabled()
      await capture(page, device, "03-new-assessment")
      await page.locator("#nGo").click()

      // ------------------------------------------------------ questionnaire
      await expect(page.locator("#qTitle")).toContainText("Étape 1 sur")
      // Leaving a step unanswered marks the missing questions.
      await page.locator("#next").click()
      await expect(page.locator("#qList .q.miss").first()).toBeVisible()

      let answered = 0

      await page
        .locator("#qList .q")
        .first()
        .locator('label.ch:has(input[value="4"])')
        .click()
      await page.locator("#qList .q").first().locator(".pf input").check()
      await capture(page, device, "04-questionnaire")

      for (let step = 0; step < 20; step += 1) {
        if (!(await page.locator("#vQuiz").isVisible())) break

        const questions = page.locator("#qList .q")
        const total = await questions.count()

        for (let index = 0; index < total; index += 1) {
          const value = String((answered % 5) + 1)

          answered += 1
          await questions
            .nth(index)
            .locator(`label.ch:has(input[value="${value}"])`)
            .click()

          const proof = questions.nth(index).locator(".pf input")

          if (answered % 2 === 0 && (await proof.count()) > 0) {
            await proof.check()
          }
        }

        await page.locator("#next").click()
        await page.waitForTimeout(350)
      }

      // ------------------------------------------------------------ results
      await expect(page.locator("#rTitle")).toContainText("Bilan de")
      await expect(page.locator("#radar polygon").first()).toBeVisible()
      await capture(page, device, "05-results")

      // ---------------------------------------------- dashboard and account
      await goToHash(page, "#diagnostics")
      await expect(page.locator("#dTitle")).toContainText("Bonjour Awa")
      await expect(page.locator("#dList .dc").first()).toBeVisible()
      await capture(page, device, "06-dashboard")

      // ------------------------------------------------------ business plan
      await page.goto(`${baseURL}/espace-client/business-plan#mes-plans`)
      await expect(
        page.getByRole("heading", { name: "Mes business plans" })
      ).toBeVisible({ timeout: 30_000 })
      await capture(page, device, "08-plans")

      await page.locator('[data-act="fromTpl"]').nth(1).click()
      await expect(page.locator("#vEditor")).toBeVisible()
      await expect(page.locator("#steps button")).toHaveCount(12)
      await capture(page, device, "09-plan-editor")

      await page.locator("#steps button", { hasText: "Plan financier" }).click()
      await capture(page, device, "10-plan-finance-inputs")
      await page
        .locator("#panel .tabs button", { hasText: "États prévisionnels" })
        .click()
      await expect(page.locator("#panel table.sysco").first()).toBeVisible()
      await capture(page, device, "11-plan-statements")
      await page
        .locator("#panel .tabs button", { hasText: "Lecture du banquier" })
        .click()
      await expect(page.locator("#panel .checks li").first()).toBeVisible()
      await capture(page, device, "12-plan-banker-view")

      await page
        .locator("#steps button", { hasText: "Aperçu et export" })
        .click()
      await expect(page.locator("#docOut .cover")).toBeVisible()
      await capture(page, device, "13-plan-document")

      await page
        .locator("#steps button", { hasText: "Suivi du dossier" })
        .click()
      await expect(
        page.getByRole("heading", { name: "Historique des versions" })
      ).toBeVisible()
      await capture(page, device, "14-plan-follow-up")

      const title = "Cayor " + device + " " + Date.now()
      await page.locator("#sTitre").fill(title)
      await page.locator('[data-act="rename"]').click()
      await expect(page.locator("#planTitle")).toHaveText(title)
      await page.reload()
      await expect(page.locator("#planTitle")).toHaveText(title)
      await page
        .locator("#steps button", { hasText: "Suivi du dossier" })
        .click()
      await page.locator("#attF").setInputFiles({
        name: "budget.txt",
        mimeType: "text/plain",
        buffer: Buffer.from("Cayor"),
      })
      await expect(page.locator("#atts")).toContainText("budget.txt")
      await page.locator("#sMsg").fill("Merci de vérifier le budget.")
      await page.locator('[data-act="submit"]').click()
      await expect(page.locator("#planInfo")).toContainText(
        "Transmis à Cogesto"
      )
      await expect(page.locator("#cmts")).toContainText("vérifier le budget")
      await capture(page, device, "15-transmis")
      expect(problems, "page errors and failed requests").toEqual([])
    })
  })
}

test("Odoo adviser reviews a submission and only its owner sees the reply", async ({
  page,
  browser,
}) => {
  test.setTimeout(90000)
  page.setDefaultTimeout(12000)
  await page.goto(baseURL + "/espace-client/business-plan")
  await expect(page).toHaveURL(/login\?redirect=/, { timeout: 20000 })
  await login(page)
  await expect(page.locator('[data-act="new"]')).toBeVisible({ timeout: 20000 })
  await page.locator('[data-act="new"]').click()
  await page.locator("#f_nom").fill("Coopérative de Thiès")
  await expect(page.locator("#saveState")).toContainText("Enregistré à")
  await page.reload()
  await expect(page.locator("#f_nom")).toHaveValue("Coopérative de Thiès")
  await page.locator("#steps button", { hasText: "Suivi du dossier" }).click()
  const title = "Projet local " + Date.now()
  await page.locator("#sTitre").fill(title)
  await page.locator('[data-act="rename"]').click()
  await expect(page.locator("#planTitle")).toHaveText(title)
  await page.locator("#sMsg").fill("Demande de relecture")
  await page.locator('[data-act="submit"]').click()
  await expect(page.locator("#planInfo")).toContainText("Transmis à Cogesto")
  const url = page.url()
  const advisor = await browser.newPage({
    viewport: { width: 1440, height: 960 },
  })
  advisor.setDefaultTimeout(12000)
  await advisor.goto(baseURL + "/login")
  await advisor
    .getByRole("button", { name: "Back-office", exact: true })
    .click()
  await login(advisor, "advisor")
  await advisor.waitForURL(erp + "/odoo**")
  const action = JSON.parse(readFileSync(fixture!, "utf8")).menu
  await advisor.goto(erp + "/odoo/action-" + action)
  await advisor.getByText(title, { exact: true }).click({ timeout: 45000 })
  await expect(advisor.locator('[name="x_submission"]')).toContainText(
    "Coopérative de Thiès"
  )
  await advisor.getByRole("tab", { name: "Échanges" }).click()
  await expect(advisor.getByText(/Demande de relecture/).first()).toBeVisible()
  await capture(advisor, "desktop", "16-conseiller")
  await advisor.getByRole("button", { name: "Répondre au client" }).click()
  const corrections = advisor
    .locator(".modal")
    .getByRole("radio", { name: "À corriger" })
  await corrections.check()
  await expect(corrections).toBeChecked()
  await advisor
    .locator(".modal [name=x_message] textarea")
    .fill("Merci de préciser votre apport.")
  await advisor
    .getByRole("button", { name: "Publier dans l’espace client" })
    .click()
  await expect(advisor.locator(".modal")).toHaveCount(0)
  await advisor.close()
  await page.reload()
  await expect(page.locator("#planInfo")).toContainText("À corriger")
  await page.locator("#steps button", { hasText: "Suivi du dossier" }).click()
  await expect(page.locator("#cmts")).toContainText("préciser votre apport")
  await capture(page, "desktop", "17-retour")
  const other = await browser.newPage()
  await other.goto(url)
  await expect(other).toHaveURL(/login\?redirect=/)
  await login(other, "other")
  await expect(other.locator("#panel")).toContainText("Dossier introuvable")
  await expect(other.locator("body")).not.toContainText(title)
  await other.close()
})

test("Odoo share link opens the builder and tracks a draft export for its owner", async ({
  page,
  browser,
}) => {
  test.setTimeout(100000)
  page.setDefaultTimeout(15000)
  await page.setViewportSize({ width: 1560, height: 930 })
  await page
    .context()
    .grantPermissions(["clipboard-read", "clipboard-write"], { origin: erp })
  await page.goto(baseURL + "/login")
  await page.getByRole("button", { name: "Back-office", exact: true }).click()
  await login(page, "advisor")
  await page.waitForURL(erp + "/odoo**")
  const action = JSON.parse(readFileSync(fixture!, "utf8")).menu
  await page.goto(erp + "/odoo/action-" + action)
  await page
    .getByRole("button", { name: "Partager le lien", exact: true })
    .first()
    .click({ timeout: 30000 })
  const dialog = page.locator(".modal")
  const url = baseURL + "/espace-client/business-plan"
  await expect(dialog).toContainText(url)
  await capture(page, "desktop", "18-partager")
  await dialog.getByText("Copier le message", { exact: true }).click()
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toContain("Bonjour,")
  await dialog
    .getByText("Copier le lien du business plan", { exact: true })
    .click()
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe(url)
  const link = await page.evaluate(() => navigator.clipboard.readText())
  await dialog.getByText("Fermer", { exact: true }).click()
  const client = await browser.newPage()
  client.setDefaultTimeout(15000)
  await client.goto(link)
  await expect(client).toHaveURL(
    baseURL + "/login?redirect=%2Fwebsite%2Faction%2Fcogesto-builder",
    { timeout: 15000 }
  )
  await expect(client.locator('a[href*="/web/signup"]')).toHaveAttribute(
    "href",
    erp + "/web/signup?redirect=%2Fwebsite%2Faction%2Fcogesto-builder"
  )
  await login(client)
  await client.locator('[data-act="new"]').click()
  const title = "Ferme du Saloum " + Date.now()
  await client.locator("#f_nom").fill("Contenu réservé au client")
  await expect(client.locator("#saveState")).toContainText("Enregistré à")
  await client.locator("#steps button", { hasText: "Suivi du dossier" }).click()
  await client.locator("#sTitre").fill(title)
  await client.locator('[data-act="rename"]').click()
  await expect(client.locator("#planTitle")).toHaveText(title)
  await client.locator("#steps button", { hasText: "Aperçu et export" }).click()
  const [download, logged] = await Promise.all([
    client.waitForEvent("download"),
    client.waitForResponse(
      (r) =>
        r.url() === erp + "/website/action/cogesto-api" &&
        !!r.request().postData()?.includes("plan_export")
    ),
    client.locator("#html").click(),
  ])
  expect(download.suggestedFilename()).toMatch(/\.html$/)
  expect(await download.failure()).toBeNull()
  expect(await logged.json()).toMatchObject({ ok: true })
  await page.reload()
  const row = page.locator(".o_data_row", { hasText: title })
  await expect(row).toContainText("Awa Diouf")
  await expect(row).toContainText("client@example.invalid")
  await expect(row).toContainText("HTML")
  await expect(row.locator('[name="x_generated_at"]')).toHaveText(/\d/)
  await expect(row.locator('[name="x_submitted_at"]')).toHaveText("")
  await capture(page, "desktop", "19-suivi")
  await row.getByText(title, { exact: true }).click()
  await expect(page.getByText(/contenu du brouillon reste privé/)).toBeVisible()
  await expect(page.locator(".o_form_view")).not.toContainText(
    "Contenu réservé au client"
  )
  await expect(
    page.getByRole("button", { name: "Répondre au client" })
  ).toHaveCount(0)
  await expect(page.locator('[name="x_export_ids"]')).toContainText("Awa Diouf")
  await capture(page, "desktop", "20-exports")
  await client.goto(erp + "/my/home")
  await client.getByText("Mes business plans", { exact: true }).click()
  await expect(client.locator('[data-act="new"]')).toBeVisible()
  await client.close()
})

test("new portal account returns to the shared business plan builder", async ({
  page,
}) => {
  test.setTimeout(60000)
  await page.goto(baseURL + "/espace-client/business-plan")
  await page.getByRole("link", { name: "Créer un compte" }).click()
  await expect(page).toHaveURL(new RegExp("^" + erp + "/web/signup"))
  const form = page.locator("form.oe_signup_form")
  await form
    .locator("[name=login]")
    .fill("signup-" + Date.now() + "@example.invalid")
  await form.locator("[name=name]").fill("Client de recette")
  const password = crypto.randomUUID()
  await form.locator("[name=password]").fill(password)
  await form.locator("[name=confirm_password]").fill(password)
  await form.locator("button[type=submit]").click()
  await expect(page.locator('[data-act="new"]')).toBeVisible({ timeout: 30000 })
})

test("Odoo email invitation and manual PACTES dossier linking", async ({
  page,
  browser,
}) => {
  test.setTimeout(100000)
  page.setDefaultTimeout(12000)
  const title = "Recette PACTES " + Date.now()
  const client = await browser.newPage()
  await client.goto(baseURL + "/espace-client/business-plan")
  await expect(client).toHaveURL(/login\?redirect=/, { timeout: 15000 })
  await login(client)
  await client.locator('[data-act="new"]').click()
  await client.locator("#f_nom").fill("Entreprise de recette")
  await expect(client.locator("#saveState")).toContainText("Enregistré à")
  await client.locator("#steps button", { hasText: "Suivi du dossier" }).click()
  await client.locator("#sTitre").fill(title)
  await client.locator('[data-act="rename"]').click()
  await expect(client.locator("#planTitle")).toHaveText(title)
  await client.locator('[data-act="submit"]').click()
  await expect(client.locator("#planInfo")).toContainText("Transmis à Cogesto")
  await client.close()
  await page.setViewportSize({ width: 1460, height: 1050 })
  await page.goto(baseURL + "/login")
  await page.getByRole("button", { name: "Back-office", exact: true }).click()
  await login(page, "advisor")
  await page.waitForURL(erp + "/odoo**")
  const action = JSON.parse(readFileSync(fixture!, "utf8")).menu
  const list = erp + "/odoo/action-" + action
  await page.goto(list)
  await page
    .getByRole("button", { name: "Partager le lien", exact: true })
    .first()
    .click({ timeout: 30000 })
  const modal = page.locator(".modal").last()
  await modal
    .locator('[name="x_address"] input')
    .fill("cancelled@example.invalid")
  await modal.getByRole("button", { name: "Envoyer par e-mail" }).click()
  await expect(modal).toContainText("Envoyer le lien")
  await modal.locator("footer button").last().click()
  await expect(modal.locator('[name="x_address"] input')).toBeVisible()
  await modal.getByText("Fermer", { exact: true }).click()
  await page.getByText(title, { exact: true }).click()
  await page
    .locator(".o_form_view")
    .getByRole("button", { name: "Partager le lien", exact: true })
    .click()
  await expect(modal.locator('[name="x_recipient_email"]')).toContainText(
    "client@example.invalid"
  )
  await capture(page, "desktop", "21-email")
  await modal.getByRole("button", { name: "Envoyer par e-mail" }).click()
  await expect(modal).toContainText("Envoyer le lien")
  await modal.locator("footer button.btn-primary").click()
  await expect(page.getByText("Invitation en attente d’envoi")).toBeVisible({
    timeout: 8000,
  })
  await expect(page.locator(".modal")).toHaveCount(0)
  await page.getByRole("button", { name: "Rattacher à PACTES" }).click()
  const dossier = modal.locator('[name="x_dossier_id"] input')
  await dossier.click()
  await expect(
    modal.getByText("Awa Diouf / Dossier 1", { exact: true })
  ).toBeVisible()
  await expect(
    modal.getByText("Autre bénéficiaire / Dossier 1", { exact: true })
  ).toHaveCount(0)
  await modal.getByText("Awa Diouf / Dossier 2", { exact: true }).click()
  await expect(modal.locator('[name="x_cohort_id"]')).toContainText(
    "Cohorte recette"
  )
  await capture(page, "desktop", "22-rattachement")
  await modal.getByRole("button", { name: "Créer le livrable" }).click()
  await expect(modal).toContainText("Confirmer le dossier")
  await modal.locator("footer button.btn-primary").click()
  await expect(page.locator('.o_form_view [name="x_snapshot"]')).toContainText(
    "Entreprise de recette"
  )
  await expect(
    page.locator('.o_form_view [name="x_dossier_id"]')
  ).toContainText("Awa Diouf / Dossier 2")
  await capture(page, "desktop", "23-pactes")
  await page.locator('.o_form_view [name="x_dossier_id"] a').click()
  await page.getByRole("button", { name: /Business plans$/ }).click()
  await expect(page.locator(".o_data_row", { hasText: title })).toHaveCount(1)
  await page.goto(list)
  await page.getByText(title, { exact: true }).click()
  await page.getByRole("tab", { name: "PACTES", exact: true }).click()
  await expect(page.locator('[name="x_pactes_ids"]')).toContainText(
    "Awa Diouf / Dossier 2"
  )
  await page.getByRole("button", { name: "Rattacher à PACTES" }).click()
  await expect(modal).toContainText("déjà rattachée")
})
