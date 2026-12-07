/* =====================================================================
   Espace client Cogesto – version Web autonome (sans serveur).
   Ce fichier remplace les deux API PHP (espace client et business plan) :
   il intercepte les appels « api.php?a=… » et garde comptes, diagnostics,
   business plans, échanges et pièces jointes dans le stockage du navigateur.
   ===================================================================== */
(function () {
'use strict';
const KEY = 'cogesto_espace_client_v1';
const ADMIN = {email: 'infos@cogestoconsulting.com', pw: 'Cogesto2026'};
const BASE = new URL('.', document.currentScript.src).href;          // dossier assets/
const ROOT = new URL('../', BASE).href;                                 // racine de l'espace client
const STATUTS = {brouillon: 'Brouillon', soumis: 'Transmis à Cogesto', en_revue: 'En revue', a_corriger: 'À corriger', valide: 'Validé'};
const EXTS = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'csv', 'txt', 'png', 'jpg', 'jpeg', 'odt', 'ods', 'odp', 'json'];
const MAXUP = 2 * 1048576;
const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ');
const clone = o => JSON.parse(JSON.stringify(o));
const E = (error, status) => { throw {error, status: status || 400}; };
const clean = (v, n) => String(v == null ? '' : v).replace(/[\x00-\x1F\x7F]/g, ' ').trim().slice(0, n || 200);
const origFetch = window.fetch.bind(window);
let D = null, REF = null;

/* ---------------------------------------------------------------- stockage */
async function hash(pw) {
  try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('cogesto-ec|' + pw)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  catch (e) { let h = 5381; for (const c of 'cogesto-ec|' + pw) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return 'f' + h.toString(16); }
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(D)); }
  catch (e) { E('L\'espace de stockage du navigateur est plein. Supprimez des pièces jointes.', 507); }
}
let readyP = null;
function ready() { return readyP || (readyP = init()); }
async function init() {
  REF = await (await origFetch(BASE + 'referentiel.json')).json();
  try { D = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { D = null; }
  if (D && D.users) return;
  D = {seq: {u: 0, d: 0, p: 0, v: 0, c: 0, a: 0}, users: [], diags: [], plans: [], versions: [], comments: [], attachments: [], session: null};
  const t = now();
  D.users.push({id: ++D.seq.u, email: ADMIN.email, hash: await hash(ADMIN.pw), prenom: 'Administrateur', nom: 'Cogesto', tel: '+221 33 868 43 11',
    entreprise: 'Cogesto Consulting', fonction: '', pays: 'Sénégal', role: 'admin', actif: 1, must_change: 0, created_at: t, last_login: null});
  try {
    const mods = await (await origFetch(ROOT + 'business-plan/modeles.json')).json();
    mods.forEach(m => D.plans.push({id: ++D.seq.p, user_id: 1, titre: m.name, data: {s: m.s, fin: m.fin}, statut: 'valide', is_template: 1, avancement: 100, diag_id: null, created_at: t, updated_at: t, updated_by: 1, submitted_at: null}));
  } catch (e) {}
  persist();
}
const me = () => { const u = D.session && D.users.find(x => x.id === D.session && x.actif); return u || null; };
const needUser = () => { const u = me(); if (!u) E('Votre session a expiré. Merci de vous reconnecter.', 401); return u; };
const needAdmin = () => { const u = needUser(); if (u.role !== 'admin') E('Accès réservé à l\'administrateur.', 403); return u; };
const fullName = u => ((u.prenom || '') + ' ' + (u.nom || '')).trim();
const uname = id => { const u = D.users.find(x => x.id === id); return u ? fullName(u) : ''; };
const splitName = s => { const p = clean(s, 120).replace(/\s+/g, ' ').split(' '); return p.length > 1 ? [p[0], p.slice(1).join(' ')] : ['', p[0] || '']; };
const tmpPw = () => { const c = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; crypto.getRandomValues(new Uint32Array(10)).forEach(x => s += c[x % c.length]); return s + (10 + Math.floor(Math.random() * 90)); };
const checkPw = p => { if (String(p).length < 8 || !/\d/.test(p) || !/\p{L}/u.test(p)) E('Le mot de passe doit compter au moins 8 caractères, dont au moins une lettre et un chiffre.'); };
const pubUser = u => ({id: u.id, email: u.email, prenom: u.prenom, nom: u.nom, tel: u.tel, entreprise: u.entreprise, fonction: u.fonction, pays: u.pays, role: u.role, must_change: u.must_change, created_at: u.created_at});

/* ---------------------------------------------------------------- calcul (identique au serveur) */
const filsOf = d => Array.isArray(d.filieres) && d.filieres.length ? d.filieres : [{fil: d.filiere, spe: d.speculation || ''}];
function selectQ(p, f, L) {
  const F = new Set(L.map(x => x.fil)), S = new Set(L.map(x => x.spe).filter(Boolean));
  return REF.questions.filter(q => q.p.includes(p) && (f === 'c' || q.s.includes(p)) && (!q.fil.length || q.fil.some(x => F.has(x))) && (!q.spe.length || q.spe.some(x => S.has(x))))
    .map(q => q.f === 'tech' ? Object.assign({}, q, {f: 'tech:' + q.fil[0]}) : q);
}
function cleanFils(L) {
  if (!Array.isArray(L) || !L.length || L.length > (REF.max_filieres || 5)) return null;
  const out = [], seen = new Set();
  for (const x of L) {
    const F = REF.filieres.find(f => f.k === (x && x.fil)); if (!F) return null;
    const spe = F.spe.length ? String(x.spe || '') : '';
    if (F.spe.length && !F.spe.some(s => s[0] === spe)) return null;
    if (seen.has(F.k + '|' + spe)) return null; seen.add(F.k + '|' + spe); out.push({fil: F.k, spe});
  }
  if (out.length > 1 && out.some(x => x.fil === 'AUT')) return null;
  return out;
}
function compute(d) {
  const qs = selectQ(d.profil, d.formule, filsOf(d)), acc = {}; let missing = 0;
  qs.forEach(q => {
    const a = d.answers[q.id]; if (a === undefined || a === '') { missing++; return; } if (a === 'na') return;
    const v = +a, r = v >= 3 && !d.proofs[q.id] ? 2 : v;
    (acc[q.f] = acc[q.f] || {r: [], d: []}).r.push(r); acc[q.f].d.push(v);
  });
  const avg = a => Math.round(a.reduce((s, x) => s + x, 0) / a.length * 100) / 100;
  const T = REF.fonctions.find(f => f.k === 'tech'), keys = REF.fonctions.filter(f => f.k !== 'tech').map(f => [f.k, f.n]);
  filsOf(d).forEach(x => { const fi = REF.filieres.find(f => f.k === x.fil); if (fi && !keys.some(k => k[0] === 'tech:' + fi.k)) keys.push(['tech:' + fi.k, T.n + ' · ' + fi.n.toLowerCase()]); });
  const fn = keys.filter(k => acc[k[0]]).map(([k, n]) => ({k, n, retenue: avg(acc[k].r), declaree: avg(acc[k].d)}));
  const rawOf = k => acc[k].r.reduce((s, x) => s + x, 0) / acc[k].r.length;
  const gp = fn.filter(x => !x.k.startsWith('tech')).map(x => rawOf(x.k)), tv = fn.filter(x => x.k.startsWith('tech')).map(x => rawOf(x.k));
  if (tv.length) gp.push(tv.reduce((s, x) => s + x, 0) / tv.length);
  const g = gp.length ? Math.round(gp.reduce((s, x) => s + x, 0) / gp.length * 100) / 100 : null;
  let niveau = null; if (g !== null) REF.niveaux.forEach(l => { if (g >= l[0]) niveau = l[1]; });
  return {missing, total: qs.length, global: g, niveau, fonctions: fn};
}
function filLabel(k, s) { const f = REF.filieres.find(x => x.k === k); if (!f) return k; const sp = f.spe.find(x => x[0] === s); return f.n + (sp ? ' · ' + sp[1] : ''); }
function diagOut(d, withUser) {
  const o = clone(d); o.filieres = filsOf(d); o.filiere_label = o.filieres.map(x => filLabel(x.fil, x.spe)).join(' + ');
  if (withUser) { const u = D.users.find(x => x.id === d.user_id) || {}; Object.assign(o, {prenom: u.prenom, nom: u.nom, email: u.email, tel: u.tel, entreprise: u.entreprise}); }
  return o;
}
const getDiag = (id, u, any) => { const d = D.diags.find(x => x.id === +id); if (!d || (!any && d.user_id !== u.id)) E('Diagnostic introuvable.', 404); return d; };

/* ---------------------------------------------------------------- API de l'espace client */
async function apiPortail(a, b, q) {
  switch (a) {
  case 'me': { const u = me(); return {ok: true, user: u ? pubUser(u) : null, csrf: 'local', site: 'https://www.cogestoconsulting.com'}; }
  case 'register': {
    const email = clean(b.email, 160).toLowerCase(), prenom = clean(b.prenom, 80), nom = clean(b.nom, 80), tel = clean(b.tel, 30);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) E('Adresse e-mail non valide.');
    if (!prenom || !nom) E('Merci d\'indiquer votre prénom et votre nom.');
    if (!/^[+0-9 ().-]{8,30}$/.test(tel)) E('Numéro de téléphone non valide.');
    if (!b.consent) E('Merci d\'accepter les conditions d\'utilisation de vos données.');
    checkPw(b.password || '');
    if (D.users.some(u => u.email === email)) E('Un compte existe déjà avec cette adresse. Connectez-vous.');
    const u = {id: ++D.seq.u, email, hash: await hash(b.password), prenom, nom, tel, entreprise: clean(b.entreprise, 120), fonction: clean(b.fonction, 80), pays: clean(b.pays, 60),
      role: 'user', actif: 1, must_change: 0, created_at: now(), last_login: now()};
    D.users.push(u); D.session = u.id; persist(); return {ok: true, user: pubUser(u)};
  }
  case 'login': {
    const u = D.users.find(x => x.email === clean(b.email, 160).toLowerCase());
    if (!u || u.hash !== await hash(String(b.password || ''))) E('Adresse e-mail ou mot de passe incorrect.', 401);
    if (!u.actif) E('Ce compte est désactivé. Contactez Cogesto Consulting.', 403);
    u.last_login = now(); D.session = u.id; persist(); return {ok: true, user: pubUser(u)};
  }
  case 'logout': D.session = null; persist(); return {ok: true};
  case 'profile_update': {
    const u = needUser(), prenom = clean(b.prenom, 80), nom = clean(b.nom, 80), tel = clean(b.tel, 30);
    if (!prenom || !nom) E('Merci d\'indiquer votre prénom et votre nom.');
    if (!/^[+0-9 ().-]{8,30}$/.test(tel)) E('Numéro de téléphone non valide.');
    Object.assign(u, {prenom, nom, tel, entreprise: clean(b.entreprise, 120), fonction: clean(b.fonction, 80), pays: clean(b.pays, 60)}); persist();
    return {ok: true, user: pubUser(u)};
  }
  case 'password_change': {
    const u = needUser(); if (u.hash !== await hash(String(b.old || ''))) E('Le mot de passe actuel est incorrect.');
    checkPw(b.new || ''); u.hash = await hash(b.new); u.must_change = 0; persist(); return {ok: true};
  }
  case 'diag_list': { const u = needUser(); return {ok: true, items: D.diags.filter(d => d.user_id === u.id).sort((x, y) => y.updated_at.localeCompare(x.updated_at)).map(d => diagOut(d))}; }
  case 'diag_create': {
    const u = needUser();
    const fl = cleanFils(b.filieres || [{fil: b.filiere, spe: b.speculation}]);
    if (!REF.profils[b.profil] || !['s', 'c'].includes(b.formule) || !fl) E('Merci de choisir la taille et de 1 à ' + (REF.max_filieres || 5) + ' filières, chacune avec sa spéculation, sans doublon. « Autre activité » ne se combine pas avec une filière agricole.');
    const i = b.info || {}, d = {id: ++D.seq.d, user_id: u.id, profil: b.profil, formule: b.formule, filiere: fl[0].fil, speculation: fl[0].spe, filieres: fl,
      info: {nom: clean(i.nom, 120), secteur: clean(i.secteur, 120), pays: clean(i.pays, 60), age: clean(i.age, 40), region: clean(i.region, 80)},
      answers: {}, proofs: {}, step: 0, status: 'en_cours', score: null, niveau: null, scores: null, contact_requested: 0, contact_msg: null, contact_tel: null, contact_at: null,
      created_at: now(), updated_at: now(), submitted_at: null};
    D.diags.push(d); persist(); return {ok: true, id: d.id};
  }
  case 'diag_get': { const u = needUser(); return {ok: true, diag: diagOut(getDiag(q.id, u, u.role === 'admin'))}; }
  case 'diag_save': {
    const u = needUser(), d = getDiag(b.id, u); if (d.status !== 'en_cours') E('Ce diagnostic est déjà validé. Rouvrez-le pour le modifier.', 409);
    const valid = new Set(selectQ(d.profil, d.formule, filsOf(d)).map(q => q.id)), ans = {}, prf = {};
    Object.entries(b.answers || {}).forEach(([k, v]) => { if (valid.has(k) && (v === 'na' || (+v >= 1 && +v <= 5))) ans[k] = v === 'na' ? 'na' : +v; });
    Object.entries(b.proofs || {}).forEach(([k, v]) => { if (valid.has(k) && v) prf[k] = true; });
    Object.assign(d, {answers: ans, proofs: prf, step: Math.max(0, Math.min(20, +b.step || 0)), updated_at: now()}); persist();
    return {ok: true, saved_at: now()};
  }
  case 'diag_submit': {
    const u = needUser(), d = getDiag(b.id, u), r = compute(d);
    if (r.missing > 0) E('Il reste ' + r.missing + ' question(s) sans réponse.');
    if (r.global === null) E('Toutes les réponses sont « non applicable » : aucun score ne peut être calculé.');
    Object.assign(d, {status: 'termine', score: r.global, niveau: r.niveau, scores: r.fonctions, submitted_at: now(), updated_at: now()}); persist();
    return {ok: true, result: r};
  }
  case 'diag_reopen': { const u = needUser(), d = getDiag(b.id, u); d.status = 'en_cours'; d.updated_at = now(); persist(); return {ok: true}; }
  case 'diag_delete': {
    const u = needUser(), d = getDiag(b.id, u); if (d.status !== 'en_cours') E('Un diagnostic validé ne peut pas être supprimé.');
    D.diags = D.diags.filter(x => x.id !== d.id); persist(); return {ok: true};
  }
  case 'contact_request': {
    const u = needUser(), d = getDiag(b.id, u); if (d.status !== 'termine') E('Validez d\'abord votre diagnostic.');
    Object.assign(d, {contact_requested: 1, contact_msg: clean(b.message, 1500), contact_tel: clean(b.tel || u.tel, 30), contact_at: now()}); persist(); return {ok: true};
  }
  case 'admin_stats': {
    needAdmin(); const done = D.diags.filter(d => d.status === 'termine');
    return {ok: true, users: D.users.filter(u => u.role === 'user').length, diags: D.diags.length, done: done.length,
      contacts: D.diags.filter(d => d.contact_requested).length, avg: done.length ? done.reduce((s, d) => s + d.score, 0) / done.length : 0, by_filiere: []};
  }
  case 'admin_users': {
    needAdmin();
    return {ok: true, items: D.users.slice().reverse().map(u => Object.assign(pubUser(u), {actif: u.actif, last_login: u.last_login, nb: D.diags.filter(d => d.user_id === u.id).length}))};
  }
  case 'admin_diags': { needAdmin(); return {ok: true, items: D.diags.slice().sort((x, y) => y.updated_at.localeCompare(x.updated_at)).map(d => diagOut(d, true))}; }
  case 'admin_user_toggle': {
    const m = needAdmin(); if (+b.id === m.id) E('Vous ne pouvez pas désactiver votre propre compte.');
    const u = D.users.find(x => x.id === +b.id); if (u) { u.actif = u.actif ? 0 : 1; persist(); } return {ok: true};
  }
  case 'admin_reset_pw': {
    needAdmin(); const u = D.users.find(x => x.id === +b.id); if (!u) E('Compte introuvable.', 404);
    const pw = tmpPw(); u.hash = await hash(pw); u.must_change = 1; persist(); return {ok: true, password: pw};
  }
  default: E('Action inconnue.', 404);
  }
}

