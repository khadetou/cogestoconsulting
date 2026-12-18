import { createFileRoute } from "@tanstack/react-router"
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react"
import { useEffect, useState } from "react"

import { PageLayout } from "@/components/layout"
import { Input } from "@/components/ui/input"

import {
  builderReturn,
  builderPath,
  clientReturn,
  clientSession,
  erpOrigin,
} from "@/lib/espace-session"

const odooLoginUrl = erpOrigin + "/web/login"

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Connexion | Cogesto Consulting" },
      {
        name: "description",
        content:
          "Accédez de manière sécurisée à votre espace de travail Cogesto Consulting.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: LoginPage,
})

function LoginPage() {
  const [csrfToken, setCsrfToken] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [client, setClient] = useState(true)
  const [clientTarget, setClientTarget] = useState(clientReturn)
  const [staffTarget, setStaffTarget] = useState("/odoo")
  const [signup, setSignup] = useState(false)
  const [active, setActive] = useState("")
  const [notice, setNotice] = useState("")
  const redirectTarget = client ? clientTarget : staffTarget

  useEffect(() => {
    let cancelled = false
    const search = new URLSearchParams(window.location.search)
    const destination = getLoginDestination(search)
    const isClient =
      destination === clientReturn || destination === builderReturn
    setClient(isClient)
    if (isClient) setClientTarget(destination)
    else setStaffTarget(destination)
    if (search.get("logged_out") === "1")
      setNotice("Votre session a été fermée.")
    if (search.get("login_error") === "1")
      setError(
        "Connexion impossible. Vérifiez votre adresse e-mail et votre mot de passe."
      )
    const token = new URLSearchParams(window.location.hash.slice(1)).get(
      "odoo_csrf"
    )
    if (token)
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      )
    clientSession()
      .then((session) => {
        if (cancelled) return
        setCsrfToken(session.csrf)
        setSignup(session.inscription)
        if (session.user) setActive(session.user.name)
        setLoading(false)
      })
      .catch(() => {
        if (cancelled) return
        // Keep the existing staff login available during an ERP module outage.
        if (!isClient && !token) {
          window.location.replace(getOdooLoginBootstrapUrl(destination))
          return
        }
        if (token && !isClient) setCsrfToken(token)
        else setError("L’espace client est temporairement indisponible.")
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <PageLayout showFooter={false}>
      <main className="relative isolate min-h-[calc(100svh-7rem)] overflow-hidden bg-[#f4f7fb]">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[26rem] bg-[radial-gradient(circle_at_20%_10%,rgba(83,213,190,0.2),transparent_45%),linear-gradient(145deg,#152036_0%,#1d2c49_70%,#223454_100%)]"
        />

        <div className="site-container relative py-6 sm:py-10">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-white/75 transition hover:text-white"
          >
            <ArrowLeft className="size-4" />
            Retour au site
          </a>

          <section className="mx-auto mt-5 grid max-w-5xl overflow-hidden rounded-[2rem] border border-white/10 bg-white shadow-[0_30px_90px_rgba(15,23,42,0.24)] lg:grid-cols-[1.05fr_0.95fr]">
            <div className="hidden bg-[#152036] p-7 text-white sm:p-10 lg:block lg:p-12">
              <div className="inline-flex size-14 items-center justify-center rounded-2xl bg-[#53d5be]/15 text-[#65e4cc]">
                <ShieldCheck className="size-7" />
              </div>

              <p className="mt-8 text-xs font-semibold tracking-[0.24em] text-[#65e4cc] uppercase">
                Cogesto Consulting
              </p>
              <h1 className="mt-4 max-w-md font-heading text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
                {client
                  ? "Votre projet, de l’idée au business plan."
                  : "Votre espace de travail Cogesto."}
              </h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-white/75">
                {client
                  ? "Évaluez votre entreprise et préparez votre dossier avec votre conseiller Cogesto."
                  : "Retrouvez vos missions et les dossiers de vos clients dans Odoo."}
              </p>
              <ul className="mt-9 space-y-4 text-sm text-white/80">
                {(client
                  ? [
                      "Faire le point avec un auto-diagnostic",
                      "Construire un business plan pas à pas",
                      "Transmettre le dossier et suivre les retours",
                    ]
                  : [
                      "Gérer vos projets et vos feuilles de temps",
                      "Consulter les dossiers transmis",
                      "Répondre aux clients selon vos droits",
                    ]
                ).map((item) => (
                  <li className="flex items-start gap-3" key={item}>
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#65e4cc]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
              <h2 className="flex items-center gap-3 font-heading text-3xl font-semibold tracking-tight text-[#101828]">
                <LockKeyhole className="size-6" /> Connexion
              </h2>
              <div
                role="group"
                aria-label="Choisir un espace"
                className="mt-6 flex rounded-2xl bg-[#eef2f7] p-1"
              >
                {["Espace client", "Back-office"].map((label, index) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={client === (index === 0)}
                    onClick={() => {
                      setClient(index === 0)
                      if (!csrfToken && !loading)
                        window.location.assign(
                          index === 0 ? "/login" : "/login?redirect=%2Fodoo"
                        )
                    }}
                    className="min-h-11 flex-1 rounded-xl px-2 text-sm font-semibold text-[#536075] aria-pressed:bg-white aria-pressed:text-[#152036] aria-pressed:shadow-sm"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-sm leading-6 text-[#536075]">
                {client
                  ? clientTarget === builderReturn
                    ? signup
                      ? "Connectez-vous ou créez votre compte pour créer ou reprendre votre business plan."
                      : "Connectez-vous pour créer ou reprendre votre business plan."
                    : "Accédez à vos diagnostics, business plans et échanges avec votre conseiller."
                  : "Accès réservé à l’équipe Cogesto avec votre compte Odoo."}
              </p>
              {active ? (
                <a
                  className="mt-6 rounded-full bg-[#152036] p-4 text-center text-sm font-semibold text-white"
                  href={
                    client
                      ? clientTarget === builderReturn
                        ? builderPath
                        : "/espace-client"
                      : erpOrigin + staffTarget
                  }
                >
                  Continuer avec {active}
                </a>
              ) : (
                <form
                  action={odooLoginUrl}
                  className="mt-7 grid gap-4"
                  method="post"
                  onSubmit={(event) => {
                    if (!csrfToken || loading) {
                      event.preventDefault()
                      setError("La connexion sécurisée n’est pas encore prête.")

                      return
                    }

                    setSubmitting(true)
                  }}
                >
                  <input name="csrf_token" type="hidden" value={csrfToken} />
                  <input name="redirect" type="hidden" value={redirectTarget} />
                  <input name="type" type="hidden" value="password" />

                  <label className="grid gap-2">
                    <span className="text-xs font-semibold tracking-[0.15em] text-[#667085] uppercase">
                      Adresse e-mail
                    </span>
                    <span className="relative block">
                      <Mail className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#98a2b3]" />
                      <Input
                        autoComplete="username"
                        className="h-13 rounded-2xl border-[#d0d5dd] bg-white pl-11 text-sm shadow-none focus-visible:border-[#152036] focus-visible:ring-[#152036]/15"
                        disabled={loading}
                        name="login"
                        placeholder="vous@exemple.com"
                        required
                        type="email"
                      />
                    </span>
                  </label>

                  <label className="grid gap-2">
                    <span className="text-xs font-semibold tracking-[0.15em] text-[#667085] uppercase">
                      Mot de passe
                    </span>
                    <span className="relative block">
                      <KeyRound className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#98a2b3]" />
                      <Input
                        autoComplete="current-password"
                        className="h-13 rounded-2xl border-[#d0d5dd] bg-white pr-12 pl-11 text-sm shadow-none focus-visible:border-[#152036] focus-visible:ring-[#152036]/15"
                        disabled={loading}
                        name="password"
                        placeholder="Votre mot de passe"
                        required
                        type={passwordVisible ? "text" : "password"}
                      />
                      <button
                        aria-label={
                          passwordVisible
                            ? "Masquer le mot de passe"
                            : "Afficher le mot de passe"
                        }
                        className="absolute top-1/2 right-3 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-[#667085] transition hover:bg-[#f2f4f7] hover:text-[#152036] focus-visible:ring-2 focus-visible:ring-[#53d5be]/40 focus-visible:outline-none"
                        onClick={() =>
                          setPasswordVisible((visible) => !visible)
                        }
                        type="button"
                      >
                        {passwordVisible ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </span>
                  </label>

                  {error ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">
                      <p>{error}</p>
                      <button
                        className="mt-1 font-semibold underline underline-offset-4"
                        onClick={() => window.location.reload()}
                        type="button"
                      >
                        Réessayer
                      </button>
                    </div>
                  ) : null}

                  {notice && !error ? (
                    <div
                      aria-live="polite"
                      className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-800"
                    >
                      {notice}
                    </div>
                  ) : null}

                  <button
                    className="mt-2 inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-[#152036] px-6 text-center text-sm font-semibold text-white shadow-[0_14px_30px_rgba(21,32,54,0.2)] transition hover:-translate-y-0.5 hover:bg-[#20304f] focus-visible:ring-4 focus-visible:ring-[#53d5be]/35 focus-visible:outline-none disabled:cursor-wait disabled:opacity-65 disabled:hover:translate-y-0"
                    disabled={loading || submitting || !csrfToken}
                    type="submit"
                  >
                    {loading ? (
                      <>
                        <LoaderCircle className="size-4 animate-spin" />
                        Préparation sécurisée…
                      </>
                    ) : submitting ? (
                      <>
                        <LoaderCircle className="size-4 animate-spin" />
                        Connexion…
                      </>
                    ) : (
                      <>
                        Se connecter
                        <ArrowRight className="size-4" />
                      </>
                    )}
                  </button>
                  <div className="flex flex-wrap justify-between gap-3 text-sm font-medium text-[#235565]">
                    <a
                      className="hover:underline"
                      href={erpOrigin + "/web/reset_password"}
                    >
                      Mot de passe oublié ?
                    </a>
                    {client && signup && (
                      <a
                        className="font-semibold hover:underline"
                        href={
                          erpOrigin +
                          "/web/signup?redirect=" +
                          encodeURIComponent(clientTarget)
                        }
                      >
                        Créer un compte
                      </a>
                    )}
                  </div>
                </form>
              )}

              <p className="mt-6 text-center text-xs leading-5 text-[#98a2b3]">
                Connexion sécurisée par Odoo · Cogesto Consulting
              </p>
            </div>
          </section>
        </div>
      </main>
    </PageLayout>
  )
}

function getLoginDestination(search: URLSearchParams) {
  if (search.get("return") === "/portal") {
    return "/?storefront_target=portal"
  }

  const redirect = search.get("redirect")

  if (!redirect) return clientReturn
  if (
    redirect.includes("\\") ||
    !redirect.startsWith("/") ||
    redirect.startsWith("//") ||
    /[\r\n]/.test(redirect)
  ) {
    return "/odoo"
  }

  return redirect
}

function getOdooLoginBootstrapUrl(redirect: string) {
  const url = new URL(odooLoginUrl)

  url.searchParams.set("redirect", redirect)
  url.searchParams.set("storefront_init", "1")

  return url.toString()
}
