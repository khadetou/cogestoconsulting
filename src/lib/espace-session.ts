// Keep the production login form pinned to Cogesto. The override is for local Odoo only.
export const erpOrigin =
  import.meta.env.DEV && import.meta.env.VITE_COGESTO_LOCAL_ODOO === "1"
    ? "http://127.0.0.1:8078"
    : "https://erp.cogestoconsulting.com"

export const clientReturn = "/website/action/cogesto-return"
export const builderReturn = "/website/action/cogesto-builder"
export const builderPath = "/espace-client/business-plan"
export const builderLogin =
  "/login?redirect=" + encodeURIComponent(builderReturn)
export const clientLogin = "/login?redirect=" + encodeURIComponent(clientReturn)

export type ClientSession = {
  csrf: string
  inscription: boolean
  statuts: Record<string, string>
  max_upload: number
  user: null | {
    id: number
    name: string
    email: string
    internal: boolean
    /** "admin" for the advisers' group in Odoo, which checks it on every call. */
    role: "admin" | "user"
    entreprise: string
    tel: string
  }
}

export async function clientSession(): Promise<ClientSession> {
  const response = await fetch(erpOrigin + "/website/action/cogesto-session", {
    credentials: "include",
    cache: "no-store",
  })
  if (!response.ok) throw new Error("Espace client indisponible.")
  const session = await response.json()
  if (!session.csrf) throw new Error("Session indisponible.")
  return session
}
