/* Export Excel du business plan sur le modèle Cogesto « Outil BP FSRP Agro-Élevage v7 ».
   Le classeur modèle est ouvert tel quel : on ne touche qu'aux cellules de saisie de l'onglet Parametres.
   Onglets, formules, noms définis, mises en forme, graphiques et listes déroulantes restent intacts ;
   Excel recalcule tout le classeur à l'ouverture. */
(function () {
  const TPL = '/espace-client-app/business-plan/fsrp-modele.js';
  const ZIP = ['/espace-client-app/business-plan/vendor/jszip.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js'];
  let zipP = null;
  function loadZip() {
    if (window.JSZip) return Promise.resolve(window.JSZip);
    return zipP || (zipP = (async () => {
      for (const u of ZIP) {
        try { await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = ko; document.head.appendChild(s); }); if (window.JSZip) return window.JSZip; } catch (e) {}
      }
      zipP = null; throw new Error('La bibliothèque de compression ne s\'est pas chargée.');
    })());
  }

  const xmlEsc = v => String(v).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const n = v => { const x = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return isFinite(x) ? x : 0; };
  const low = t => String(t || '').toLowerCase();

  /* Écrit une valeur dans une cellule existante en gardant son style.
     v === '' vide la cellule ; nombre -> valeur numérique ; texte -> chaîne en ligne. */
  function put(xml, ref, v) {
    const re = new RegExp('<c r="' + ref + '"([^>]*?)(?:/>|>[\\s\\S]*?</c>)');
    const m = xml.match(re);
    if (!m) return xml;
    const st = (m[1].match(/\ss="\d+"/) || [''])[0];
    let cell;
    if (v === '' || v == null) cell = '<c r="' + ref + '"' + st + '/>';
    else if (typeof v === 'number') cell = '<c r="' + ref + '"' + st + '><v>' + (Math.round(v * 1e6) / 1e6) + '</v></c>';
    else cell = '<c r="' + ref + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + xmlEsc(v) + '</t></is></c>';
    return xml.replace(re, cell);
  }

  const FILIERES = [
    ['Mil', /\bmil\b|\bsouna\b/], ['Sorgho', /sorgho/], ['Maïs', /\bma[iï]s\b/], ['Riz', /\briz\b|rizicult/], ['Fonio', /fonio/],
    ['Haricot', /haricot|ni[ée]b[ée]/], ['Banane', /banan/], ['Pomme de terre', /pommes? de terre/], ['Oignon', /oignon/],
    ['Piment', /piment/], ['Carotte', /carotte/], ['Chou', /\bchoux?\b/], ['Mangue', /mangue|manguier/],
    ['Bovin (embouche)', /bovin|taurillon|embouche bovine/], ['Caprin (embouche)', /caprin|ch[eè]vre/], ['Porc (engraissement)', /\bporc|porcin/],
    ['Aviculture (poulet de chair)', /avicult|poulet|volaille|poussin|pondeuse|\boeufs?\b|œufs?/], ['Ovin (embouche)', /\bovin|mouton|b[ée]lier|tabaski/],
    ['Lait (élevage laitier)', /\blait|laiti[eè]r/]
  ];
  const FORMES = {'GIE': 'GIE', 'Société coopérative': 'Coopérative / SCOOPS', 'Entreprise individuelle': 'Entreprise individuelle', 'SARL': 'SARL', 'SUARL': 'SARL', 'SAS': 'SAS', 'SASU': 'SAS', 'SA': 'SA'};
  const POSTES = [
    [42, /g[ée]rant|directeur|\bdg\b|promoteur|patron/], [43, /responsable (technique|de production|production)|chef de production/],
    [44, /comptab|gestionnaire/], [45, /gardien|s[ée]curit[ée]|vigile/], [46, /administratif et financier|\braf\b|\bdaf\b/],
    [47, /commercial|vente|vendeu|marketing/], [48, /agronome|conseiller technique/], [49, /v[ée]t[ée]rinaire|zootechn/],
    [50, /qualit[ée]|hygi[eè]ne/], [51, /chef d.[ée]quipe|contrema[iî]tre/], [52, /magasin|logisti/], [53, /chauffeur|livreur/],
    [54, /transformation|conditionnement|op[ée]rat/], [55, /maintenance|irrigation|technicien/], [56, /secr[ée]taire|assistant/],
    [57, /collecte|animat/]
  ];

  function fill(xml, P, c) {
    const s = P.s || {}, f = P.fin || {};
    const set = (ref, v) => { xml = put(xml, ref, v); };
    const txt = [s.nom, P.name, s.activite, s.produits, s.secteur, s.process, s.appro].map(low).join(' \n ');

    /* 1. Identification */
    set('C5', s.nom || P.name || '');
    set('C6', s.promoteur || P.owner_nom || '');
    set('C7', FORMES[s.forme] || (s.forme && s.forme !== 'Pas encore créée' ? s.forme : ''));
    const pays = ['Sénégal', 'Maroc', 'Canada', 'Mali', 'Côte d\'Ivoire', 'Burkina Faso', 'Niger', 'Guinée', 'Mauritanie', 'Togo', 'Bénin', 'Cameroun', 'Gambie', 'Tchad'].find(p => low([s.lieu, s.zone].join(' ')).includes(low(p)));
    const lieu = String(s.lieu || s.zone || '');
    set('C8', pays ? lieu.replace(new RegExp('[,\\s–-]*' + pays + '\\s*$', 'i'), '').trim() || lieu : lieu);
    set('C9', pays || 'Sénégal');
    const ca1 = n(f.ca1);
    set('C10', ca1 > 500e6 ? 'Grande entreprise' : ca1 >= 50e6 ? 'PME' : 'TPE');
    set('C11', /transform|d[ée]cortiq|mouture|farine|jus|s[ée]chage/.test(txt) && /produc|cultiv|[ée]levage|r[ée]colt/.test(txt) ? 'Production intégrée (production + transformation)'
      : /transform|d[ée]cortiq|mouture|farine|jus|s[ée]chage/.test(txt) ? 'Transformation'
      : /n[ée]goce|commerciali|distribution|grossiste/.test(txt) && !/produc|cultiv|[ée]levage/.test(txt) ? 'Commercialisation'
      : /m[ée]canisation|prestation|location de mat[ée]riel|intrants/.test(txt) && !/cultiv|[ée]levage/.test(txt) ? 'Services agricoles (mécanisation, intrants)' : 'Production');
    const d = new Date();
    set('C12', d.getFullYear() + (d.getMonth() >= 8 ? 1 : 0));
    ['C13', 'C14', 'C15'].forEach(r => set(r, ''));
    set('C16', s.contact || P.owner_email || '');

    /* 2. Activités : filières repérées dans la description du projet */
    const fil = FILIERES.filter(x => x[1].test(txt)).map(x => x[0]).slice(0, 10);
    for (let i = 0; i < 10; i++) { const r = 20 + i; set('C' + r, fil[i] || '(Aucune)'); set('D' + r, ''); set('H' + r, ''); set('I' + r, ''); }

    /* 3. Évolutions et durée */
    set('C35', n(f.infl) / 100); set('C36', n(f.infl) / 100); set('C37', n(f.aug) / 100);

    /* 4. Personnel permanent, dans les colonnes de la taille retenue */
    const ti = ca1 > 500e6 ? 2 : ca1 >= 50e6 ? 1 : 0, cE = ['C', 'E', 'G'][ti], cS = ['D', 'F', 'H'][ti];
    const pers = (f.pers || []).filter(p => n(p.n) > 0 || n(p.s) > 0);
    if (pers.length) {
      const rows = {};
      const autres = [];
      pers.forEach(p => {
        const hit = POSTES.find(x => x[1].test(low(p.l)) && !rows[x[0]]);
        if (hit) rows[hit[0]] = {l: null, n: n(p.n), s: n(p.s)}; else autres.push({l: p.l || 'Autre poste', n: n(p.n), s: n(p.s)});
      });
      if (autres.length > 3) {
        const rest = autres.splice(2), eff = rest.reduce((a, x) => a + x.n, 0), mass = rest.reduce((a, x) => a + x.n * x.s, 0);
        autres.push({l: rest.map(x => x.l).join(', '), n: eff, s: eff ? Math.round(mass / eff) : 0});
      }
      autres.forEach((x, i) => { rows[58 + i] = x; set('B' + (58 + i), x.l); });
      for (let r = 42; r <= 60; r++) { const x = rows[r]; set(cE + r, x ? x.n : 0); set(cS + r, x ? x.s : 0); }
    }
    set('C62', n(f.cs) / 100);

    /* 5. Frais généraux annuels (valeur spécifique) : assurance, entretien et commercialisation restent calculés en % par le modèle */
    const ext = (f.ext || []).map(r => ({c: String(r.c || ''), l: low(r.l), m: n(r.m)}));
    const isLoyer = r => r.c === '622' || /loyer|location|bail/.test(r.l);
    const isForm = r => ['632', '633'].includes(r.c) || /formation|conseil|honoraire|certification|comptab/.test(r.l);
    const isPct = r => ['624', '625'].includes(r.c) || /assurance|entretien|r[ée]paration|maintenance/.test(r.l);
    if (ext.length) {
      set('G67', ext.filter(r => !isLoyer(r) && !isForm(r) && !isPct(r)).reduce((a, r) => a + r.m, 0));
      set('G68', ext.filter(isLoyer).reduce((a, r) => a + r.m, 0));
      set('G69', ext.filter(r => isForm(r) && !isLoyer(r)).reduce((a, r) => a + r.m, 0));
    }

    /* 6. Plan de financement */
    const inv = c ? c.invTot : (f.inv || []).reduce((a, r) => a + n(r.m), 0), subv = n(f.subv), emp = n(f.emp), app = n(f.apport);
    if (subv > 0 && inv > 0) set('G76', Math.min(1, subv / inv));
    /* Durée d'analyse du modèle (3 à 5 ans) alignée sur la durée du crédit, pour que l'échéancier tienne dans l'horizon */
    const dur = Math.min(5, Math.max(1, Math.round(n(f.duree)) || 5));
    if (emp > 0) { set('G79', n(f.taux) / 100); set('G80', dur); }
    set('C39', emp > 0 ? Math.max(3, dur) : 5);
    const tot = app + subv + emp;
    set('C82', tot > 0 ? app / tot : '');

    /* 7. Fiscalité et actualisation */
    set('C85', n(f.is) / 100); set('C86', n(f.act) / 100);

    /* 8. Étude de marché et stratégie */
    const j = (...a) => a.map(x => String(x || '').trim()).filter(Boolean).join(' ');
    set('C97', j(s.cible, s.secteur && !s.cible ? s.secteur : '') || '');
    set('C98', j(s.hypVentes, s.canaux));
    set('C99', j(s.concurrence));
    set('C100', j(s.prix, s.communication, s.force));
    set('C101', j(s.origine, s.dirigeant));
    set('C102', j(s.partenaires, s.appui));

    /* 9. Critères de résilience : laissés au promoteur */
    for (let r = 105; r <= 112; r++) set('C' + r, '');
    return {xml, fil};
  }

  window.FSRP_XLSX = async function (P, c) {
    const JSZip = await loadZip();
    if (!window.FSRP_TPL_B64) await new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = TPL; sc.onload = ok; sc.onerror = () => ko(new Error('Le modèle Excel est introuvable.')); document.head.appendChild(sc); });
    const zip = await JSZip.loadAsync(window.FSRP_TPL_B64, {base64: true});
    /* Feuille « Parametres » : on suit les liens du classeur plutôt que de supposer un nom de fichier */
    const wbx = await zip.file('xl/workbook.xml').async('string'), rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
    const rid = (wbx.match(/<sheet [^>]*name="Parametres"[^>]*r:id="([^"]+)"/) || [])[1];
    const tgt = rid && (rels.match(new RegExp('Id="' + rid + '"[^>]*Target="([^"]+)"')) || rels.match(new RegExp('Target="([^"]+)"[^>]*Id="' + rid + '"')) || [])[1];
    if (!tgt) throw new Error('Onglet Parametres absent du modèle.');
    const path = 'xl/' + tgt.replace(/^\/?xl\//, '');
    const out = fill(await zip.file(path).async('string'), P, c);
    zip.file(path, out.xml);
    /* Recalcul complet à l'ouverture */
    let w = wbx.replace(/<calcPr([^>]*?)\/>/, (m, a) => '<calcPr' + a.replace(/\sfullCalcOnLoad="[^"]*"/, '') + ' fullCalcOnLoad="1"/>');
    zip.file('xl/workbook.xml', w);
    zip.remove('xl/calcChain.xml');
    let ct = await zip.file('[Content_Types].xml').async('string');
    ct = ct.replace(/<Override[^>]*PartName="\/xl\/calcChain.xml"[^>]*\/>/, '');
    zip.file('[Content_Types].xml', ct);
    const rr = rels.replace(/<Relationship[^>]*Target="[^"]*calcChain.xml"[^>]*\/>/, '');
    zip.file('xl/_rels/workbook.xml.rels', rr);
    /* Propriétés du fichier : données d'origine du BP, pour un ré-import exact */
    const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    const pay = (window.BP_PAYLOAD && window.BP_PAYLOAD()) || '';
    zip.file('docProps/core.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>Business plan</dc:title><dc:creator>Cogesto Consulting</dc:creator>' + (pay ? '<dc:description>' + pay + '</dc:description>' : '') + '<cp:lastModifiedBy>Cogesto Consulting</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">' + now + '</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">' + now + '</dcterms:modified></cp:coreProperties>');
    const blob = await zip.generateAsync({type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
    return {blob, filieres: out.fil};
  };
})();
