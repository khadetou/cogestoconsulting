import { useEffect, useRef, useState } from "react"

import "./icons.css"
import "./espace-client.css"
import "./business-plan.css"
import {
  businessPlanMarkup,
  espaceClientVersion,
  portalMarkup,
} from "./markup.generated"
import { prepareBusinessPlan, preparePortal } from "./prepare"
import { clearSelects, syncSelects } from "./select-bridge"
import { PageLayout } from "@/components/layout"

/**
 * Hosts the "Espace client" prototype inside the site.
 *
 * The prototype is plain HTML and JavaScript (see espace-client-upstream/ and
 * scripts/sync-espace-client.ts). Its markup is placed in an element React
 * leaves alone, its scripts are loaded once that markup is in the page, and
 * the look comes entirely from the site's design in espace-client.css and
 * business-plan.css.
 */
export type EspaceClientView = "portal" | "plan"

declare global {
  interface Window {
    /** Set once the prototype's scripts have started in this document. */
    __cogestoEspaceClient?: EspaceClientView
  }
}

const STATIC_URL = "/espace-client-app"

const views: Record<
  EspaceClientView,
  {
    /** Heading blocks that sit on the navy band, whichever screen is shown. */
    heads: string
    markup: string
    prepare: (host: HTMLElement) => void
    scripts: Array<string>
  }
> = {
  portal: {
    heads: "[data-ec-head]",
    markup: portalMarkup,
    prepare: preparePortal,
    scripts: ["assets/demo.js", "assets/app.js", "assets/rapport.js"],
  },
  plan: {
    heads:
      "[data-ec-head], #vApp .pageHead, #vApp .pageHead + .note, #vApp .pageHead + .tabs, #vApp .page > h1:first-child",
    markup: businessPlanMarkup,
    prepare: prepareBusinessPlan,
    scripts: [
      "assets/demo.js",
      "business-plan/fsrp.js",
      "business-plan/app.js",
    ],
  },
}

type Status = "loading" | "ready" | "error"

function loadScript(path: string) {
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script")

    script.src = `${STATIC_URL}/${path}?v=${espaceClientVersion}`
    script.async = false
    script.onload = () => resolve()
    script.onerror = () => reject(new Error(`Chargement impossible : ${path}`))
    document.head.appendChild(script)
  })
}

/** True once the prototype has drawn a screen (or its own error message). */
function hasDrawn(host: HTMLElement) {
  return Boolean(
    host.querySelector(
      ".view:not(.hidden), #vEditor:not(.hidden), #vApp > *, main > section:not(.view)"
    )
  )
}