/* ---------------------------------------------------------------- API du module business plan */
const bpUser = u => ({id: u.id, email: u.email, nom: fullName(u), telephone: u.tel, organisation: u.entreprise, role: u.role, actif: u.actif, created_at: u.created_at, last_login: u.last_login});
function access(id, write) {
  const u = needUser(), p = D.plans.find(x => x.id === +id); if (!p) E('Business plan introuvable.', 404);
  if (u.role === 'admin' || p.user_id === u.id) return p; if (!write && p.is_template) return p; E('Accès refusé à ce business plan.', 403);
}
function addVersion(p, statut, author, note) {
  D.versions.push({id: ++D.seq.v, plan_id: p.id, data: clone(p.data), statut, author_id: author, note, created_at: now()});
  const vs = D.versions.filter(v => v.plan_id === p.id);
  if (vs.length > 30) { const drop = new Set(vs.slice(0, vs.length - 30).map(v => v.id)); D.versions = D.versions.filter(v => !drop.has(v.id)); }
}
const addComment = (p, author, msg, kind) => { if (msg) D.comments.push({id: ++D.seq.c, plan_id: p.id, author_id: author, message: msg, kind: kind || 'message', created_at: now()}); };
function row(p) {
  const o = D.users.find(x => x.id === p.user_id) || {};
  return {id: p.id, user_id: p.user_id, titre: p.titre, statut: p.statut, is_template: p.is_template, created_at: p.created_at, updated_at: p.updated_at, submitted_at: p.submitted_at,
    avancement: p.avancement, owner_nom: fullName(o), owner_email: o.email, owner_org: o.entreprise, editor_nom: uname(p.updated_by)};
}
const readFile = f => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ko; r.readAsDataURL(f); });
async function apiBp(a, b, q) {
  switch (a) {
  case 'me': { const u = me(); return {user: u ? bpUser(u) : null, csrf: 'local', statuts: STATUTS, inscription: true, max_upload: MAXUP}; }
  case 'logout': D.session = null; persist(); return {ok: true};
  case 'login': case 'register': E('Connectez-vous depuis la page d\'accueil de l\'espace client.');
  case 'profile': {
    const u = needUser(), nom = clean(b.nom, 120); if (!nom) E('Indiquez votre nom.');
    [u.prenom, u.nom] = splitName(nom); u.tel = clean(b.telephone, 30); u.entreprise = clean(b.organisation, 120); persist(); return {user: bpUser(u)};
  }
  case 'password': {
    const u = needUser(); if (u.hash !== await hash(String(b.ancien || ''))) E('Mot de passe actuel incorrect.');
    if (String(b.nouveau || '').length < 8) E('Le nouveau mot de passe doit compter au moins 8 caractères.');
    u.hash = await hash(String(b.nouveau)); u.must_change = 0; persist(); return {ok: true};
  }
  case 'plans': {
    const u = needUser(); let L = D.plans;
    if (q.scope === 'templates') L = L.filter(p => p.is_template);
    else if (q.scope === 'all' && u.role === 'admin') {
      if (q.statut) L = L.filter(p => p.statut === q.statut); if (q.user_id) L = L.filter(p => p.user_id === +q.user_id); if (!q.tpl || q.tpl === '0') L = L.filter(p => !p.is_template);
      if (q.q) { const t = q.q.toLowerCase(); L = L.filter(p => { const o = D.users.find(x => x.id === p.user_id) || {}; return [p.titre, fullName(o), o.email, o.entreprise].some(v => String(v || '').toLowerCase().includes(t)); }); }
    } else L = L.filter(p => p.user_id === u.id && !p.is_template);
    return {plans: L.slice().sort(q.scope === 'templates' ? (x, y) => x.id - y.id : (x, y) => y.updated_at.localeCompare(x.updated_at) || y.id - x.id).map(row)};
  }
  case 'plan': { const p = access(q.id); return {plan: Object.assign(row(p), {data: clone(p.data)})}; }
  case 'plan_create': {
    const u = needUser(); let data = b.data ? clone(b.data) : {s: {}, fin: {}}, titre = clean(b.titre, 160) || 'Nouveau business plan';
    if (b.from) { const src = access(b.from); data = clone(src.data); titre = clean(b.titre, 160) && b.titre !== 'Nouveau business plan' ? b.titre : 'Copie de ' + src.titre; }
    const p = {id: ++D.seq.p, user_id: u.id, titre, data, statut: 'brouillon', is_template: 0, avancement: 0, diag_id: b.diag_id ? +b.diag_id : null, created_at: now(), updated_at: now(), updated_by: u.id, submitted_at: null};
    D.plans.push(p); addVersion(p, 'brouillon', u.id, b.from ? 'Créé à partir d\'un modèle' : b.diag_id ? 'Créé à partir d\'un auto-diagnostic' : 'Création'); persist(); return {id: p.id};
  }
  case 'plan_save': {
    const u = needUser(), p = access(b.id, true); if (!b.data || !b.data.s || !b.data.fin) E('Contenu de business plan invalide.');
    p.data = clone(b.data); p.titre = clean(b.titre, 160) || p.titre; p.avancement = Math.max(0, Math.min(100, +b.avancement || 0)); p.updated_at = now(); p.updated_by = u.id;
    const last = D.versions.filter(v => v.plan_id === p.id).pop();
    if (b.note || !last || last.author_id !== u.id || Date.parse(last.created_at.replace(' ', 'T') + 'Z') < Date.now() - 1800000)
      addVersion(p, p.statut, u.id, b.note || (u.role === 'admin' && p.user_id !== u.id ? 'Modification par Cogesto' : 'Enregistrement automatique'));
    persist(); return {ok: true, updated_at: p.updated_at};
  }
  case 'plan_rename': { const p = access(b.id, true), t = clean(b.titre, 160); if (!t) E('Titre vide.'); p.titre = t; persist(); return {ok: true}; }
  case 'plan_delete': {
    const u = needUser(), p = access(b.id, true);
    if (u.role !== 'admin' && !['brouillon', 'a_corriger'].includes(p.statut)) E('Un business plan transmis à Cogesto ne peut plus être supprimé par le bénéficiaire.', 403);
    D.plans = D.plans.filter(x => x.id !== p.id); ['versions', 'comments', 'attachments'].forEach(k => D[k] = D[k].filter(x => x.plan_id !== p.id)); persist(); return {ok: true};
  }
  case 'plan_submit': {
    const u = needUser(), p = access(b.id, true); if (!['brouillon', 'a_corriger', 'valide'].includes(p.statut)) E('Ce business plan est déjà entre les mains de Cogesto.');
    p.statut = 'soumis'; p.submitted_at = now(); addVersion(p, 'soumis', u.id, 'Transmission à Cogesto Consulting');
    addComment(p, u.id, 'Business plan transmis à Cogesto Consulting.' + (clean(b.message, 4000) ? '\n' + clean(b.message, 4000) : ''), 'statut'); persist(); return {ok: true};
  }
  case 'plan_status': {
    const u = needAdmin(), p = access(b.id, true); if (!STATUTS[b.statut]) E('Statut inconnu.');
    p.statut = b.statut; addComment(p, u.id, 'Statut : ' + STATUTS[b.statut] + '.' + (clean(b.message, 4000) ? '\n' + clean(b.message, 4000) : ''), 'statut');
    addVersion(p, b.statut, u.id, 'Statut : ' + STATUTS[b.statut]); persist(); return {ok: true};
  }
  case 'plan_template': { needAdmin(); const p = access(b.id, true); p.is_template = b.on ? 1 : 0; persist(); return {ok: true}; }
  case 'versions': { const p = access(q.id); return {versions: D.versions.filter(v => v.plan_id === p.id).slice().reverse().map(v => ({id: v.id, statut: v.statut, note: v.note, created_at: v.created_at, auteur: uname(v.author_id)}))}; }
  case 'version_restore': {
    const u = needUser(), p = access(b.id, true), v = D.versions.find(x => x.id === +b.version_id && x.plan_id === p.id); if (!v) E('Version introuvable.', 404);
    addVersion(p, p.statut, u.id, 'Sauvegarde avant restauration'); p.data = clone(v.data); p.updated_at = now(); p.updated_by = u.id;
    addVersion(p, p.statut, u.id, 'Restauration de la version du ' + v.created_at); persist(); return {ok: true};
  }
  case 'comments': {
    const p = access(q.id);
    return {comments: D.comments.filter(c => c.plan_id === p.id).map(c => { const o = D.users.find(x => x.id === c.author_id) || {}; return {id: c.id, message: c.message, kind: c.kind, created_at: c.created_at, auteur: fullName(o), role: o.role}; })};
  }
  case 'comment': { const u = needUser(), p = access(b.id), m = clean(b.message, 4000); if (!m) E('Message vide.'); addComment(p, u.id, m); persist(); return {ok: true}; }
  case 'attachments': {
    const p = access(q.id);
    return {attachments: D.attachments.filter(x => x.plan_id === p.id).slice().reverse().map(x => ({id: x.id, filename: x.filename, mime: x.mime, size: x.size, created_at: x.created_at, auteur: uname(x.user_id)}))};
  }
  case 'attach': {
    const u = needUser(), p = access(q.id, true), f = b && b.get && b.get('file'); if (!f) E('Fichier non reçu.');
    if (f.size > MAXUP) E('Dans la version Web autonome, les pièces jointes sont limitées à 2 Mo (stockage du navigateur).');
    const ext = (f.name.split('.').pop() || '').toLowerCase(); if (!EXTS.includes(ext)) E('Format non accepté.');
    const att = {id: ++D.seq.a, plan_id: p.id, user_id: u.id, filename: f.name.replace(/[^\p{L}\p{N} ._()\-]/gu, '_'), mime: f.type || 'application/octet-stream', size: f.size, created_at: now(), data: await readFile(f)};
    D.attachments.push(att); try { persist(); } catch (x) { D.attachments.pop(); throw x; } return {ok: true};
  }
  case 'attach_delete': {
    const u = needUser(), x = D.attachments.find(y => y.id === +b.att); if (!x) E('Fichier introuvable.', 404); access(x.plan_id, true);
    if (u.role !== 'admin' && x.user_id !== u.id) E('Vous ne pouvez supprimer que vos propres fichiers.', 403);
    D.attachments = D.attachments.filter(y => y.id !== x.id); persist(); return {ok: true};
  }
  case 'stats': {
    needAdmin(); const st = {}; D.plans.filter(p => !p.is_template).forEach(p => st[p.statut] = (st[p.statut] || 0) + 1);
    const lim = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 19).replace('T', ' ');
    return {statuts: st, users: D.users.filter(u => u.role === 'user').length, users_actifs_30j: D.users.filter(u => u.role === 'user' && u.last_login && u.last_login >= lim).length,
      plans: D.plans.filter(p => !p.is_template).length, modeles: D.plans.filter(p => p.is_template).length,
      a_traiter: D.plans.filter(p => ['soumis', 'en_revue'].includes(p.statut)).sort((x, y) => String(x.submitted_at).localeCompare(String(y.submitted_at))).slice(0, 20).map(p => ({id: p.id, titre: p.titre, statut: p.statut, submitted_at: p.submitted_at, owner_nom: uname(p.user_id)}))};
  }
  case 'users': { needAdmin(); return {users: D.users.slice().reverse().map(u => Object.assign(bpUser(u), {nb_plans: D.plans.filter(p => p.user_id === u.id && !p.is_template).length}))}; }
  case 'user_create': {
    needAdmin(); const email = clean(b.email, 160).toLowerCase(), nom = clean(b.nom, 120);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !nom) E('Nom et e-mail valides requis.'); if (D.users.some(u => u.email === email)) E('Cette adresse est déjà utilisée.');
    const pw = tmpPw(), [prenom, nm] = splitName(nom);
    D.users.push({id: ++D.seq.u, email, hash: await hash(pw), prenom, nom: nm, tel: clean(b.telephone, 30), entreprise: clean(b.organisation, 120), fonction: '', pays: '',
      role: b.role === 'admin' ? 'admin' : 'user', actif: 1, must_change: 1, created_at: now(), last_login: null});
    persist(); return {ok: true, password: pw};
  }
  case 'user_update': {
    const m = needAdmin(), u = D.users.find(x => x.id === +b.id); if (!u) E('Utilisateur introuvable.', 404);
    const role = b.role !== undefined ? (b.role === 'admin' ? 'admin' : 'user') : u.role, actif = b.actif !== undefined ? (+b.actif ? 1 : 0) : u.actif;
    if (u.id === m.id && (role !== 'admin' || !actif)) E('Vous ne pouvez pas retirer vos propres droits d\'administrateur.');
    u.role = role; u.actif = actif; persist(); return {ok: true};
  }
  case 'user_reset': { needAdmin(); const u = D.users.find(x => x.id === +b.id); if (!u) E('Utilisateur introuvable.', 404); const pw = tmpPw(); u.hash = await hash(pw); u.must_change = 1; persist(); return {ok: true, password: pw}; }
  case 'user_delete': {
    const m = needAdmin(); if (+b.id === m.id) E('Vous ne pouvez pas supprimer votre propre compte.');
    const ids = new Set(D.plans.filter(p => p.user_id === +b.id).map(p => p.id));
    D.users = D.users.filter(u => u.id !== +b.id); D.diags = D.diags.filter(d => d.user_id !== +b.id); D.plans = D.plans.filter(p => !ids.has(p.id));
    ['versions', 'comments', 'attachments'].forEach(k => D[k] = D[k].filter(x => !ids.has(x.plan_id))); persist(); return {ok: true};
  }
  default: E('Action indisponible dans la version Web autonome.', 404);
  }
}

