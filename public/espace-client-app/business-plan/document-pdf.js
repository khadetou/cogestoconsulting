/* Espace client Cogesto – PDF du business plan.
   Met en page le document (même contenu que l'aperçu) avec du vrai texte : couverture, sommaire cliquable,
   tableaux dont l'en-tête se répète, pied de page numéroté. Chargé à la demande par app.js (« Télécharger PDF »).
   window.BP_PDF(box, {jsPDF, nom, props}) -> Promise<Blob> ; box contient le HTML du document. */
(() => {
  "use strict"
  const NAVY = "#162055", GOLD = "#C9A84C", INK = "#1B1F33", MUTE = "#5D6280", LINE = "#DFE2EC", SOFT = "#F4F5F9", RED = "#B3261E", PALE = "#D6DAF0"
  const W = 210, H = 297, ML = 18, CW = W - 2 * ML, TOP = 20, END = 277, BODY = END - TOP
  const MM = 25.4 / 72
  const FONTS = [
    ["Manrope", "normal", "/fonts/Manrope-Regular.ttf"],
    ["Manrope", "bold", "/fonts/Manrope-Bold.ttf"],
    ["Baskerville", "normal", "/fonts/LibreBaskerville-Regular.ttf"],
  ]
  let fontData = null
  const loadFonts = () => (fontData = fontData || Promise.all(FONTS.map(async f => {
    const r = await fetch(f[2])
    if (!r.ok) throw new Error("Police indisponible")
    const u = new Uint8Array(await r.arrayBuffer())
    let s = ""
    for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000))
    return btoa(s)
  })).catch(e => { fontData = null; throw e }))

  /* Texte : espaces insécables à la française et caractères invisibles retirés */
  const NB = "\u00a0"
  const tidy = t => String(t).normalize("NFC").replace(/\r/g, "").replace(/\t/g, " ").replace(/[\u00ad\u200b\u2060\ufeff]/g, "").replace(/\u2011/g, "-").replace(/\u202f/g, NB)
    .replace(/(\d) (?=\d{2,3}(?!\d))/g, "$1" + NB).replace(/(\d) (?=(?:FCFA|%|m²|kg|g|km|ans?|mois|jours?)(?![\wÀ-ÿ]))/g, "$1" + NB)
    .replace(/ (?=[:;?!»%])/g, NB).replace(/« /g, "«" + NB)

  function runsOf(el, base) {
    const out = []
    el.childNodes.forEach(n => {
      if (n.nodeType === 3) { if (n.textContent) out.push({ t: tidy(n.textContent), b: base.b }) }
      else if (n.nodeType === 1) n.tagName === "BR" ? out.push({ t: "\n", b: base.b }) : out.push(...runsOf(n, { b: base.b || /^(B|STRONG)$/.test(n.tagName) }))
    })
    return out
  }

  /* HTML du document -> liste de blocs */
  function read(box) {
    const out = { cover: null, toc: [], blocks: [], foot: [] }
    const walk = el => {
      for (const n of el.children) {
        const c = n.classList, tag = n.tagName
        if (c.contains("cover")) {
          out.cover = [...n.children].map(k => ({ t: tidy(k.textContent).trim(), kind: k.classList.contains("k") ? "k" : k.tagName === "H1" ? "h1" : k.style.color ? "date" : "p" })).filter(k => k.t)
        } else if (tag === "H2" && /^Sommaire$/.test(n.textContent.trim())) continue
        else if (c.contains("toc0")) out.toc.push({ no: "", t: tidy(n.textContent).trim() })
        else if (c.contains("toc")) [...n.children].forEach((li, i) => out.toc.push({ no: i + 1 + ".", t: tidy(li.textContent).trim() }))
        else if (tag === "H1" || tag === "H2") out.blocks.push({ k: "h2", t: tidy(n.textContent).trim() })
        else if (tag === "H3" || tag === "H4") out.blocks.push({ k: "h4", t: tidy(n.textContent).trim() })
        else if (tag === "P") { if (n.textContent.trim()) out.blocks.push({ k: "p", runs: runsOf(n, {}), mute: c.contains("note") || c.contains("todo") }) }
        else if (tag === "UL" || tag === "OL") [...n.children].forEach((li, i, all) => out.blocks.push({ k: "li", runs: runsOf(li, {}), mark: tag === "OL" ? i + 1 + "." : "•", last: i === all.length - 1 }))
        else if (tag === "TABLE") out.blocks.push(table(n))
        else if (c.contains("foot")) out.foot = runsOf(n, {})
        else walk(n)
      }
    }
    walk(box)
    return out
  }
  function table(t) {
    /* dans l'ordre du document : t.rows place tous les en-têtes en premier */
    const rows = [...t.querySelectorAll("tr")].map(r => ({
      head: r.parentElement.tagName === "THEAD", tot: r.classList.contains("tot"), sub: r.classList.contains("sub"),
      cells: [...r.cells].map(c => ({
        runs: runsOf(c, {}), num: c.classList.contains("num"), neg: c.classList.contains("neg"), ref: c.classList.contains("ref"), cpt: c.classList.contains("cpt"),
        pad: (c.textContent.match(/^\u00a0*/) || [""])[0].length * 1.3,
      })),
    })).filter(r => r.cells.length)
    return { k: "table", rows, fiche: t.classList.contains("fiche") }
  }

  window.BP_PDF = async (box, meta) => {
    const data = await loadFonts()
    const pdf = new meta.jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true })
    FONTS.forEach((f, i) => { const file = f[2].split("/").pop(); pdf.addFileToVFS(file, data[i]); pdf.addFont(file, f[0], f[1]) })
    const doc = read(box)
    let y = TOP, page = 1

    /* ----- mesure et tracé du texte ----- */
    const widths = new Map(), glyphs = {}
    const font = (st, b) => pdf.setFont(st.f || "Manrope", b && !st.f ? "bold" : "normal")
    const has = (st, ch) => {
      const k = (st.f || "Manrope") + ch
      if (!(k in glyphs)) { font(st, false); const m = pdf.getFont().metadata; glyphs[k] = ch === NB || ch === " " || m.characterToGlyph(ch.codePointAt(0)) > 0 }
      return glyphs[k]
    }
    const known = (st, t) => { for (const ch of t) if (!has(st, ch)) return false; return true }
    /* Écritures et symboles absents des polices (arabe, emoji…) : dessinés par le navigateur, puis placés en image */
    const PX = 4, cv = document.createElement("canvas"), cx = cv.getContext("2d")
    const css = (st, b) => (b && !st.f ? "700 " : "400 ") + st.s * PX + "px " + (st.f ? "Georgia, serif" : "Manrope, system-ui, sans-serif")
    const width = (st, b, t) => {
      if (!t) return 0
      const k = (st.f || "") + (b ? 1 : 0) + "|" + t
      let w = widths.get(k)
      if (w === undefined) {
        if (known(st, t)) { font(st, b); pdf.setFontSize(100); w = pdf.getTextWidth(t.replace(/\u00a0/g, " ")) / 100 }
        else { cx.font = css({ f: st.f, s: 25 }, b); w = cx.measureText(t).width / PX / 25 * MM }
        widths.set(k, w)
      }
      return w * st.s
    }
    const put = (st, b, t, x, base, color) => {
      if (known(st, t)) { font(st, b); pdf.setFontSize(st.s); pdf.setTextColor(color); pdf.text(t.replace(/\u00a0/g, " "), x, base); return }
      const w = width(st, b, t), px = Math.ceil(w / MM * PX) + 4, h = Math.ceil(st.s * PX * 1.6)
      cv.width = px; cv.height = h
      cx.font = css(st, b); cx.fillStyle = color; cx.textBaseline = "alphabetic"; cx.fillText(t, 2, st.s * PX * 1.15)
      pdf.addImage(cv.toDataURL("image/png"), "PNG", x - 2 / PX * MM, base - st.s * 1.15 * MM, px / PX * MM, h / PX * MM, undefined, "FAST")
    }
    /* Coupe un texte en lignes : [{segs:[{t,b,x}], w, gap}] */
    const wrap = (runs, st, max) => {
      const lines = []
      let cur = { segs: [], w: 0 }, empty = 0
      const sp = width(st, false, " ") || st.s * 0.09
      const push = () => { lines.push(cur); cur = { segs: [], w: 0 } }
      const word = (t, b, glue) => {
        let w = width(st, b, t)
        const gap = cur.segs.length && !glue ? sp : 0
        if (cur.w + gap + w > max + 0.01) {
          if (cur.segs.length && !glue) push()
          while (width(st, b, t) > max) {
            let n = 1; const ch = [...t]
            while (n < ch.length && width(st, b, ch.slice(0, n + 1).join("")) <= max) n++
            if (n >= ch.length) break
            cur.segs.push({ t: ch.slice(0, n).join(""), b, x: 0 }); push(); t = ch.slice(n).join("")
          }
          w = width(st, b, t)
        }
        const x = cur.segs.length ? cur.w + (glue ? 0 : sp) : 0
        cur.segs.push({ t, b, x }); cur.w = x + w
      }
      let glue = true
      runs.forEach(r => r.t.split("\n").forEach((part, i) => {
        if (i) { if (cur.segs.length) { push(); empty = 0 } else if (lines.length && ++empty) lines[lines.length - 1].gap = true; glue = true }
        if (/^ /.test(part)) glue = false
        part.split(/ +/).forEach((t, j) => { if (j) glue = false; if (t) { word(t, r.b, glue && cur.segs.length > 0); glue = true } })
      }))
      if (cur.segs.length) push()
      return lines
    }
    const drawLine = (l, st, x, base, color, bold) => {
      /* mots voisins de même style : un seul tracé */
      const g = []
      l.segs.forEach(s => {
        const p = g[g.length - 1], b = bold || s.b, k = known(st, s.t)
        if (p && p.b === b && p.k === k) p.t += (Math.abs(s.x - p.end) > 0.01 ? " " : "") + s.t
        else g.push({ t: s.t, b, x: s.x, k })
        g[g.length - 1].end = s.x + width(st, s.b, s.t)
      })
      g.forEach(s => put(st, s.b, s.t, x + s.x, base, color))
    }
    const cut = (t, st, max) => { if (width(st, false, t) <= max) return t; const c = [...t]; while (c.length && width(st, false, c.join("").trim() + "…") > max) c.pop(); return c.join("").trim() + "…" }

    const newPage = () => { pdf.addPage(); page++; y = TOP }
    const room = () => END - y

    /* ----- couverture ----- */
    const cover = doc.cover || []
    {
      const inner = CW - 8, x = ML + 4
      let size = 30, parts
      const title = (cover.find(c => c.kind === "h1") || { t: meta.nom }).t
      for (; ; size -= 3) { parts = wrap([{ t: title }], { f: "Baskerville", s: size }, inner); if (parts.length <= 4 || size <= 15) break }
      const lh = size * MM * 1.28, st = { s: 11 }, ls = { s: 9 }
      const infos = cover.filter(c => c.kind === "p").flatMap(c => wrap([{ t: c.t }], st, inner))
      const date = cover.find(c => c.kind === "date"), kick = cover.find(c => c.kind === "k")
      const need = 62 + parts.length * lh + 8 + infos.length * 6.2 + 34, band = Math.min(H - 40, Math.max(168, need))
      pdf.setFillColor(NAVY); pdf.rect(0, 0, W, band, "F"); pdf.setFillColor(GOLD); pdf.rect(0, band, W, 2.4, "F")
      let cy = Math.max(48, (band - (need - 62)) / 2)
      if (kick) wrap([{ t: kick.t }], ls, inner).forEach((l, i) => drawLine(l, ls, x, cy - 6 + i * 4.6, GOLD))
      cy += size * MM + 5
      parts.forEach((l, i) => drawLine(l, { f: "Baskerville", s: size }, x, cy + i * lh, "#FFFFFF"))
      cy += (parts.length - 1) * lh + 14
      infos.forEach(l => { drawLine(l, st, x, cy, PALE); cy += 6.2 })
      if (date) put(st, false, date.t, x, cy + 6, GOLD)
      /* la mention finale de l'aperçu se place ici : seule, elle prendrait une dernière page */
      wrap(doc.foot, ls, inner).forEach((l, i) => drawLine(l, ls, x, band + 16 + i * 5, MUTE))
    }
    newPage()

    /* ----- blocs : hauteur, puis tracé ----- */
    const T = { s: 10 }, LH = 5.2, Q = { s: 10.5 }, HB = { f: "Baskerville", s: 17 }, F8 = { s: 8 }
    const hLines = (L, lh) => L.reduce((a, l) => a + lh + (l.gap ? lh * 0.45 : 0), 0)
    const drawText = (L, st, lh, x, color) => L.forEach(l => { if (y + lh > END + 0.5) newPage(); drawLine(l, st, x, y + lh * 0.72, color); y += lh + (l.gap ? lh * 0.45 : 0) })

    /* Tableaux : colonnes de chiffres à leur largeur exacte, le reste aux colonnes de texte */
    const PADX = 1.9, PADY = 1.35
    function fit(t) {
      if (t.w) return
      const n = Math.max(...t.rows.map(r => r.cells.length))
      const longest = (runs, st, b) => Math.max(0, ...runs.flatMap(r => r.t.split(/[ \n]+/).map(w => width(st, b || r.b, w))))
      const natural = (runs, st, b) => Math.max(0, ...runs.map(r => r.t).join("").split("\n").map(l => width(st, b, l)))
      for (const s of [8.6, 8.2, 7.8, 7.4, 7, 6.6, 6.2, 5.8, 5.4, 5]) {
        const st = { s }, min = [], nat = [], num = [], top = []
        for (let i = 0; i < n; i++) {
          let a = 0, b = 0, h = 0, isNum = false
          t.rows.forEach(r => {
            const c = r.cells[i]; if (!c) return
            const bold = r.head || r.tot || r.sub || c.ref
            if (c.num && !r.head) isNum = true
            a = Math.max(a, longest(c.runs, st, bold) + (r.head ? 0 : c.pad)); b = Math.max(b, r.head ? 0 : natural(c.runs, st, bold)); if (r.head) h = Math.max(h, natural(c.runs, st, true))
          })
          b = Math.max(a, b); num.push(isNum); top.push(Math.min(h, 25) + 2 * PADX + 0.2); nat.push(b + 2 * PADX + 0.2); min.push((isNum ? b : Math.max(a, Math.min(b, 26))) + 2 * PADX + 0.2)
        }
        const sum = a => a.reduce((x, v) => x + v, 0)
        t.st = st; t.num = num
        if (t.fiche && n === 2) { t.w = [CW * 0.36, CW * 0.64]; break }
        if (sum(min) > CW && s > 5) continue
        const big = Math.max(0, ...min.filter((v, i) => num[i])), even = min.map((v, i) => num[i] ? big : v)
        const w = sum(even) <= CW * 0.97 ? even : min.slice()
        let left = CW - sum(w)
        if (left < 0) { const k = CW / sum(w); t.w = w.map(v => v * k); break }
        /* en-têtes de chiffres : sur une ligne ou deux quand la place existe */
        const more = w.map((v, i) => num[i] ? Math.max(0, top[i] - v) : 0), extra = sum(more)
        if (extra > 0) { const k = Math.min(1, left * 0.5 / extra); more.forEach((v, i) => { w[i] += v * k }); left = CW - sum(w) }
        const want = w.map((v, i) => num[i] ? 0 : Math.max(0, nat[i] - v)), all = sum(want)
        if (all > 0) { const k = Math.min(1, left / all); want.forEach((v, i) => { w[i] += v * k }); left = CW - sum(w) }
        if (left > 0.01) { const txt = num.map(v => !v), c = txt.filter(Boolean).length; const base = sum(w.filter((v, i) => txt[i])); w.forEach((v, i) => { w[i] += c ? (txt[i] ? left * v / base : 0) : left / n }) }
        t.w = w; break
      }
      t.lh = t.st.s * MM * 1.36; t.py = PADY
      t.rows.forEach(r => {
        r.lines = r.cells.map((c, i) => wrap(c.runs.map(x => ({ t: x.t, b: x.b || r.head || r.tot || r.sub || c.ref })), t.st, t.w[i] - 2 * PADX - c.pad))
        r.n = Math.max(1, ...r.lines.map(l => l.length)); r.h = r.n * t.lh + 2 * t.py
      })
      measure(t)
    }
    const TIGHT = 0.75
    function measure(t) {
      t.h = t.rows.reduce((a, r) => a + r.h, 0); t.low = t.h - t.rows.length * 2 * (PADY - TIGHT)
      const f = t.rows.findIndex(r => !r.head)
      t.start = t.rows.slice(0, f < 0 ? t.rows.length : f + 2).reduce((a, r) => a + Math.min(r.h, 40), 0)
    }
    function rowPart(t, r, a, b, top) {
      const h = (b - a) * t.lh + 2 * t.py
      if (r.head) { pdf.setFillColor(NAVY); pdf.rect(ML, top, CW, h, "F") }
      else if (r.sub) { pdf.setFillColor(SOFT); pdf.rect(ML, top, CW, h, "F") }
      if (r.tot) { pdf.setDrawColor(NAVY); pdf.setLineWidth(0.5); pdf.line(ML, top, ML + CW, top) }
      if (!r.head) { pdf.setDrawColor(LINE); pdf.setLineWidth(0.2); pdf.line(ML, top + h, ML + CW, top + h) }
      let x = ML
      r.cells.forEach((c, i) => {
        const L = r.lines[i].slice(a, b), off = r.head || (c.num && L.length < b - a) ? (b - a - L.length) * t.lh / 2 : 0
        const strong = r.head || r.tot || r.sub || c.ref, color = r.head ? "#FFFFFF" : c.neg ? RED : strong ? NAVY : c.cpt ? MUTE : INK
        L.forEach((l, j) => drawLine(l, t.st, c.num ? x + t.w[i] - PADX - l.w : x + PADX + c.pad, top + t.py + off + j * t.lh + t.lh * 0.74, color, strong))
        x += t.w[i]
      })
      return h
    }
    function drawTable(t) {
      /* à quelques lignes près, on resserre plutôt que de couper le tableau */
      if (t.h > room() && t.low <= room()) { t.py = Math.max(TIGHT, PADY - (t.h - room() + 0.1) / t.rows.length / 2); t.rows.forEach(r => { r.h = r.n * t.lh + 2 * t.py }) }
      let head = []
      t.rows.forEach((r, i) => {
        if (r.head) { head = i && t.rows[i - 1].head ? head.concat(r) : [r]; const nx = t.rows[i + 1]; if (y + r.h + (nx ? Math.min(nx.h, 40) : 0) > END) newPage(); y += rowPart(t, r, 0, r.n, y); return }
        const again = () => { newPage(); head.forEach(h => { y += rowPart(t, h, 0, h.n, y) }) }
        const lastTwo = i === t.rows.length - 2 ? t.rows[i + 1].h : 0
        let a = 0
        while (a < r.n) {
          const fits = Math.floor((END - y - 2 * t.py) / t.lh + 0.001), left = r.n - a
          if (left <= fits && (y + (left * t.lh + 2 * t.py) + lastTwo <= END + 0.01 || lastTwo > 60)) { y += rowPart(t, r, a, r.n, y); a = r.n }
          else if (left * t.lh > 50 && fits >= 3) { const b = a + Math.min(left, fits); y += rowPart(t, r, a, b, y); a = b; if (a < r.n) again() }
          else again()
        }
      })
      y += 4.5
    }

    const B = doc.blocks, seen = []
    B.forEach(b => {
      if (b.k === "h2") { b.L = wrap([{ t: b.t }], HB, CW); b.h = b.L.length * 7.6 + 7 }
      else if (b.k === "h4") { b.L = wrap([{ t: b.t, b: true }], Q, CW); b.h = b.L.length * 5.2 + 1 }
      else if (b.k === "p") { b.st = b.mute ? { s: 9 } : T; b.lh = b.mute ? 4.7 : LH; b.L = wrap(b.runs, b.st, CW); b.h = hLines(b.L, b.lh) }
      else if (b.k === "li") { b.L = wrap(b.runs, T, CW - 7); b.h = hLines(b.L, LH) }
      else fit(b)
    })
    /* Place à garder sous un titre pour ne pas le laisser seul en bas de page */
    const need = (i, left) => {
      const b = B[i]; if (!b) return 0
      if (b.k === "h2") return b.h + need(i + 1, left - b.h)
      if (b.k === "h4") return b.h + 4 + need(i + 1, left - b.h - 4)
      if (b.k === "table") return b.low <= left ? Math.min(b.h, left) : b.h <= BODY - 14 && left < BODY * 0.42 ? b.h : b.start
      if (b.k === "p" && B[i + 1] && B[i + 1].k === "table" && b.L.length <= 3) return b.h + 3 + need(i + 1, left - b.h - 3)
      return b.L.length <= 3 ? b.h : 2 * LH
    }

    /* ----- sommaire, sur deux colonnes comme dans l'aperçu ----- */
    const norm = t => t.replace(/\s+/g, " ").trim().toLowerCase()
    const toc = doc.toc.filter(e => B.some(b => b.k === "h2" && norm(b.t) === norm(e.no + " " + e.t)))
    const title = b => {
      drawText(b.L, HB, 7.6, ML, NAVY)
      pdf.setDrawColor(GOLD); pdf.setLineWidth(0.6); pdf.line(ML, y + 0.8, ML + CW, y + 0.8); y += 6
    }
    const tocPage = page, TS = { s: 10.5 }, TL = 5.6, TW = (CW - 8) / 2
    if (toc.length) {
      title({ L: wrap([{ t: "Sommaire" }], HB, CW) })
      const place = (e, x, w) => { e.x = x; e.w = w; e.y = y }
      /* une partie sans numéro (la fiche) : seule sur la première ligne */
      const alone = toc.filter(e => !e.no), rest = toc.filter(e => e.no)
      alone.forEach(e => { place(e, ML, CW); e.L = wrap([{ t: e.t }], TS, CW - 2); drawText(e.L, TS, TL, ML + 1.6, INK); y += 1.6 })
      const half = Math.ceil(rest.length / 2), at = [y, y]
      rest.forEach((e, i) => {
        const c = i < half ? 0 : 1, x = ML + c * (TW + 8)
        place(e, x, TW); e.y = at[c]; e.L = wrap([{ t: e.t }], TS, TW - 8)
        put(TS, false, e.no, x + 6 - width(TS, false, e.no), e.y + TL * 0.72, INK)
        e.L.forEach((l, j) => drawLine(l, TS, x + 7.6, e.y + j * TL + TL * 0.72, INK))
        at[c] += e.L.length * TL + 0.9
      })
      y = Math.max(...at) + 5
    }

    B.forEach((b, i) => {
      const fresh = y <= TOP + 0.1
      if (b.k === "h2") {
        if (!fresh) { if ((/Plan financier/i.test(b.t) && y > TOP + BODY * 0.25) || room() < BODY * 0.3 || need(i, room() - 9) > room() - 9) newPage(); else y += 9 }
        seen.push({ t: b.t, page }); title(b)
      } else if (b.k === "h4") {
        const gap = fresh || (B[i - 1] && B[i - 1].k === "h2") ? 0 : 2.6
        if (need(i, room() - gap) > room() - gap) newPage(); else y += gap
        drawText(b.L, Q, 5.2, ML, NAVY); y += 1
      } else if (b.k === "p") {
        if (need(i, room()) > room()) newPage()
        drawText(b.L, b.st, b.lh, ML, b.mute ? MUTE : INK); y += 2.4
      } else if (b.k === "li") {
        if ((b.L.length <= 3 ? b.h : 2 * LH) > room()) newPage()
        put(T, false, String(b.mark), ML + 1.5, y + LH * 0.72, NAVY); drawText(b.L, T, LH, ML + 7, INK); y += b.last ? 2.6 : 0.7
      } else { y += 0.8; if (need(i, room()) > room()) newPage(); drawTable(b) }
    })

    /* ----- liens du sommaire, signets et pieds de page ----- */
    if (toc.length) {
      pdf.setPage(tocPage)
      toc.forEach(e => {
        const at = seen.find(s => norm(s.t) === norm(e.no + " " + e.t))
        pdf.link(e.x, e.y - 0.5, e.w, e.L.length * TL + 1, { pageNumber: at.page })
        try { pdf.outline.add(null, (e.no + " " + e.t).replace(/\u00a0/g, " ").trim(), { pageNumber: at.page }) } catch { /* sans signets */ }
      })
    }
    const total = pdf.getNumberOfPages(), kind = /AFFAIRES/i.test((cover.find(c => c.kind === "k") || { t: "" }).t) ? "Plan d'affaires" : "Business plan"
    for (let p = 2; p <= total; p++) {
      pdf.setPage(p); pdf.setDrawColor(LINE); pdf.setLineWidth(0.25); pdf.line(ML, 283, ML + CW, 283)
      const no = "Page " + p + " / " + total, wn = width(F8, false, no)
      put(F8, false, no, ML + CW - wn, 288, MUTE); put(F8, false, cut(tidy(/^business plan/i.test(meta.nom) ? meta.nom : meta.nom + " · " + kind), F8, CW - wn - 10), ML, 288, MUTE)
    }
    if (meta.props) pdf.setProperties(meta.props)
    return pdf.output("blob")
  }
})()
