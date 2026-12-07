import { mkdirSync } from "node:fs"
import { join } from "node:path"

import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"

/**
 * Walks the whole client space the way a beneficiary and a Cogesto
 * administrator would: sign-up, self-assessment, results, dashboard, account,
 * business plan (editor, finance, document, follow-up) and administration.
 *
 * Run against a started site:
 *   PW_BASE_URL=http://127.0.0.1:4795 bunx playwright test tests/espace-client.spec.ts
 * Set EC_SHOTS_DIR to also save a full-page capture of every screen.
 */
const baseURL = process.env.PW_BASE_URL ?? "http://127.0.0.1:3011"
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

    test("a beneficiary and an administrator use every screen", async ({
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

      // ------------------------------------- from the site's header link
      await page.goto(`${baseURL}/`)
      await page
        .getByRole("link", { name: "Espace client" })
        .filter({ visible: true })
        .first()
        .click()
      await expect(page).toHaveURL(/\/espace-client$/)

      // ---------------------------------------------------------- sign in
      await expect(
        page.getByRole("heading", { name: "Votre espace client Cogesto" })
      ).toBeVisible({ timeout: 30_000 })
      // The site's own header frames the client space.
      await expect(
        page.getByRole("img", { name: "Cogesto Consulting" }).first()
      ).toBeVisible()
      await capture(page, device, "01-sign-in")

      // ---------------------------------------------------------- sign up
      const email = `essai-${Date.now()}-${device}@exemple.sn`
      const password = `Essai-${Math.random().toString(36).slice(2, 10)}-7x`

      await page.getByRole("tab", { name: "Créer un compte" }).click()
      await page.locator("#rPre").fill("Awa")
      await page.locator("#rNom").fill("Diouf")
      await page.locator("#rMail").fill(email)
      await page.locator("#rTel").fill("+221 77 000 00 00")
      await page.locator("#rEnt").fill("Poulets du Cayor")
      await page.locator("#rFct").fill("Fondatrice et gérante")
      // Selects are the site's shadcn dropdown, synced to the prototype.
      await page
        .locator("#fReg")
        .getByRole("combobox", { name: "Pays" })
        .click()
      await page.getByRole("option", { name: "Sénégal" }).click()
      await expect(page.locator("#rPays")).toHaveValue("Sénégal")
      await page.locator("#rPw").fill(password)
      await page.locator("#rPw2").fill(password)
      await page.locator("#rOk").check()
      await capture(page, device, "02-sign-up")
      await page.locator("#fReg button[type=submit]").click()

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
      await expect(page.locator("#dList .dc")).toHaveCount(1)
      await capture(page, device, "06-dashboard")

      await goToHash(page, "#compte")
      await expect(
        page.getByRole("heading", { name: "Mon compte" })
      ).toBeVisible()
      await capture(page, device, "07-account")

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

      await goToHash(page, "#compte")
      await expect(
        page.getByRole("heading", { name: "Mon compte" })
      ).toBeVisible()
      await capture(page, device, "15-plan-account")

      // ----------------------------------------------------- administration
      await page.locator("#logout").click()
      await expect(
        page.getByRole("heading", { name: "Votre espace client Cogesto" })
      ).toBeVisible({ timeout: 30_000 })

      // The demonstration build ships its own administrator account: read it
      // from the demo script instead of repeating it here.
      const admin = await page.evaluate(async () => {
        const source = await (
          await fetch("/espace-client-app/assets/demo.js")
        ).text()
        const match = source.match(
          /const ADMIN = \{email: '([^']+)', pw: '([^']+)'\}/
        )

        return match ? { email: match[1], password: match[2] } : null
      })

      expect(admin, "demo administrator account").not.toBeNull()
      await page.locator("#lMail").fill(admin!.email)
      await page.locator("#lPw").fill(admin!.password)
      await page.locator("#fLogin button[type=submit]").click()
      await expect(page.locator("#dTitle")).toContainText("Bonjour")
      await goToHash(page, "#admin")
      await expect(
        page.getByRole("heading", { name: "Administration" })
      ).toBeVisible()
      await expect(page.locator("#tbD tbody tr")).toHaveCount(1)
      await capture(page, device, "16-admin-assessments")
      await page.locator("#tU").click()
      await expect(page.locator("#tbU tbody tr").first()).toBeVisible()
      await capture(page, device, "17-admin-beneficiaries")

      await page.goto(`${baseURL}/espace-client/business-plan#admin`)
      await expect(
        page.getByRole("heading", { name: "Administration Cogesto" })
      ).toBeVisible({ timeout: 30_000 })
      await page.waitForTimeout(500)
      await capture(page, device, "18-plan-admin")

      expect(problems, "page errors and failed requests").toEqual([])
    })
  })
}
