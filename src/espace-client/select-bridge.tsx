import { useEffect, useReducer, useRef } from "react"
import { createRoot } from "react-dom/client"
import type { Root } from "react-dom/client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

/**
 * Shows the site's shadcn Select in place of every native <select> the
 * prototype draws. The native element stays in the page, hidden: the
 * prototype keeps reading and writing it, and each choice made in the shadcn
 * Select is written back to it with the usual "input" and "change" events.
 */

/** Radix Select does not accept "" as an item value. */
const EMPTY = "__ec-empty__"
const SYNC = "ec-select-sync"

const toKey = (value: string) => (value === "" ? EMPTY : value)
const fromKey = (key: string) => (key === EMPTY ? "" : key)

/** Tells the bridge when the prototype sets the value from its own code. */
function watchValue(select: HTMLSelectElement) {
  // Read here, not at import: the server has no HTMLSelectElement.
  const nativeValue = Object.getOwnPropertyDescriptor(
    HTMLSelectElement.prototype,
    "value"
  )!

  Object.defineProperty(select, "value", {
    configurable: true,
    get() {
      return nativeValue.get!.call(this)
    },
    set(value: string) {
      nativeValue.set!.call(this, value)
      this.dispatchEvent(new Event(SYNC))
    },
  })
}

function labelOf(select: HTMLSelectElement) {
  const explicit = select.getAttribute("aria-label")

  if (explicit) return explicit

  const label = select.labels.item(0) as HTMLLabelElement | null

  if (!label) return undefined

  const copy = label.cloneNode(true) as HTMLElement

  copy.querySelectorAll("select, .ec-select").forEach((node) => node.remove())

  return copy.textContent.replace(/\s+/g, " ").replace(/\*/g, "").trim()
}

function NativeSelectBridge({ select }: { select: HTMLSelectElement }) {
  const [, refresh] = useReducer((count: number) => count + 1, 0)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const observer = new MutationObserver(refresh)
    // Clicking the field's label focuses the native select: hand it over.
    const onFocus = () => triggerRef.current?.focus()

    observer.observe(select, {
      attributes: true,
      attributeFilter: ["disabled", "selected", "aria-label"],
      characterData: true,
      childList: true,
      subtree: true,
    })
    select.addEventListener(SYNC, refresh)
    select.addEventListener("change", refresh)
    select.addEventListener("focus", onFocus)

    return () => {
      observer.disconnect()
      select.removeEventListener(SYNC, refresh)
      select.removeEventListener("change", refresh)
      select.removeEventListener("focus", onFocus)
    }
  }, [select])

  const options = Array.from(select.options).map((option) => ({
    disabled: option.disabled,
    key: toKey(option.value),
    label: option.textContent.trim() || " ",
  }))
  const value = toKey(select.value)
  const compact = Boolean(select.closest("table"))

  return (
    <Select
      disabled={select.disabled}
      onValueChange={(key) => {
        select.value = fromKey(key)
        select.dispatchEvent(new Event("input", { bubbles: true }))
        select.dispatchEvent(new Event("change", { bubbles: true }))
      }}
      value={value}
    >
      <SelectTrigger
        aria-label={labelOf(select)}
        className={
          compact
            ? "ec-select-trigger h-10 w-full rounded-xl border-[#d0d5dd] bg-white px-3 text-sm font-medium text-[#101828] shadow-none hover:border-[#b9c6d8] focus-visible:border-[#152036] focus-visible:ring-4 focus-visible:ring-[#152036]/15 data-[empty=true]:text-[#667085] data-[size=default]:h-10"
            : "ec-select-trigger h-12 w-full rounded-2xl border-[#d0d5dd] bg-white px-4 text-base font-medium text-[#101828] shadow-none hover:border-[#b9c6d8] focus-visible:border-[#152036] focus-visible:ring-4 focus-visible:ring-[#152036]/15 data-[empty=true]:text-[#667085] data-[size=default]:h-12 md:text-[0.9375rem]"
        }
        data-empty={value === EMPTY}
        ref={triggerRef}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        className="z-[100] max-h-[min(22rem,var(--radix-select-content-available-height))] rounded-2xl border border-[#dce3ed] bg-white p-1 text-[#344054] shadow-[0_22px_70px_rgba(15,23,42,0.16)] ring-0"
        position="popper"
        sideOffset={6}
      >
        {options.map((option, index) => (
          <SelectItem
            className="min-h-10 rounded-xl px-3 py-2 pr-9 text-sm font-medium whitespace-normal text-[#344054] focus:bg-[#f1f4f8] focus:text-[#101828] not-data-[variant=destructive]:focus:**:text-[#101828] data-[state=checked]:font-semibold data-[state=checked]:text-[#152036]"
            disabled={option.disabled}
            key={`${index}-${option.key}`}
            value={option.key}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

const bridges = new Map<
  HTMLSelectElement,
  { container: HTMLElement; root: Root }
>()

/** Adds a shadcn Select to every new native select in `host`, removes stale ones. */
export function syncSelects(host: HTMLElement) {
  bridges.forEach((bridge, select) => {
    if (!select.isConnected) {
      bridges.delete(select)
      bridge.root.unmount()
      bridge.container.remove()
    }
  })

  host.querySelectorAll("select").forEach((select) => {
    if (
      bridges.has(select) ||
      select.multiple ||
      select.closest(".ec-select")
    ) {
      return
    }

    const container = document.createElement("span")

    container.className = "ec-select"
    // Radix keeps a form <select> of its own inside the container and fires
    // "change" from it: the prototype must only hear its own select.
    for (const type of ["change", "input"]) {
      container.addEventListener(type, (event) => event.stopPropagation())
    }

    select.classList.add("ec-native-select")
    select.tabIndex = -1
    select.setAttribute("aria-hidden", "true")
    select.after(container)
    watchValue(select)

    const root = createRoot(container)

    root.render(<NativeSelectBridge select={select} />)
    bridges.set(select, { container, root })
  })
}

export function clearSelects() {
  bridges.forEach((bridge) => {
    bridge.root.unmount()
    bridge.container.remove()
  })
  bridges.clear()
}