/* ---------------------------------------------------------------- interception des appels */
const json = (d, s) => new Response(JSON.stringify(d), {status: s || 200, headers: {'Content-Type': 'application/json'}});
window.fetch = async function (input, init) {
  const raw = typeof input === 'string' ? input : input.url;
  const url = new URL(raw, location.href);
  if (!/\/api\.php$/.test(url.pathname)) return origFetch(input, init);
  await ready();
  const isBp = /\/business-plan\/api\.php$/.test(url.pathname), a = url.searchParams.get('a'), q = Object.fromEntries(url.searchParams);
  let b = {};
  if (init && init.body) b = init.body instanceof FormData ? init.body : JSON.parse(init.body);
  try {
    if (isBp && a === 'download') { const x = fileOf(q.att); return new Response(await (await origFetch(x.data)).blob(), {status: 200}); }
    return json(isBp ? await apiBp(a, b, q) : await apiPortail(a, b, q));
  } catch (x) {
    if (x && x.error) return json(isBp ? {error: x.error} : {ok: false, error: x.error}, x.status || 400);
    console.error(x); return json({ok: false, error: 'Erreur inattendue : ' + (x && x.message || x)}, 500);
  }
};
function fileOf(id) { const x = D.attachments.find(y => y.id === +id); if (!x) E('Fichier introuvable.', 404); access(x.plan_id); return x; }
/* Le module business plan lit les pièces jointes par cette fonction quand elle existe */
window.DEMO_FILE = async function (id) { await ready(); return (await origFetch(fileOf(id).data)).blob(); };

