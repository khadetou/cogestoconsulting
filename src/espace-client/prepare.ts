/**
 * Groups the prototype's elements before its scripts start, so the site's
 * layout (a heading on the navy band, then white panels) can be applied.
 *
 * Elements are only moved into new wrappers: every id the scripts look up stays
 * in the page. A missing element is skipped, so a new version of the prototype
 * degrades to a plainer layout instead of breaking.
 */

function group(
  nodes: Array<Element | null | undefined>,
  className: string,
  attributes: Record<string, string> = {}
) {
  const present = nodes.filter((node): node is Element => Boolean(node))

  if (present.length === 0) return null

  const wrapper = document.createElement("div")

  wrapper.className = className
  Object.entries(attributes).forEach(([name, value]) =>
    wrapper.setAttribute(name, value)
  )
  present[0].before(wrapper)
  present.forEach((node) => wrapper.appendChild(node))

  return wrapper
}

/** The heading block of a screen: it sits on the navy band. */
function head(nodes: Array<Element | null | undefined>, className = "") {
  return group(nodes, `ec-head ${className}`.trim(), { "data-ec-head": "" })
}

function panel(nodes: Array<Element | null | undefined>, className = "") {
  return group(nodes, `ec-panel ${className}`.trim())
}

/** A decorative icon tile, drawn from the site's icon set (see icons.css). */
function iconTile(name: string) {
  const tile = document.createElement("span")

  tile.className = "ec-icon-tile"
  tile.setAttribute("aria-hidden", "true")
  tile.style.setProperty("--ec-icon", `var(--ec-i-${name})`)

  return tile
}

export function preparePortal(host: HTMLElement) {
  const find = (selector: string) => host.querySelector(selector)
  const findAll = (selector: string) =>
    Array.from(host.querySelectorAll(selector))

  // Sign in: the same icon tile as the site's own sign-in page.
  find("#vAuth .pitch")?.prepend(iconTile("briefcase-business"))

  // Dashboard
  head([find("#vDash .dhead")])
  panel([find("#vDash .wrap > h2.sec"), find("#dList"), find("#dEmpty")])
  panel([find("#vDash .wrap > .row.sec"), find("#bList"), find("#bEmpty")])

  // New self-assessment
  head([find("#vNew .wrap > h1"), find("#vNew .wrap > h1 + .note")])
  findAll("#vNew .sec").forEach((section) => section.classList.add("ec-panel"))
  panel(
    [find("#nCount"), find("#nGo")?.parentElement, find("#nOut")],
    "ec-submit"
  )

  // Questionnaire
  head(
    [find("#qMeta")?.parentElement, find("#vQuiz .prog"), find("#qSteps")],
    "ec-quiz-head"
  )
  panel(
    [
      find("#qTitle"),
      find("#qDesc"),
      find("#qEv"),
      find("#vQuiz details.help"),
      find("#qList"),
      find("#qWarn"),
      find("#vQuiz .nav"),
    ],
    "ec-quiz"
  )

  // Results
  head([find("#rMeta")])
  find("#vRes .rhead")?.classList.add("ec-panel")
  findAll("#vRes .box").forEach((box) => box.classList.add("ec-panel"))
  panel([find("#rPrio")?.previousElementSibling, find("#rPrio")])

  // Account
  head([find("#vAcc .wrap > h1")])
  findAll("#vAcc .card").forEach((card) => card.classList.add("ec-panel"))

  // Administration
  head([find("#vAdm .dhead")])
  panel([find("#vAdm .tabs"), find("#admD"), find("#admU")])
}

export function prepareBusinessPlan(host: HTMLElement) {
  // The editor's title block and each list screen's heading sit on the band.
  host.querySelector("#vEditor section.hero")?.setAttribute("data-ec-head", "")
}
