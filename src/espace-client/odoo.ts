import {
  builderLogin,
  builderPath,
  clientLogin,
  clientSession,
  erpOrigin,
} from "@/lib/espace-session"
import {
  logoutFromOdoo,
  clearOdooSessionProfile,
  odooProfileCookieName,
} from "@/lib/odoo-session-profile"

const pending = "cogesto.client.destination"

function signIn() {
  clearOdooSessionProfile()
  if (location.hash)
    sessionStorage.setItem(pending, location.pathname + location.hash)
  else sessionStorage.removeItem(pending)
  location.replace(
    location.pathname === builderPath ? builderLogin : clientLogin
  )
}

export async function connectClient(plan: boolean) {
  const session = await clientSession()
  if (!session.user) {
    signIn()
    return false
  }
  const user = session.user
  const destination = sessionStorage.getItem(pending)
  sessionStorage.removeItem(pending)
  if (
    destination &&
    /^\/espace-client(\/business-plan)?(#[\w-]+)?$/.test(destination) &&
    destination !== location.pathname + location.hash &&
    destination.startsWith(location.pathname + "#") &&
    !location.hash
  ) {
    location.replace(destination)
  }

  // A tab left open must not keep showing this account after someone signs out
  // or another person signs in: ask Odoo again each time the page comes back.
  const shell = document.querySelector<HTMLElement>("[data-ec-host]")
  const show = (visible: boolean) => {
    if (shell) shell.style.display = visible ? "" : "none"
  }
  async function verify() {
    if (document.visibilityState !== "visible") return
    const current = await clientSession().catch(() => null)
    if (!current || current.user?.id === user.id) return show(true)
    show(false)
    if (current.user) location.replace(location.pathname)
    else signIn()
  }
  document.addEventListener("visibilitychange", verify)
  window.addEventListener("focus", verify)
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return
    // Restored by the "back" button: show nothing before Odoo has answered.
    show(false)
    void verify()
  })

  // This cookie only decorates the site header. Odoo verifies every request.
  const profile = {
    uid: user.id,
    login: user.email,
    name: user.name,
    isInternal: user.internal,
    updatedAt: Date.now(),
  }
  document.cookie =
    odooProfileCookieName +
    "=" +
    encodeURIComponent(JSON.stringify(profile)) +
    "; Path=/; Max-Age=28800; SameSite=Lax" +
    (location.protocol === "https:"
      ? "; Secure; Domain=.cogestoconsulting.com"
      : "")
  window.dispatchEvent(new Event("cogesto:profile"))

  async function api(
    action: string,
    body?: FormData | Record<string, unknown>,
    query?: string | Record<string, unknown>
  ) {
    if (action === "me")
      return {
        ...session,
        user: plan
          ? {
              ...user,
              nom: user.name,
              organisation: user.entreprise,
              telephone: user.tel,
            }
          : user,
      }
    if (action === "logout") return logoutFromOdoo()
    const form = new FormData()
    const params =
      typeof query === "string"
        ? Object.fromEntries(new URLSearchParams(query))
        : query
    if (body instanceof FormData) {
      const file = body.get("file")
      if (file) form.set("file", file)
    }
    form.set("action", action)
    form.set(
      "payload",
      JSON.stringify({ ...params, ...(body instanceof FormData ? {} : body) })
    )
    form.set("csrf_token", session.csrf)
    let response: Response
    try {
      response = await fetch(erpOrigin + "/website/action/cogesto-api", {
        method: "POST",
        credentials: "include",
        body: form,
      })
    } catch {
      // A rejected CSRF request can be returned as an HTML error without
      // CORS headers. Never replay a write after authentication changes.
      const current = await clientSession().catch(() => null)
      if (current && current.user?.id !== user.id) signIn()
      throw new Error(
        "Connexion interrompue. Vérifiez votre session avant de réessayer."
      )
    }
    if (response.status === 401) signIn()
    const result = await response.json().catch(() => ({}))
    if (!response.ok || !result.ok)
      throw Object.assign(new Error(result.error || "Dossier indisponible."), {
        status: response.status,
      })
    return result
  }

  Object.assign(window, {
    cogestoClient: {
      api,
      account: () =>
        location.assign(erpOrigin + (user.internal ? "/odoo" : "/my/account")),
      odoo: (action: string, id: number) =>
        `${erpOrigin}/odoo/action-${action}/${id}`,
      file: (id: number) => erpOrigin + "/website/action/cogesto-file?id=" + id,
    },
    SAVE_FILE: (name: string, blob: Blob) => {
      const link = document.createElement("a")
      link.href = URL.createObjectURL(blob)
      link.download = name
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 2000)
      return true
    },
  })
  return true
}