/* Téléchargements : capacité « downloads » quand la page est ouverte dans Claude, lien classique sinon.
   La capacité est demandée au moment du clic : window.claude peut arriver après le chargement de ce script. */
let DLP = null;
function getDL() {
  if (DLP) return DLP;
  if (!(window.claude && typeof window.claude.use === 'function')) return Promise.resolve(null);
  DLP = Promise.race([window.claude.use('downloads').catch(() => null), new Promise(r => setTimeout(() => r(null), 10000))]);
  return DLP;
}
function flash(m, long) {
  const t = document.getElementById('toast');
  if (t) { t.textContent = m; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), long ? 6000 : 3500); return; }
  const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = m; document.body.appendChild(d); setTimeout(() => d.remove(), long ? 6000 : 3800);
}
window.FLASH = flash;
const DL_MSG = {
  host_unavailable: 'Cette application ne sait pas enregistrer de fichier. Ouvrez la plateforme dans un navigateur, sur ordinateur ou sur téléphone.',
  rate_limited: 'Un téléchargement attend déjà votre confirmation. Validez-le, puis recommencez.',
  rejected_extension: 'Ce format de fichier n\'est pas accepté ici.',
  extension_not_enabled: 'Ce format de fichier n\'est pas disponible dans cette vue.',
  too_large: 'Le fichier est trop volumineux pour être enregistré ici.'
};
function linkDownload(name, blob) {
  const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = name; document.body.appendChild(l); l.click(); setTimeout(() => { URL.revokeObjectURL(l.href); l.remove(); }, 1500);
}
async function saveFile(name, blob) {
  if (!(blob instanceof Blob)) blob = new Blob([blob]);
  const d = await getDL();
  if (d) {
    try { await d.save({filename: name, data: blob}); return true; }
    catch (e) {
      const c = e && e.code;
      if (c === 'declined') { flash('Téléchargement annulé.'); return false; }
      flash(DL_MSG[c] || 'Le fichier n\'a pas pu être enregistré ici. Réessayez dans un instant.', true); return false;
    }
  }
  linkDownload(name, blob); return true;
}
window.SAVE_FILE = saveFile;