export function EspaceClientHost({ view }: { view: EspaceClientView }) {
  const shellRef = useRef<HTMLDivElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<Status>("loading")

  // Start the prototype. Its scripts bind to the page as they load, so they can
  // only run once per document: a second mount in the same document reloads it.
  useEffect(() => {
    const host = hostRef.current

    if (!host) return

    if (window.__cogestoEspaceClient === view && host.childElementCount > 0) {
      if (hasDrawn(host)) setStatus("ready")
      return
    }

    if (window.__cogestoEspaceClient) {
      window.location.reload()
      return
    }

    // The markup is placed here, outside React's rendering: React never sees
    // these elements, so it never resets what the scripts draw into them.
    window.__cogestoEspaceClient = view
    host.innerHTML = views[view].markup
    views[view].prepare(host)
    views[view].scripts
      .reduce(
        (previous, path) => previous.then(() => loadScript(path)),
        Promise.resolve()
      )
      .catch(() => setStatus("error"))
  }, [view])

  // Follow what the prototype draws: mark the page ready, and keep the navy
  // band sized to the heading of the screen on display.
  useEffect(() => {
    const shell = shellRef.current
    const host = hostRef.current

    if (!shell || !host) return

    let frame = 0
    let shownStep: string | undefined

    const measure = () => {
      frame = 0

      // On narrow screens the business-plan steps scroll sideways: bring the
      // step into view when it changes (never while the visitor scrolls them).
      const currentStep = host.querySelector<HTMLElement>(".steps button.on")
      const steps = currentStep?.parentElement

      if (currentStep && steps && currentStep.dataset.i !== shownStep) {
        shownStep = currentStep.dataset.i

        if (steps.scrollWidth > steps.clientWidth) {
          const step = currentStep.getBoundingClientRect()
          const strip = steps.getBoundingClientRect()

          steps.scrollLeft +=
            step.left - strip.left - (strip.width - step.width) / 2
        }
      }

      const heads = Array.from(
        host.querySelectorAll<HTMLElement>(views[view].heads)
      ).filter((element) => element.offsetParent !== null)

      if (heads.length === 0) {
        shell.style.removeProperty("--ec-band-height")
        return
      }

      const overlap = window.matchMedia("(min-width: 640px)").matches ? 84 : 56
      const bottom =
        Math.max(
          ...heads.map((element) => element.getBoundingClientRect().bottom)
        ) - shell.getBoundingClientRect().top

      shell.style.setProperty(
        "--ec-band-height",
        `${Math.round(bottom + overlap)}px`
      )
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }

    // The ready state must not wait for a frame: a tab opened in the
    // background gets none until it is shown.
    const onChange = () => {
      if (hasDrawn(host)) setStatus("ready")
      syncSelects(host)
      schedule()
    }

    const mutations = new MutationObserver(onChange)
    const sizes = new ResizeObserver(schedule)

    mutations.observe(host, {
      attributeFilter: ["class"],
      attributes: true,
      childList: true,
      subtree: true,
    })
    sizes.observe(host)
    window.addEventListener("resize", schedule)
    onChange()

    return () => {
      mutations.disconnect()
      sizes.disconnect()
      window.removeEventListener("resize", schedule)
      if (frame) window.cancelAnimationFrame(frame)
      clearSelects()
    }
  }, [view])

  // Leaving the client space must load a fresh document, so the prototype's
  // page-wide listeners never outlive it.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }

      const target = event.target instanceof Element ? event.target : null
      const link = target?.closest<HTMLAnchorElement>("a[href]")

      if (!link || link.target === "_blank" || link.hasAttribute("download")) {
        return
      }

      const url = new URL(link.href, window.location.href)

      if (
        url.origin !== window.location.origin ||
        url.pathname === window.location.pathname ||
        url.pathname.endsWith("/api.php")
      ) {
        return
      }

      event.preventDefault()
      event.stopPropagation()
      window.location.assign(url.href)
    }

    window.addEventListener("click", onClick, true)

    return () => {
      window.removeEventListener("click", onClick, true)
      window.setTimeout(() => {
        if (!document.querySelector("[data-ec-host]")) window.location.reload()
      }, 0)
    }
  }, [])

  return (
    <PageLayout showFooter={false}>
      <div
        className="ec-shell"
        data-status={status}
        data-view={view}
        ref={shellRef}
      >
        <div aria-hidden="true" className="ec-band" />
        <div className="site-container ec-container">
          <p className="ec-demo">
            <span>Version de démonstration</span>
            Vos comptes et vos dossiers sont enregistrés dans ce navigateur, sur
            cet appareil.
          </p>

          {status === "loading" ? (
            <div className="ec-loading" role="status">
              <span aria-hidden="true" />
              Ouverture de votre espace…
            </div>
          ) : null}

          {status === "error" ? (
            <div className="ec-failure" role="alert">
              <p>
                L’espace client n’a pas pu s’ouvrir. Vérifiez votre connexion,
                puis réessayez.
              </p>
              <button onClick={() => window.location.reload()} type="button">
                Réessayer
              </button>
            </div>
          ) : null}

          <div
            className={view === "plan" ? "ec-app ec-plan" : "ec-app ec-portal"}
            data-ec-host=""
            ref={hostRef}
          />
        </div>
      </div>
    </PageLayout>
  )
}
