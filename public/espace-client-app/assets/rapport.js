/* Espace client Cogesto – export du bilan d'auto-diagnostic en PDF, Word, PowerPoint et Excel.
   Les bibliothèques sont celles du module business plan, chargées à la demande. */
{
const LIBS = {
  excel: ['/espace-client-app/business-plan/vendor/exceljs.min.js', 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js'],
  docx: ['/espace-client-app/business-plan/vendor/docx.iife.min.js', 'https://cdn.jsdelivr.net/npm/docx@9.15.4/dist/index.iife.min.js'],
  pptx: ['/espace-client-app/business-plan/vendor/pptxgen.bundle.js', 'https://cdn.jsdelivr.net/npm/pptxgenjs@4.0.1/dist/pptxgen.bundle.js'],
  pdf: ['/espace-client-app/business-plan/vendor/html2pdf.bundle.min.js', 'https://cdn.jsdelivr.net/npm/html2pdf.js@0.12.1/dist/html2pdf.bundle.min.js']
};
const GLOBAL = {excel: 'ExcelJS', docx: 'docx', pptx: 'PptxGenJS', pdf: 'html2pdf'};
const libP = {};
function loadLib(k) {
  if (window[GLOBAL[k]]) return Promise.resolve(window[GLOBAL[k]]);
  return libP[k] || (libP[k] = (async () => {
    for (const src of LIBS[k]) {
      try {
        await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
        if (window[GLOBAL[k]]) return window[GLOBAL[k]];
      } catch (e) {}
    }
    delete libP[k];
    throw new Error('La bibliothèque d\'export ne s\'est pas chargée. Vérifiez la connexion puis réessayez.');
  })());
}
const NAVY = '162055', GOLD = 'C9A84C', SOFT = 'F5F6FA', GREY = '5A5F77', RED = 'C0392B', GREEN = '2E7D5B';
const col = m => m < 2.5 ? RED : m < 3.5 ? GOLD : GREEN;
const slug = t => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'entreprise';
const fname = (B, ext) => 'bilan-autodiagnostic-' + slug(B.entreprise) + '-n' + B.id + '.' + ext;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const metaLine = B => [B.profil, B.filiere, B.formule, [B.region, B.pays].filter(Boolean).join(', '), 'validé le ' + B.date].filter(Boolean).join(' · ');

async function save(name, blob) {
  if (window.SAVE_FILE) return window.SAVE_FILE(name, blob);
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function note(t, err) {
  const m = document.getElementById('copyMsg'); if (!m) return;
  m.textContent = t; m.classList.remove('hidden'); m.classList.toggle('err', !!err);
}

/* ---------- radar de maturité en image (couleurs fixes, fond blanc) ---------- */
function radarSVG(B, W, H) {
  const F = B.fonctions, n = F.length, cx = W / 2, cy = H / 2 + 6, r = Math.min(W, H) / 2 - 92;
  const pt = (i, f) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * r * f, cy + Math.sin(a) * r * f]; };
  let s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '"><rect width="100%" height="100%" fill="#ffffff"/>';
  [.2, .4, .6, .8, 1].forEach(f => { s += '<polygon points="' + F.map((_, i) => pt(i, f).join(',')).join(' ') + '" fill="none" stroke="#dfe2ec" stroke-width="1.5"/>'; });
  F.forEach((_, i) => { const p = pt(i, 1); s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#dfe2ec" stroke-width="1.5"/>'; });
  s += '<polygon points="' + F.map((x, i) => pt(i, x.m / 5).join(',')).join(' ') + '" fill="#C9A84C" fill-opacity="0.3" stroke="#C9A84C" stroke-width="4" stroke-linejoin="round"/>';
  F.forEach((x, i) => {
    const p = pt(i, x.m / 5); s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#162055"/>';
    const l = pt(i, 1.14), anc = Math.abs(l[0] - cx) < 10 ? 'middle' : l[0] > cx ? 'start' : 'end';
    s += '<text x="' + l[0] + '" y="' + (l[1] + 7) + '" text-anchor="' + anc + '" font-family="Arial, sans-serif" font-size="22" fill="#151a33">' + esc(x.s) + ' · ' + esc(x.mTxt) + '</text>';
  });
  return s + '</svg>';
}
function radarPNG(B) {
  return new Promise((ok, ko) => {
    const W = 1000, H = 760, img = new Image(), url = URL.createObjectURL(new Blob([radarSVG(B, W, H)], {type: 'image/svg+xml'}));
    img.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(img, 0, 0); URL.revokeObjectURL(url); ok({dataUrl: c.toDataURL('image/png'), w: W, h: H}); };
    img.onerror = e => { URL.revokeObjectURL(url); ko(e); };
    img.src = url;
  });
}
const b64ToBytes = d => { const b = atob(d.split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };

/* ---------- PDF ---------- */
async function exportPDF(B) {
  const h2p = await loadLib('pdf'), R = await radarPNG(B);
  const el = document.createElement('div');
  el.innerHTML = `<style>
   .rp{font:10.5pt/1.45 Arial,sans-serif;color:#151a33;width:180mm}
   .rp h1{font:600 22pt Georgia,serif;color:#162055;margin:0 0 4mm}
   .rp h2{font:600 14pt Georgia,serif;color:#162055;margin:7mm 0 3mm;padding-bottom:1.5mm;border-bottom:1.5px solid #C9A84C}
   .rp .rp-band{background:#162055;color:#fff;padding:7mm 8mm;margin-bottom:6mm}
   .rp .rp-band small{color:#C9A84C;font-weight:bold;letter-spacing:.3px}
   .rp .rp-band h1{color:#fff}.rp .rp-band p{color:#d8dbea;margin:0}
   .rp .rp-score{display:flex;gap:6mm;align-items:center}
   .rp .rp-big{font:600 34pt Georgia,serif;color:#162055;line-height:1;white-space:nowrap}
   .rp .rp-score>div{flex:none}.rp .rp-big span{font-size:13pt;color:#5a5f77}
   .rp .rp-lvl{display:inline-block;background:#f7f0dc;color:#6b5416;font-weight:bold;border-radius:10px;padding:1mm 3mm;margin:2mm 0}
   .rp table{width:100%;border-collapse:collapse;margin-top:2mm;font-size:9.5pt}
   .rp th{background:#162055;color:#fff;text-align:left;padding:2mm;font-weight:bold}
   .rp td{padding:2mm;border-bottom:1px solid #e2e4ee;vertical-align:top}
   .rp td.rp-n{text-align:right;white-space:nowrap}
   .rp .rp-bar{height:3mm;background:#e2e4ee;border-radius:2mm;overflow:hidden;width:45mm}.rp .rp-bar i{display:block;height:100%}
   .rp .rp-prio{border-left:1.2mm solid #C9A84C;background:#f5f6fa;padding:3mm 4mm;margin:3mm 0}
   .rp .rp-prio b{color:#162055}.rp .rp-of{color:#5a5f77;font-size:9pt;margin-top:1.5mm}
   .rp .rp-note{color:#5a5f77;font-size:8.5pt}
   .rp .rp-avoid{break-inside:avoid;page-break-inside:avoid}
   .rp h2{break-after:avoid;page-break-after:avoid}
   .rp .rp-pb{page-break-before:always}
  </style>
  <div class="rp">
   <div class="rp-band"><small>COGESTO CONSULTING · AUTO-DIAGNOSTIC</small><h1>${esc(B.titre)}</h1><p>${esc(metaLine(B))}</p>${B.repondant ? '<p>Répondant : ' + esc(B.repondant) + (B.contact ? ' · ' + esc(B.contact) : '') + '</p>' : ''}</div>
   <div class="rp-score rp-avoid"><div><div class="rp-big">${esc(B.gTxt)}<span> / 5</span></div><div class="rp-lvl">${esc(B.niveau)}</div></div><p style="margin:0">${esc(B.niveauTxt)}</p></div>
   <div class="rp-avoid" style="text-align:center;margin-top:4mm"><img src="${R.dataUrl}" style="width:150mm"></div>
   <div class="rp-avoid"><h2>Score par fonction</h2>
   <table><tr><th>Fonction</th><th></th><th>Retenue</th><th>Déclarée</th><th>Lecture</th></tr>
   ${B.fonctions.map(x => `<tr><td>${esc(x.n)}</td><td><div class="rp-bar"><i style="width:${x.m / 5 * 100}%;background:#${col(x.m)}"></i></div></td><td class="rp-n"><b>${esc(x.mTxt)}</b> / 5</td><td class="rp-n">${esc(x.mdTxt)}</td><td>${esc(x.lvl)}</td></tr>`).join('')}
   </table></div>
   <p class="rp-note">Note moyenne sur 5 après application de la règle des preuves : une pratique notée 3 ou plus sans preuve est retenue à 2.</p>
   <h2>Points d'appui</h2>
   ${B.appuis.map(x => `<p class="rp-avoid"><b>${esc(x.n)} (${esc(x.mTxt)} / 5).</b> ${esc(x.txt)}</p>`).join('')}
   <p class="rp-avoid"><b>Ce que cela dit du profil.</b> ${esc(B.profilTxt)}</p>
   <h2 class="rp-pb">Trois chantiers prioritaires</h2>
   ${B.prio.map((x, i) => `<div class="rp-prio rp-avoid"><b>${i + 1}. ${esc(x.n)} · ${esc(x.mTxt)} / 5</b>${x.cap ? ' <span class="rp-note">(déclaré ' + esc(x.mdTxt) + ', plafonné faute de preuves)</span>' : ''}<p style="margin:1.5mm 0 0">${esc(x.txt)}</p><p class="rp-of">${esc(x.of)}</p></div>`).join('')}
   <h2>Plan d'action sur 90 jours</h2>
   <table class="rp-avoid"><tr><th style="width:38mm">Échéance</th><th>Action</th></tr>${B.plan.map(x => `<tr><td><b>${esc(x.quand)}</b></td><td>${esc(x.action)}</td></tr>`).join('')}</table>
   ${B.sansPreuve.length ? `<h2>Pratiques déclarées sans preuve</h2><p>${B.sansPreuve.length} pratique${B.sansPreuve.length > 1 ? 's ont été déclarées' : ' a été déclarée'} au niveau 3 ou plus sans preuve, et retenue${B.sansPreuve.length > 1 ? 's' : ''} à 2. Réunir les documents qui les démontrent relève le score sans rien changer à l'activité.</p><table><tr><th>Pratique</th><th>Déclaré</th><th>Retenu</th></tr>${B.sansPreuve.map(x => `<tr><td>${esc(x.t)}</td><td class="rp-n">${x.a}</td><td class="rp-n">2</td></tr>`).join('')}</table>` : ''}
   <h2 class="rp-pb">Détail des réponses</h2>
   <table><tr><th>Fonction</th><th>Pratique évaluée</th><th>Note</th><th>Preuve</th><th>Retenue</th></tr>
   ${B.reponses.map(x => `<tr><td>${esc(x.fonction)}</td><td>${esc(x.question)}</td><td class="rp-n">${esc(x.note)} ${x.note !== 'NA' ? '<span class="rp-note">' + esc(x.label) + '</span>' : ''}</td><td>${esc(x.preuve)}</td><td class="rp-n">${esc(x.retenue)}</td></tr>`).join('')}
   </table>
   <p class="rp-note" style="margin-top:5mm">Échelle : ${esc(B.echelle.join(' · '))}. NA : non applicable. Ce bilan repose sur les déclarations du dirigeant ; il donne une direction et ne remplace pas un diagnostic conduit sur pièces.</p>
  </div>`;
  const blob = await h2p().set({
    margin: [12, 15, 14, 15], filename: fname(B, 'pdf'), image: {type: 'jpeg', quality: 0.95},
    html2canvas: {scale: 2, useCORS: true, backgroundColor: '#ffffff'}, jsPDF: {unit: 'mm', format: 'a4', orientation: 'portrait'},
    pagebreak: {mode: ['css', 'legacy'], avoid: ['.rp-avoid', 'tr']}
  }).from(el).toPdf().get('pdf').then(pdf => {
    const n = pdf.internal.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      pdf.setPage(i); pdf.setFontSize(8); pdf.setTextColor(90, 95, 119);
      pdf.text('Cogesto Consulting · Auto-diagnostic n° ' + B.id + ' · ' + B.entreprise, 15, 290);
      pdf.text(i + ' / ' + n, 195, 290, {align: 'right'});
    }
    return pdf.output('blob');
  });
  await save(fname(B, 'pdf'), blob);
}

/* ---------- Word ---------- */
async function exportDOCX(B) {
  const d = await loadLib('docx'), R = await radarPNG(B);
  const {Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, ImageRun, HeadingLevel, BorderStyle, Footer, PageNumber, PageBreak} = d;
  const P = (t, o = {}) => new Paragraph({spacing: {after: 120}, ...o, children: Array.isArray(t) ? t : [new TextRun({text: String(t), ...(o.run || {})})]});
  const H = t => new Paragraph({heading: HeadingLevel.HEADING_2, keepNext: true, spacing: {before: 300, after: 140}, border: {bottom: {style: BorderStyle.SINGLE, size: 8, color: GOLD, space: 4}}, children: [new TextRun({text: t, font: 'Georgia', size: 30, bold: true, color: NAVY})]});
  const cell = (t, o = {}) => new TableCell({
    shading: o.head ? {type: ShadingType.CLEAR, fill: NAVY, color: 'auto'} : o.fill ? {type: ShadingType.CLEAR, fill: o.fill, color: 'auto'} : undefined,
    margins: {top: 60, bottom: 60, left: 90, right: 90}, width: o.w ? {size: o.w, type: WidthType.PERCENTAGE} : undefined,
    children: [new Paragraph({alignment: o.right ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [new TextRun({text: String(t ?? ''), bold: !!(o.head || o.bold), color: o.head ? 'FFFFFF' : o.color || '151A33', size: o.size || 19})]})]
  });
  const table = (head, rows, widths) => new Table({width: {size: 100, type: WidthType.PERCENTAGE},
    rows: [new TableRow({tableHeader: true, children: head.map((h, i) => cell(h, {head: true, w: widths[i]}))}),
      ...rows.map(r => new TableRow({cantSplit: true, children: r.map((c, i) => typeof c === 'object' && c !== null ? cell(c.t, {...c, w: widths[i]}) : cell(c, {w: widths[i]}))}))]});
  const kids = [
    new Paragraph({shading: {type: ShadingType.CLEAR, fill: NAVY, color: 'auto'}, spacing: {after: 0}, children: [new TextRun({text: ' COGESTO CONSULTING · AUTO-DIAGNOSTIC', bold: true, color: GOLD, size: 18})]}),
    new Paragraph({shading: {type: ShadingType.CLEAR, fill: NAVY, color: 'auto'}, spacing: {after: 0}, children: [new TextRun({text: ' ' + B.titre, font: 'Georgia', bold: true, color: 'FFFFFF', size: 40})]}),
    new Paragraph({shading: {type: ShadingType.CLEAR, fill: NAVY, color: 'auto'}, spacing: {after: 240}, children: [new TextRun({text: ' ' + metaLine(B), color: 'D8DBEA', size: 18})]}),
    B.repondant ? P('Répondant : ' + B.repondant + (B.contact ? ' · ' + B.contact : ''), {run: {color: GREY, size: 19}}) : P(''),
    P([new TextRun({text: B.gTxt, font: 'Georgia', bold: true, size: 64, color: NAVY}), new TextRun({text: ' / 5   ', size: 26, color: GREY}), new TextRun({text: B.niveau, bold: true, size: 26, color: '6B5416'})]),
    P(B.niveauTxt),
    new Paragraph({alignment: AlignmentType.CENTER, children: [new ImageRun({type: 'png', data: b64ToBytes(R.dataUrl), transformation: {width: 520, height: Math.round(520 * R.h / R.w)}})]}),
    H('Score par fonction'),
    table(['Fonction', 'Retenue / 5', 'Déclarée / 5', 'Lecture'], B.fonctions.map(x => [x.n, {t: x.mTxt, right: true, bold: true, color: col(x.m)}, {t: x.mdTxt, right: true}, x.lvl]), [46, 16, 16, 22]),
    P('Note moyenne sur 5 après application de la règle des preuves : une pratique notée 3 ou plus sans preuve est retenue à 2.', {run: {color: GREY, size: 17, italics: true}, spacing: {before: 80}}),
    H('Points d\'appui'),
    ...B.appuis.map(x => P([new TextRun({text: x.n + ' (' + x.mTxt + ' / 5). ', bold: true, color: NAVY}), new TextRun(x.txt)])),
    P([new TextRun({text: 'Ce que cela dit du profil. ', bold: true, color: NAVY}), new TextRun(B.profilTxt)]),
    new Paragraph({children: [new PageBreak()]}),
    H('Trois chantiers prioritaires'),
    ...B.prio.flatMap((x, i) => [
      P([new TextRun({text: (i + 1) + '. ' + x.n + ' · ' + x.mTxt + ' / 5', bold: true, color: NAVY, size: 24}), ...(x.cap ? [new TextRun({text: '  (déclaré ' + x.mdTxt + ', plafonné faute de preuves)', color: RED, size: 18})] : [])], {border: {left: {style: BorderStyle.SINGLE, size: 24, color: GOLD, space: 8}}, spacing: {before: 160, after: 60}}),
      P(x.txt, {border: {left: {style: BorderStyle.SINGLE, size: 24, color: GOLD, space: 8}}, spacing: {after: 40}}),
      P(x.of, {border: {left: {style: BorderStyle.SINGLE, size: 24, color: GOLD, space: 8}}, run: {color: GREY, size: 18}})]),
    H('Plan d\'action sur 90 jours'),
    table(['Échéance', 'Action'], B.plan.map(x => [{t: x.quand, bold: true}, x.action]), [24, 76]),
    ...(B.sansPreuve.length ? [H('Pratiques déclarées sans preuve'),
      P(B.sansPreuve.length + (B.sansPreuve.length > 1 ? ' pratiques ont été déclarées' : ' pratique a été déclarée') + ' au niveau 3 ou plus sans preuve, et retenue' + (B.sansPreuve.length > 1 ? 's' : '') + ' à 2. Réunir les documents qui les démontrent relève le score sans rien changer à l\'activité.'),
      table(['Pratique', 'Déclaré', 'Retenu'], B.sansPreuve.map(x => [x.t, {t: x.a, right: true}, {t: 2, right: true}]), [76, 12, 12])] : []),
    new Paragraph({children: [new PageBreak()]}),
    H('Détail des réponses'),
    table(['Fonction', 'Pratique évaluée', 'Note', 'Preuve', 'Retenue'], B.reponses.map(x => [x.fonction, x.question, {t: x.note === 'NA' ? 'NA' : x.note + ' ' + x.label}, x.preuve, {t: x.retenue, right: true, bold: true}]), [14, 52, 16, 9, 9]),
    P('Échelle : ' + B.echelle.join(' · ') + '. NA : non applicable. Ce bilan repose sur les déclarations du dirigeant ; il donne une direction et ne remplace pas un diagnostic conduit sur pièces.', {run: {color: GREY, size: 16}, spacing: {before: 200}})
  ];
  const doc = new Document({
    creator: 'Cogesto Consulting', title: B.titre, description: 'Bilan d\'auto-diagnostic',
    styles: {default: {document: {run: {font: 'Arial', size: 20, color: '151A33'}}}},
    sections: [{properties: {page: {margin: {top: 1000, bottom: 1000, left: 1100, right: 1100}}},
      footers: {default: new Footer({children: [new Paragraph({alignment: AlignmentType.RIGHT, children: [new TextRun({text: 'Cogesto Consulting · Auto-diagnostic n° ' + B.id + ' · page ', size: 16, color: GREY}), new TextRun({children: [PageNumber.CURRENT], size: 16, color: GREY})]})]})},
      children: kids}]
  });
  await save(fname(B, 'docx'), await Packer.toBlob(doc));
}

/* ---------- PowerPoint ---------- */
async function exportPPTX(B) {
  const G = await loadLib('pptx'), R = await radarPNG(B), pp = new G();
  pp.layout = 'LAYOUT_WIDE'; pp.author = 'Cogesto Consulting'; pp.title = B.titre;
  pp.defineSlideMaster({title: 'C', background: {color: 'FFFFFF'}, objects: [
    {rect: {x: 0, y: 0, w: 13.33, h: 0.12, fill: {color: GOLD}}},
    {text: {text: 'Cogesto Consulting · Auto-diagnostic · ' + B.entreprise, options: {x: 0.5, y: 7.05, w: 9, h: 0.3, fontSize: 9, color: GREY, fontFace: 'Arial'}}}],
    slideNumber: {x: 12.3, y: 7.05, fontSize: 9, color: GREY}});
  const title = (s, t) => { s.addText(t, {x: 0.5, y: 0.35, w: 12.3, h: 0.7, fontFace: 'Georgia', fontSize: 26, bold: true, color: NAVY}); s.addShape(pp.ShapeType.line, {x: 0.5, y: 1.05, w: 1.2, h: 0, line: {color: GOLD, width: 2.5}}); };
  // 1. couverture
  let s = pp.addSlide(); s.background = {color: NAVY};
  s.addText('COGESTO CONSULTING · AUTO-DIAGNOSTIC', {x: 0.7, y: 1.4, w: 11, h: 0.4, fontSize: 13, bold: true, color: GOLD, fontFace: 'Arial'});
  s.addText(B.titre, {x: 0.7, y: 1.9, w: 11.8, h: 1.4, fontSize: 38, bold: true, color: 'FFFFFF', fontFace: 'Georgia'});
  s.addText(metaLine(B), {x: 0.7, y: 3.4, w: 11.8, h: 0.8, fontSize: 15, color: 'D8DBEA', fontFace: 'Arial'});
  s.addText([{text: B.gTxt, options: {fontSize: 54, bold: true, color: GOLD, fontFace: 'Georgia'}}, {text: ' / 5   ' + B.niveau, options: {fontSize: 22, color: 'FFFFFF'}}], {x: 0.7, y: 4.6, w: 11, h: 1.1});
  s.addText('La performance ne s\'improvise pas !', {x: 0.7, y: 6.4, w: 8, h: 0.4, fontSize: 13, italic: true, color: GOLD, fontFace: 'Georgia'});
  // 2. synthèse + radar
  s = pp.addSlide({masterName: 'C'}); title(s, 'Synthèse : ' + B.gTxt + ' / 5, niveau ' + B.niveau.toLowerCase());
  s.addText(B.niveauTxt, {x: 0.5, y: 1.35, w: 5.3, h: 1.6, fontSize: 15, color: '151A33', valign: 'top', fontFace: 'Arial'});
  s.addText(B.profilTxt, {x: 0.5, y: 3.1, w: 5.3, h: 2.2, fontSize: 13, color: GREY, valign: 'top', fontFace: 'Arial'});
  s.addImage({data: R.dataUrl, x: 6.2, y: 1.3, w: 6.6, h: 6.6 * R.h / R.w});
  // 3. scores par fonction
  s = pp.addSlide({masterName: 'C'}); title(s, 'Score par fonction, après règle des preuves');
  s.addChart(pp.ChartType.bar, [{name: 'Note retenue', labels: B.fonctions.map(x => x.s), values: B.fonctions.map(x => +x.m.toFixed(2))},
    {name: 'Note déclarée', labels: B.fonctions.map(x => x.s), values: B.fonctions.map(x => +x.md.toFixed(2))}],
    {x: 0.5, y: 1.3, w: 12.3, h: 5.5, barDir: 'bar', barGrouping: 'clustered', chartColors: [NAVY, 'D9C68E'], valAxisMinVal: 0, valAxisMaxVal: 5, valAxisMajorUnit: 1,
     catAxisLabelFontSize: 12, valAxisLabelFontSize: 11, showLegend: true, legendPos: 'b', legendFontSize: 11, showValue: true, dataLabelFontSize: 10, dataLabelFormatCode: '0.0', catAxisOrientation: 'maxMin'});
  // 4. chantiers prioritaires
  s = pp.addSlide({masterName: 'C'}); title(s, 'Trois chantiers prioritaires');
  B.prio.forEach((x, i) => {
    const y = 1.35 + i * 1.85;
    s.addShape(pp.ShapeType.rect, {x: 0.5, y, w: 0.08, h: 1.6, fill: {color: GOLD}, line: {color: GOLD}});
    s.addText([{text: (i + 1) + '. ' + x.n + ' · ' + x.mTxt + ' / 5', options: {bold: true, color: NAVY, fontSize: 16, breakLine: true}},
      {text: x.txt, options: {fontSize: 12, color: '151A33', breakLine: true}}, {text: x.of, options: {fontSize: 10.5, color: GREY}}],
      {x: 0.75, y, w: 12, h: 1.6, valign: 'top', fontFace: 'Arial', paraSpaceAfter: 4});
  });
  // 5. plan 90 jours
  s = pp.addSlide({masterName: 'C'}); title(s, 'Plan d\'action sur 90 jours');
  B.plan.forEach((x, i) => {
    const xx = 0.5 + i * 4.15;
    s.addShape(pp.ShapeType.roundRect, {x: xx, y: 1.5, w: 3.95, h: 4.6, fill: {color: i === 0 ? NAVY : SOFT}, line: {color: i === 0 ? NAVY : 'E2E4EE'}, rectRadius: 0.1});
    s.addText(x.quand, {x: xx + 0.25, y: 1.7, w: 3.5, h: 0.6, fontSize: 16, bold: true, color: i === 0 ? GOLD : NAVY, fontFace: 'Georgia'});
    s.addText(x.action, {x: xx + 0.25, y: 2.4, w: 3.5, h: 3.4, fontSize: 14, color: i === 0 ? 'FFFFFF' : '151A33', valign: 'top', fontFace: 'Arial'});
  });
  // 6. pratiques sans preuve
  if (B.sansPreuve.length) {
    s = pp.addSlide({masterName: 'C'}); title(s, B.sansPreuve.length + ' pratique' + (B.sansPreuve.length > 1 ? 's' : '') + ' à documenter pour gagner des points');
    s.addTable([[{text: 'Pratique déclarée sans preuve', options: {bold: true, color: 'FFFFFF', fill: {color: NAVY}}}, {text: 'Déclaré', options: {bold: true, color: 'FFFFFF', fill: {color: NAVY}, align: 'center'}}, {text: 'Retenu', options: {bold: true, color: 'FFFFFF', fill: {color: NAVY}, align: 'center'}}],
      ...B.sansPreuve.slice(0, 12).map(x => [x.t, {text: String(x.a), options: {align: 'center'}}, {text: '2', options: {align: 'center', color: RED, bold: true}}])],
      {x: 0.5, y: 1.35, w: 12.3, colW: [10.1, 1.1, 1.1], fontSize: 11, fontFace: 'Arial', border: {type: 'solid', color: 'E2E4EE', pt: 0.75}, valign: 'middle', autoPage: true, autoPageRepeatHeader: true});
  }
  // 7. contact
  s = pp.addSlide(); s.background = {color: NAVY};
  s.addText('Passer du diagnostic à l\'action', {x: 0.7, y: 2.2, w: 12, h: 0.9, fontSize: 32, bold: true, color: 'FFFFFF', fontFace: 'Georgia'});
  s.addText('Un consultant Cogesto peut relire ce bilan avec vous, vérifier les points sensibles sur pièces et bâtir une feuille de route chiffrée.', {x: 0.7, y: 3.2, w: 11.5, h: 1, fontSize: 16, color: 'D8DBEA', fontFace: 'Arial'});
  s.addText('infos@cogestoconsulting.com · www.cogestoconsulting.com · Dakar · Casablanca · Montréal', {x: 0.7, y: 4.5, w: 12, h: 0.5, fontSize: 14, color: GOLD, fontFace: 'Arial'});
  await save(fname(B, 'pptx'), await pp.write({outputType: 'blob'}));
}

/* ---------- Excel ---------- */
async function exportXLSX(B) {
  const X = await loadLib('excel'), R = await radarPNG(B), wb = new X.Workbook();
  wb.creator = 'Cogesto Consulting'; wb.created = new Date();
  const F = {name: 'Arial', size: 10}, HEAD = {type: 'pattern', pattern: 'solid', fgColor: {argb: 'FF' + NAVY}};
  const head = row => row.eachCell(c => { c.font = {...F, bold: true, color: {argb: 'FFFFFFFF'}}; c.fill = HEAD; c.alignment = {vertical: 'middle', wrapText: true}; c.border = {bottom: {style: 'medium', color: {argb: 'FF' + GOLD}}}; });
  const band = (ws, t, sub, cols) => {
    ws.mergeCells(1, 1, 1, cols); ws.mergeCells(2, 1, 2, cols);
    const a = ws.getCell(1, 1), b = ws.getCell(2, 1);
    a.value = t; a.font = {name: 'Georgia', size: 16, bold: true, color: {argb: 'FFFFFFFF'}}; b.value = sub; b.font = {...F, color: {argb: 'FF' + GOLD}};
    for (let r = 1; r <= 2; r++) for (let c = 1; c <= cols; c++) ws.getCell(r, c).fill = HEAD;
    ws.getRow(1).height = 32; ws.getRow(2).height = 20; a.alignment = b.alignment = {vertical: 'middle', indent: 1};
  };
  // Synthèse
  const ws = wb.addWorksheet('Synthèse', {views: [{showGridLines: false}], properties: {tabColor: {argb: 'FF' + NAVY}}});
  ws.columns = [{width: 42}, {width: 14}, {width: 14}, {width: 22}, {width: 4}, {width: 60}];
  band(ws, B.titre, metaLine(B), 6);
  ws.getCell('A4').value = 'Score global retenu (sur 5)'; ws.getCell('A4').font = {...F, bold: true};
  ws.getCell('B4').value = +B.g.toFixed(2); ws.getCell('B4').numFmt = '0.0'; ws.getCell('B4').font = {name: 'Georgia', size: 20, bold: true, color: {argb: 'FF' + NAVY}};
  ws.getCell('C4').value = B.niveau; ws.getCell('C4').font = {...F, bold: true, color: {argb: 'FF6B5416'}};
  ws.mergeCells('A5:D5'); ws.getCell('A5').value = B.niveauTxt; ws.getCell('A5').alignment = {wrapText: true, vertical: 'top'}; ws.getRow(5).height = 42; ws.getCell('A5').font = F;
  if (B.repondant) { ws.getCell('A6').value = 'Répondant : ' + B.repondant + (B.contact ? ' · ' + B.contact : ''); ws.getCell('A6').font = {...F, color: {argb: 'FF' + GREY}}; }
  head(ws.getRow(8)); ['Fonction', 'Note retenue', 'Note déclarée', 'Lecture'].forEach((t, i) => ws.getCell(8, i + 1).value = t); head(ws.getRow(8));
  B.fonctions.forEach((x, i) => {
    const r = ws.getRow(9 + i); r.values = [x.n, +x.m.toFixed(2), +x.md.toFixed(2), x.lvl];
    r.eachCell(c => { c.font = F; c.border = {bottom: {style: 'thin', color: {argb: 'FFE2E4EE'}}}; });
    r.getCell(2).numFmt = r.getCell(3).numFmt = '0.0';
    r.getCell(2).font = {...F, bold: true, color: {argb: 'FF' + col(x.m)}};
    r.getCell(4).alignment = {indent: 1};
  });
  const last = 8 + B.fonctions.length, tot = ws.getRow(last + 1);
  tot.getCell(1).value = 'Moyenne des fonctions'; tot.getCell(2).value = {formula: 'ROUND(AVERAGE(B9:B' + last + '),2)', result: +B.g.toFixed(2)}; tot.getCell(3).value = {formula: 'ROUND(AVERAGE(C9:C' + last + '),2)'};
  tot.getCell(2).numFmt = tot.getCell(3).numFmt = '0.0'; tot.eachCell(c => { c.font = {...F, bold: true}; c.border = {top: {style: 'thin', color: {argb: 'FF' + NAVY}}}; });
  ws.addConditionalFormatting({ref: 'B9:B' + last, rules: [{type: 'dataBar', cfvo: [{type: 'num', value: 0}, {type: 'num', value: 5}], color: {argb: 'FF' + GOLD}}]});
  ws.getCell(last + 2, 1).value = 'Note sur 5 après application de la règle des preuves : une pratique notée 3 ou plus sans preuve est retenue à 2.';
  ws.getCell(last + 2, 1).font = {...F, italic: true, size: 9, color: {argb: 'FF' + GREY}};
  let r0 = last + 4;
  const section = t => { const c = ws.getCell(r0, 1); c.value = t; c.font = {name: 'Georgia', size: 13, bold: true, color: {argb: 'FF' + NAVY}}; c.border = {bottom: {style: 'medium', color: {argb: 'FF' + GOLD}}}; r0++; };
  section('Trois chantiers prioritaires');
  B.prio.forEach((x, i) => {
    ws.mergeCells(r0, 1, r0, 4); ws.getCell(r0, 1).value = (i + 1) + '. ' + x.n + ' · ' + x.mTxt + ' / 5' + (x.cap ? ' (déclaré ' + x.mdTxt + ', plafonné faute de preuves)' : ''); ws.getCell(r0, 1).font = {...F, bold: true, color: {argb: 'FF' + NAVY}}; r0++;
    ws.mergeCells(r0, 1, r0, 4); ws.getCell(r0, 1).value = x.txt + '\n' + x.of; ws.getCell(r0, 1).alignment = {wrapText: true, vertical: 'top'}; ws.getCell(r0, 1).font = F; ws.getRow(r0).height = 58; r0++;
  });
  r0++; section('Plan d\'action sur 90 jours');
  B.plan.forEach(x => { ws.getCell(r0, 1).value = x.quand; ws.getCell(r0, 1).font = {...F, bold: true}; ws.mergeCells(r0, 2, r0, 4); ws.getCell(r0, 2).value = x.action; ws.getCell(r0, 2).alignment = {wrapText: true, vertical: 'top'}; ws.getCell(r0, 2).font = F; ws.getRow(r0).height = 30; r0++; });
  const img = wb.addImage({base64: R.dataUrl, extension: 'png'});
  ws.addImage(img, {tl: {col: 5, row: 3}, ext: {width: 430, height: Math.round(430 * R.h / R.w)}});
  // Réponses
  const wr = wb.addWorksheet('Réponses', {views: [{state: 'frozen', ySplit: 4, showGridLines: false}], properties: {tabColor: {argb: 'FF' + GOLD}}});
  wr.columns = [{width: 16}, {width: 78}, {width: 10}, {width: 16}, {width: 10}, {width: 12}];
  band(wr, 'Détail des réponses', B.titre + ' · ' + B.reponses.length + ' pratiques évaluées', 6);
  wr.getRow(4).values = ['Fonction', 'Pratique évaluée', 'Note', 'Niveau', 'Preuve', 'Note retenue']; head(wr.getRow(4));
  B.reponses.forEach((x, i) => {
    const r = wr.getRow(5 + i); r.values = [x.fonction, x.question, x.note === 'NA' ? 'NA' : +x.note, x.label, x.preuve, x.retenue === 'NA' ? 'NA' : +x.retenue];
    r.eachCell({includeEmpty: true}, c => { c.font = F; c.alignment = {wrapText: true, vertical: 'top'}; c.border = {bottom: {style: 'thin', color: {argb: 'FFE2E4EE'}}}; });
    r.getCell(3).alignment = r.getCell(6).alignment = {horizontal: 'center', vertical: 'top'};
    if (x.preuve === 'Non') r.getCell(6).font = {...F, bold: true, color: {argb: 'FF' + RED}};
  });
  wr.autoFilter = {from: 'A4', to: 'F' + (4 + B.reponses.length)};
  const n = wr.getRow(6 + B.reponses.length).getCell(1); n.value = 'Échelle : ' + B.echelle.join(' · ') + '. NA : non applicable.'; n.font = {...F, italic: true, size: 9, color: {argb: 'FF' + GREY}};
  await save(fname(B, 'xlsx'), new Blob([await wb.xlsx.writeBuffer()], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
}

const RUN = {pdf: exportPDF, docx: exportDOCX, pptx: exportPPTX, xlsx: exportXLSX};
const NAMES = {pdf: 'PDF', docx: 'Word', pptx: 'PowerPoint', xlsx: 'Excel'};
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-exp]'); if (!b || !window.COGESTO_BILAN) return;
  const k = b.dataset.exp, lab = b.textContent;
  b.disabled = true; b.textContent = 'Préparation…';
  try { await RUN[k](window.COGESTO_BILAN); note('Le bilan au format ' + NAMES[k] + ' est prêt.'); }
  catch (err) { console.error(err); note('L\'export ' + NAMES[k] + ' n\'a pas abouti : ' + (err && err.message || err), true); }
  finally { b.disabled = false; b.textContent = lab; }
});
}