/* Impression : la boîte de dialogue du navigateur quand elle est permise ; sinon, on remet un PDF à la place. */
window.SMART_PRINT = function (fallback) {
  let opened = false; const on = () => { opened = true; };
  window.addEventListener('beforeprint', on, {once: true});
  try { window.print(); } catch (e) {}
  setTimeout(() => {
    window.removeEventListener('beforeprint', on);
    if (!opened && typeof fallback === 'function') {
      flash('L\'impression directe est bloquée dans cette fenêtre : nous préparons un PDF, à imprimer depuis votre lecteur.', true);
      fallback();
    }
  }, 400);
};
/* Copie dans le presse-papiers, avec repli quand l'API est bloquée */
window.COPY_TEXT = async function (txt) {
  try { await navigator.clipboard.writeText(txt); return true; } catch (e) {}
  const ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0';
  document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); return ok;
};
const csv = rows => new Blob(['﻿' + rows.map(r => r.map(v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(';')).join('\r\n')], {type: 'text/csv'});
const fr = v => v == null || v === '' ? '' : String(v).replace('.', ',');
document.addEventListener('click', async e => {
  const l = e.target.closest('a[href*="api.php?a="]'); if (!l) return;
  e.preventDefault(); e.stopPropagation();
  try {
    await ready();
    const url = new URL(l.getAttribute('href'), location.href), a = url.searchParams.get('a'), isBp = /\/business-plan\/api\.php$/.test(url.pathname), day = now().slice(0, 10);
    if (isBp && a === 'download') { const x = fileOf(url.searchParams.get('att')); return saveFile(x.filename, await (await origFetch(x.data)).blob()); }
    if (isBp && a === 'export_csv') {
      needAdmin();
      return saveFile('business-plans-cogesto-' + day + '.csv', csv([['N°', 'Titre', 'Statut', 'Avancement %', 'Créé le', 'Modifié le', 'Transmis le', 'Bénéficiaire', 'E-mail', 'Téléphone', 'Organisation', 'Auto-diagnostic lié'],
        ...D.plans.filter(p => !p.is_template).map(p => { const o = D.users.find(x => x.id === p.user_id) || {}; return [p.id, p.titre, STATUTS[p.statut], p.avancement, p.created_at, p.updated_at, p.submitted_at, fullName(o), o.email, o.tel, o.entreprise, p.diag_id ? 'N° ' + p.diag_id : '']; })]));
    }
    if (isBp && a === 'backup') {
      needAdmin(); const dump = clone(D); dump.users.forEach(x => delete x.hash); dump.attachments.forEach(x => delete x.data); delete dump.session;
      return saveFile('sauvegarde-espace-client-' + day + '.json', new Blob([JSON.stringify(Object.assign({genere_le: now()}, dump), null, 1)], {type: 'application/json'}));
    }
    if (!isBp && a === 'admin_export') {
      needAdmin(); const F = REF.fonctions.filter(f => f.k !== 'tech').concat(REF.filieres.filter(f => f.spe.length).map(f => ({k: 'tech:' + f.k, s: 'Tech. ' + (f.court || f.n).toLowerCase()})));
      const head = ['N°', 'Date de validation', 'Statut', 'Prénom', 'Nom', 'E-mail', 'Téléphone', 'Entreprise', 'Pays', 'Taille', 'Formule', 'Filières', 'Spéculations', 'Nombre de filières', 'Score global /5', 'Niveau'];
      F.forEach(f => head.push(f.s + ' (retenue)', f.s + ' (déclarée)')); head.push('Demande d\'échange', 'Message');
      const rows = D.diags.map(d => {
        const u = D.users.find(x => x.id === d.user_id) || {}, fl = filsOf(d), sc = {};
        const fn = [...new Set(fl.map(x => (REF.filieres.find(f => f.k === x.fil) || {n: x.fil}).n))], sp = fl.map(x => { const fi = REF.filieres.find(f => f.k === x.fil); const z = fi && fi.spe.find(y => y[0] === x.spe); return z ? z[1] : ''; }).filter(Boolean);
        (d.scores || []).forEach(x => sc[x.k] = x);
        const r = [d.id, d.submitted_at, d.status === 'termine' ? 'Validé' : 'En cours', u.prenom, u.nom, u.email, u.tel, d.info.nom, d.info.pays, REF.profils[d.profil].ab, d.formule === 's' ? 'Sommaire' : 'Complet', fn.join(' + '), sp.join(' + '), fl.length, fr(d.score), d.niveau];
        F.forEach(f => r.push(sc[f.k] ? fr(sc[f.k].retenue) : '', sc[f.k] ? fr(sc[f.k].declaree) : '')); r.push(d.contact_requested ? 'Oui' : 'Non', d.contact_msg); return r;
      });
      return saveFile('autodiagnostics-' + day + '.csv', csv([head, ...rows]));
    }
  } catch (x) {
    const t = document.getElementById('toast');
    const m = x.error || x.message || 'Téléchargement impossible.';
    if (t) { t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2600); }
    else { const d = document.createElement('div'); d.className = 'toast'; d.textContent = m; document.body.appendChild(d); setTimeout(() => d.remove(), 3200); }
  }
}, true);

/* Bandeau d'information */
document.addEventListener('DOMContentLoaded', () => {
  const n = document.createElement('div');
  n.setAttribute('style', 'background:#fbf8ef;color:#5d4a12;border-bottom:1px solid #e8dcae;font:13px/1.4 Inter,system-ui,sans-serif;padding:7px max(4vw,14px);text-align:center');
  n.textContent = 'Version Web de démonstration : comptes et dossiers sont enregistrés dans ce navigateur, sur cet appareil. Pour une plateforme partagée entre bénéficiaires et Cogesto, installez la version serveur.';
  document.body.insertBefore(n, document.body.firstChild);
});
})();
