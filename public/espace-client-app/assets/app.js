/* Plateforme d'auto-diagnostic Cogesto Consulting — interface */
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f1 = m => (+m).toFixed(1).replace('.', ',');
const dt = s => s ? new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('fr-FR', {day:'numeric', month:'short', year:'numeric'}) : '';
const PAYS = ['Sénégal','Côte d\'Ivoire','Mali','Burkina Faso','Guinée','Bénin','Togo','Niger','Mauritanie','Gambie','Guinée-Bissau','Cameroun','Gabon','Congo','RD Congo','Maroc','Canada','Autre pays'];

let ME = null, CSRF = '', REF = null, DIAG = null, ST = null, saveTimer = null, ADM = {d: [], u: []};

/* ---------------------------------------------------------------- API */
async function api(a, body, get, retried) {
  const opt = body === undefined ? {credentials: 'same-origin'} :
    {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json', 'X-CSRF': CSRF}, body: JSON.stringify(body)};
  let r, j;
  try { r = await fetch('/espace-client/api.php?a=' + a + (get || ''), opt); j = await r.json(); }
  catch (e) { throw new Error('Connexion au serveur impossible. Vérifiez votre accès à Internet puis réessayez.'); }
  if (r.status === 419 && !retried) {
    // jeton expiré (nouvelle session) : on le renouvelle puis on relance la demande une fois
    try { const m = await (await fetch('/espace-client/api.php?a=me', {credentials: 'same-origin'})).json(); CSRF = m.csrf; } catch (e) {}
    return api(a, body, get, true);
  }
  if (r.status === 401 && a !== 'login') { ME = null; drawMenu(); location.hash = '#connexion'; }
  if (!j.ok) throw new Error(j.error || 'Une erreur est survenue.');
  return j;
}
async function bp(a, body, get) {
  const opt = body === undefined ? {credentials: 'same-origin'} :
    {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json', 'X-CSRF': CSRF}, body: JSON.stringify(body)};
  const r = await fetch('/espace-client/business-plan/api.php?a=' + a + (get || ''), opt);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Erreur du module business plan.');
  return j;
}
const BPST = {brouillon: 'Brouillon', soumis: 'Transmis à Cogesto', en_revue: 'En revue', a_corriger: 'À corriger', valide: 'Validé'};
function toast(t) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d);
  setTimeout(() => d.remove(), 3200);
}
function msg(el, t, err) { el.textContent = t; el.classList.remove('hidden'); el.classList.toggle('err', !!err); }

/* ---------------------------------------------------------------- référentiel */
const FIL = k => REF.filieres.find(f => f.k === k);
const filLabel = (k, s) => { const f = FIL(k); if (!f) return k; const sp = f.spe.find(x => x[0] === s); return f.n + (sp ? ' · ' + sp[1] : ''); };
/* Jusqu'à 5 couples filière + spéculation par diagnostic */
const filsOf = d => { let a = d.filieres; if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = null; } } return Array.isArray(a) && a.length ? a : [{fil: d.filiere, spe: d.speculation || ''}]; };
const filsLabel = L => L.map(x => filLabel(x.fil, x.spe)).join(' + ');
/* Les questions techniques sont rattachées à une fonction propre à chaque filière : « tech:HOR », « tech:AVI »… */
const sel = (p, mode, L) => {
  const F = new Set(L.map(x => x.fil)), S = new Set(L.map(x => x.spe).filter(Boolean));
  return REF.questions.filter(q => q.p.includes(p) && (mode === 'c' || q.s.includes(p)) && (!q.fil.length || q.fil.some(f => F.has(f))) && (!q.spe.length || q.spe.some(x => S.has(x))))
    .map(q => q.f === 'tech' ? Object.assign({}, q, {f: 'tech:' + q.fil[0]}) : q);
};
const qsOf = d => sel(d.profil, d.formule, filsOf(d));
const TECH = REF_ => REF_.fonctions.find(f => f.k === 'tech');
const fnOf = k => { if (!k.startsWith('tech:')) return REF.fonctions.find(f => f.k === k); const fi = FIL(k.slice(5)), t = TECH(REF);
  return {k, n: t.n + ' · ' + fi.n.toLowerCase(), s: 'Tech. ' + fi.court.toLowerCase(), c: t.c, tech: true}; };
const dimsOf = list => { const ks = [...new Set(list.map(q => q.f))]; const base = REF.fonctions.filter(f => ks.includes(f.k)), tech = ks.filter(k => k.startsWith('tech:')); return base.concat(tech.map(fnOf)); };
const rkey = k => k.startsWith('tech') ? 'tech' : k;
/* Score global : moyenne des fonctions de gestion et d'une seule note technique (moyenne des filières), pour que le nombre de filières ne pèse pas sur le résultat */
const globalOf = R => { const g = R.filter(x => !x.k.startsWith('tech')), t = R.filter(x => x.k.startsWith('tech'));
  const parts = g.map(x => x.m).concat(t.length ? [t.reduce((s, x) => s + x.m, 0) / t.length] : []); return parts.reduce((s, x) => s + x, 0) / parts.length; };
const eff = (q, a, e) => { const v = a[q.id]; return v >= 3 && !e[q.id] ? 2 : v; };

/* ---------------------------------------------------------------- navigation */
const VIEWS = ['vAuth', 'vDash', 'vNew', 'vQuiz', 'vRes', 'vAcc', 'vAdm'];
function show(id, nav) {
  VIEWS.forEach(v => $(v).classList.toggle('hidden', v !== id));
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === nav));
  window.scrollTo({top: 0});
}
function drawMenu() {
  document.querySelectorAll('.auth').forEach(e => e.classList.toggle('hidden', !ME || (e.classList.contains('admin') && ME.role !== 'admin')));
  $('hello').classList.toggle('hidden', !ME);
  if (ME) $('hello').textContent = 'Bonjour ' + ME.prenom;
}
async function route() {
  await flush();
  const h = location.hash.slice(1);
  if (!ME) { if (h !== 'inscription') setTab(false); else setTab(true); return show('vAuth'); }
  if (h === 'nouveau') return drawNew();
  if (h === 'compte') return drawAccount();
  if (h === 'admin' && ME.role === 'admin') return drawAdmin();
  let m = h.match(/^(q|bilan)-(\d+)$/);
  if (m) return openDiag(+m[2], m[1]);
  return drawDash();
}
window.addEventListener('hashchange', route);

/* ---------------------------------------------------------------- authentification */
function setTab(reg) {
  $('tLogin').classList.toggle('on', !reg); $('tReg').classList.toggle('on', reg);
  $('fLogin').classList.toggle('hidden', reg); $('fReg').classList.toggle('hidden', !reg);
}
$('tLogin').onclick = () => setTab(false);
$('tReg').onclick = () => setTab(true);
$('fLogin').addEventListener('submit', async e => {
  e.preventDefault();
  try {
    const j = await api('login', {email: $('lMail').value, password: $('lPw').value});
    ME = j.user; $('lPw').value = ''; drawMenu(); location.hash = '#diagnostics'; route();
  } catch (err) { msg($('lOut'), err.message, true); }
});
$('fReg').addEventListener('submit', async e => {
  e.preventDefault();
  if ($('rPw').value !== $('rPw2').value) return msg($('rOut'), 'Les deux mots de passe ne correspondent pas.', true);
  try {
    const j = await api('register', {prenom: $('rPre').value, nom: $('rNom').value, email: $('rMail').value, tel: $('rTel').value,
      entreprise: $('rEnt').value, fonction: $('rFct').value, pays: $('rPays').value, password: $('rPw').value, consent: $('rOk').checked});
    ME = j.user; drawMenu(); toast('Votre compte est créé. Bienvenue !'); location.hash = '#nouveau'; route();
  } catch (err) { msg($('rOut'), err.message, true); }
});
$('logout').onclick = async () => { await flush(); try { await api('logout', {}); const m = await api('me'); CSRF = m.csrf; } catch (e) {} ME = null; drawMenu(); location.hash = '#connexion'; route(); };

/* ---------------------------------------------------------------- mes diagnostics */
async function drawDash() {
  show('vDash', 'diagnostics');
  $('dTitle').textContent = 'Bonjour ' + (ME.prenom || ME.nom);
  drawPlans();
  $('dSub').textContent = ME.entreprise ? ME.entreprise + ' · ' + ME.email : ME.email;
  $('mustChange').classList.toggle('hidden', !+ME.must_change);
  $('dList').innerHTML = '<p class="note">Chargement…</p>';
  const j = await api('diag_list');
  $('dEmpty').classList.toggle('hidden', j.items.length > 0);
  $('dList').innerHTML = j.items.map(d => {
    const list = qsOf(d);
    const ok = d.status === 'termine';
    return '<article class="dc"><div class="row" style="justify-content:space-between"><span class="badge' + (ok ? ' ok' : '') + '">' + (ok ? 'Validé le ' + dt(d.submitted_at) : 'En cours') + '</span><span class="note">N° ' + d.id + '</span></div>' +
      '<h3>' + esc(d.info?.nom || 'Mon entreprise') + '</h3>' +
      '<span class="note">' + esc(REF.profils[d.profil].n) + ' · ' + esc(d.filiere_label) + ' · ' + (d.formule === 's' ? 'sommaire' : 'complet') + '</span>' +
      (ok ? '<div class="sc">' + f1(d.score) + '<small> / 5 · ' + esc(d.niveau) + '</small></div>' : '<p class="note">Commencé le ' + dt(d.created_at) + '</p>') +
      '<div class="row">' + (ok ? '<a class="btn sm" href="#bilan-' + d.id + '">Voir le bilan</a>' : '<a class="btn sm" href="#q-' + d.id + '">Continuer</a><button class="btn sm danger" data-del="' + d.id + '">Supprimer</button>') +
      (+d.contact_requested ? '<span class="note">Échange demandé</span>' : '') + '</div></article>';
  }).join('');
}
async function drawPlans() {
  $('bList').innerHTML = '';
  try {
    const j = await bp('plans');
    $('bEmpty').classList.toggle('hidden', j.plans.length > 0);
    $('bList').innerHTML = j.plans.map(p => '<article class="dc"><div class="row" style="justify-content:space-between"><span class="badge' + (p.statut === 'valide' ? ' ok' : '') + '">' + esc(BPST[p.statut] || p.statut) + '</span><span class="note">N° ' + p.id + '</span></div>' +
      '<h3>' + esc(p.titre) + '</h3><span class="note">Modifié le ' + dt(p.updated_at) + '</span>' +
      '<div class="pbar" aria-label="Avancement ' + p.avancement + ' %"><i style="width:' + p.avancement + '%"></i></div><span class="note">' + p.avancement + ' % complété</span>' +
      '<div class="row"><a class="btn sm" href="/espace-client/business-plan#plan-' + p.id + '">Ouvrir</a></div></article>').join('');
  } catch (e) { $('bList').innerHTML = '<p class="note">Le module business plan ne répond pas : ' + esc(e.message) + '</p>'; }
}
$('dList').addEventListener('click', async e => {
  const b = e.target.closest('[data-del]'); if (!b) return;
  if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Confirmer la suppression'; return; }
  try { await api('diag_delete', {id: +b.dataset.del}); toast('Diagnostic supprimé.'); drawDash(); } catch (err) { toast(err.message); }
});

/* ---------------------------------------------------------------- paramétrage */
const NEW = {p: null, mode: 's', fils: [{fil: '', spe: ''}]};
function drawNew() {
  show('vNew', 'nouveau');
  $('iNom').value = $('iNom').value || ME.entreprise || '';
  if (!$('iPays').value && ME.pays) $('iPays').value = ME.pays;
  drawCards(); drawSpe(); drawCount();
}
function drawCards() {
  $('cards').innerHTML = Object.entries(REF.profils).map(([k, v]) => '<button type="button" class="pc" data-p="' + k + '" aria-pressed="' + (NEW.p === k) + '"><span class="ab">' + v.ab + '</span><h3>' + esc(v.n) + '</h3><small>' + esc(v.d) + '</small></button>').join('');
}
$('cards').addEventListener('click', e => { const b = e.target.closest('.pc'); if (!b) return; NEW.p = b.dataset.p; drawCards(); drawCount(); });
const helper = () => {
  const a = $('hEff').value, c = $('hCa').value;
  if (a === '' || c === '') return $('hOut').classList.add('hidden');
  NEW.p = ['m', 't', 'p'][Math.max(+a, +c)];
  msg($('hOut'), 'Taille suggérée : ' + REF.profils[NEW.p].n + '. Nous l\'avons sélectionnée pour vous, vous pouvez la modifier.');
  drawCards(); drawCount();
};
$('hEff').onchange = helper; $('hCa').onchange = helper;
const MAXF = () => REF.max_filieres || 5;
function drawSpe() {
  const autre = NEW.fils.some(x => x.fil === 'AUT');
  $('nFils').innerHTML = NEW.fils.map((x, i) => {
    const f = FIL(x.fil);
    return '<div class="frow" data-i="' + i + '"><span class="fnum">' + (i + 1) + '</span>' +
      '<label class="f">Filière<select data-k="fil" aria-label="Filière ' + (i + 1) + '"><option value="">Choisir</option>' + REF.filieres.filter(o => o.k !== 'AUT' || NEW.fils.length === 1).map(o => '<option value="' + o.k + '"' + (o.k === x.fil ? ' selected' : '') + '>' + esc(o.n) + '</option>').join('') + '</select></label>' +
      '<label class="f' + (f && f.spe.length ? '' : ' hidden') + '">Spéculation<select data-k="spe" aria-label="Spéculation ' + (i + 1) + '"><option value="">Choisir</option>' + (f ? f.spe.map(s => '<option value="' + s[0] + '"' + (s[0] === x.spe ? ' selected' : '') + (NEW.fils.some((y, j) => j !== i && y.fil === x.fil && y.spe === s[0]) ? ' disabled' : '') + '>' + esc(s[1]) + '</option>').join('') : '') + '</select></label>' +
      (NEW.fils.length > 1 ? '<button type="button" class="btn sm ghost" data-del="' + i + '" aria-label="Retirer la filière ' + (i + 1) + '">Retirer</button>' : '') + '</div>';
  }).join('');
  $('nAdd').classList.toggle('hidden', autre || NEW.fils.length >= MAXF());
  $('nAdd').textContent = 'Ajouter une filière (' + NEW.fils.length + ' sur ' + MAXF() + ')';
  $('nFilNote').textContent = autre ? 'Pour une activité hors agriculture, seules les huit fonctions de gestion sont évaluées.'
    : 'Vous pouvez déclarer jusqu\'à ' + MAXF() + ' filières ou spéculations, par exemple oignon et tomate en horticulture, plus des poules pondeuses. Chaque filière ajoute son propre module technique.';
}
$('nFils').addEventListener('change', e => {
  const r = e.target.closest('.frow'); if (!r) return; const i = +r.dataset.i;
  if (e.target.dataset.k === 'fil') { NEW.fils[i] = {fil: e.target.value, spe: ''}; } else NEW.fils[i].spe = e.target.value;
  drawSpe(); drawCount();
});
$('nFils').addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; NEW.fils.splice(+b.dataset.del, 1); drawSpe(); drawCount(); });
$('nAdd').onclick = () => { if (NEW.fils.length < MAXF()) { NEW.fils.push({fil: '', spe: ''}); drawSpe(); drawCount(); const s = $('nFils').querySelectorAll('select[data-k=fil]'); s[s.length - 1].focus(); } };
document.querySelectorAll('input[name=mode]').forEach(r => r.addEventListener('change', () => { NEW.mode = r.value; drawCount(); }));
function filsOK() { return NEW.fils.length && NEW.fils.every(x => { const f = FIL(x.fil); return f && (!f.spe.length || x.spe); }); }
function ready() { return NEW.p && filsOK(); }
function drawCount() {
  $('nGo').disabled = !ready();
  if (!ready()) { $('nCount').innerHTML = !NEW.p ? 'Choisissez la taille de l\'entreprise.' : 'Complétez chaque ligne : filière et, pour une activité agricole, spéculation.'; return; }
  const list = sel(NEW.p, NEW.mode, NEW.fils), t = list.filter(q => q.f.startsWith('tech')).length, nf = new Set(NEW.fils.map(x => x.fil)).size;
  $('nCount').innerHTML = '<b>' + list.length + ' questions</b> pour une ' + esc(REF.profils[NEW.p].lab) + ' (' + esc(filsLabel(NEW.fils).toLowerCase()) + '), en diagnostic ' + (NEW.mode === 's' ? 'sommaire' : 'complet') +
    (t ? ', dont ' + t + ' sur la maîtrise technique' + (nf > 1 ? ', réparties en ' + nf + ' modules' : '') + '.' : '.') + ' Vous pourrez vous arrêter et reprendre plus tard.';
}
$('nGo').onclick = async () => {
  try {
    const j = await api('diag_create', {profil: NEW.p, formule: NEW.mode, filieres: NEW.fils,
      info: {nom: $('iNom').value, pays: $('iPays').value, region: $('iReg').value, age: $('iAge').value}});
    location.hash = '#q-' + j.id;
  } catch (err) { msg($('nOut'), err.message, true); }
};

/* ---------------------------------------------------------------- questionnaire */
async function openDiag(id, want) {
  const j = await api('diag_get', null, '&id=' + id);
  DIAG = j.diag;
  ST = {a: Object.assign({}, DIAG.answers || {}), e: Object.assign({}, DIAG.proofs || {}), step: +DIAG.step || 0};
  const mine = +DIAG.user_id === +ME.id;
  if (DIAG.status === 'termine' || !mine) { if (want !== 'bilan') history.replaceState(null, '', '#bilan-' + id); return drawRes(); }
  if (want === 'bilan') history.replaceState(null, '', '#q-' + id);
  ST.step = Math.min(ST.step, dimsOf(qsOf(DIAG)).length - 1);
  drawQuiz(); show('vQuiz');
}
function queueSave() {
  $('qSaved').textContent = 'Enregistrement…';
  clearTimeout(saveTimer); saveTimer = setTimeout(flush, 700);
}
async function flush() {
  if (!saveTimer || !DIAG) return; clearTimeout(saveTimer); saveTimer = null;
  try {
    await api('diag_save', {id: DIAG.id, answers: ST.a, proofs: ST.e, step: ST.step});
    $('qSaved').textContent = 'Réponses enregistrées à ' + new Date().toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'});
  } catch (err) { $('qSaved').textContent = 'Non enregistré : ' + err.message; }
}
window.addEventListener('beforeunload', () => { if (saveTimer) navigator.sendBeacon && flush(); });
const pfHTML = q => {
  const a = ST.a[q.id];
  if (!(a >= 3)) return '<div id="pf' + q.id + '"></div>';
  const ok = !!ST.e[q.id];
  return '<div id="pf' + q.id + '"><label class="pf' + (ok ? '' : ' no') + '"><input type="checkbox" data-pf="' + q.id + '"' + (ok ? ' checked' : '') + '><span>Je peux le démontrer par une preuve écrite ou vérifiable.' + (ok ? '' : ' <b>Sans preuve, la note retenue sera 2.</b>') + '</span></label></div>';
};
function meta() {
  const list = qsOf(DIAG), done = list.filter(q => ST.a[q.id] !== undefined).length;
  $('qMeta').textContent = REF.profils[DIAG.profil].n + ' · ' + DIAG.filiere_label + ' · diagnostic ' + (DIAG.formule === 's' ? 'sommaire' : 'complet') + ' · ' + done + ' réponses sur ' + list.length;
  $('qBar').style.width = Math.round(done / list.length * 100) + '%';
}
function drawQuiz() {
  const list = qsOf(DIAG), ds = dimsOf(list), d = ds[ST.step], mine = list.filter(q => q.f === d.k);
  meta();
  $('qSteps').innerHTML = ds.map((x, i) => { const ok = list.filter(q => q.f === x.k).every(q => ST.a[q.id] !== undefined); return '<button type="button" data-i="' + i + '" class="' + (i === ST.step ? 'on' : '') + (ok ? ' ok' : '') + '">' + (i + 1) + '. ' + esc(x.s) + '</button>'; }).join('');
  $('qTitle').textContent = 'Étape ' + (ST.step + 1) + ' sur ' + ds.length + ' · ' + d.n;
  $('qDesc').textContent = d.tech ? 'Pratiques de production : ' + filsLabel(filsOf(DIAG).filter(x => 'tech:' + x.fil === d.k)) + '.' : d.c;
  $('qEv').textContent = 'Exemples de preuves : ' + REF.preuves[rkey(d.k)] + '.';
  const opts = REF.echelle.concat([['na', 'NA', 'Non applicable']]);
  $('qList').innerHTML = mine.map((q, i) => '<fieldset class="q" id="q' + q.id + '"><legend class="hidden">Question ' + (i + 1) + '</legend><p class="qt"><em>' + (i + 1) + '.</em>' + esc(q.t) + '</p>' +
    (q.rep ? '<div class="rep"><span><b>Niveau 1 :</b> ' + esc(q.rep[0]) + '</span><span><b>Niveau 3 :</b> ' + esc(q.rep[1]) + '</span><span><b>Niveau 5 :</b> ' + esc(q.rep[2]) + '</span></div>' : '') +
    '<div class="chs">' + opts.map(o => '<label class="ch' + (o[0] === 'na' ? ' na' : '') + '" title="' + esc(o[2]) + '"><input type="radio" name="r' + q.id + '" value="' + o[0] + '"' + (String(ST.a[q.id]) === o[0] ? ' checked' : '') + '><span><b>' + (o[0] === 'na' ? 'NA' : o[0] + ' · ' + esc(o[1])) + '</b><small>' + esc(o[2]) + '</small></span></label>').join('') + '</div>' + pfHTML(q) + '</fieldset>').join('');
  $('prev').disabled = ST.step === 0;
  $('next').textContent = ST.step === ds.length - 1 ? 'Valider et voir mon bilan' : 'Étape suivante';
  $('qWarn').classList.add('hidden');
}
$('qList').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.pf !== undefined) {
    const id = t.dataset.pf; ST.e[id] = t.checked; if (!t.checked) delete ST.e[id];
    $('pf' + id).outerHTML = pfHTML(qsOf(DIAG).find(q => q.id === id)); queueSave(); return;
  }
  if (t.type !== 'radio') return;
  const id = t.name.slice(1); ST.a[id] = t.value === 'na' ? 'na' : +t.value;
  $('q' + id).classList.remove('miss');
  $('pf' + id).outerHTML = pfHTML(qsOf(DIAG).find(q => q.id === id));
  meta(); queueSave();
});
$('qSteps').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ST.step = +b.dataset.i; queueSave(); drawQuiz(); window.scrollTo({top: 0}); });
$('prev').onclick = () => { if (ST.step > 0) { ST.step--; queueSave(); drawQuiz(); window.scrollTo({top: 0}); } };
$('next').onclick = async () => {
  const list = qsOf(DIAG), ds = dimsOf(list), d = ds[ST.step];
  const miss = list.filter(q => q.f === d.k && ST.a[q.id] === undefined);
  if (miss.length) { miss.forEach(q => $('q' + q.id).classList.add('miss')); $('qWarn').classList.remove('hidden'); $('q' + miss[0].id).scrollIntoView({behavior: 'smooth', block: 'center'}); return; }
  if (ST.step < ds.length - 1) { ST.step++; queueSave(); drawQuiz(); window.scrollTo({top: 0}); return; }
  const all = list.filter(q => ST.a[q.id] === undefined);
  if (all.length) { ST.step = ds.findIndex(x => x.k === all[0].f); drawQuiz(); $('qWarn').classList.remove('hidden'); return; }
  saveTimer = saveTimer || 1; await flush();
  try { await api('diag_submit', {id: DIAG.id}); toast('Diagnostic validé.'); location.hash = '#bilan-' + DIAG.id; }
  catch (err) { msg($('qWarn'), err.message, true); }
};

/* ---------------------------------------------------------------- bilan */
let RES = [];
const col = m => m < 2.5 ? '#c10007' : m < 3.5 ? '#978360' : '#007a55';
const rk = x => x.m < 2.5 ? 'lo' : x.m < 3.5 ? 'mi' : 'hi';
function compute() {
  const list = qsOf(DIAG);
  return dimsOf(list).map(d => {
    const a = list.filter(q => q.f === d.k && ST.a[q.id] !== 'na' && ST.a[q.id] !== undefined);
    if (!a.length) return null;
    const m = a.reduce((s, q) => s + eff(q, ST.a, ST.e), 0) / a.length, md = a.reduce((s, q) => s + ST.a[q.id], 0) / a.length;
    return {...d, m, md};
  }).filter(Boolean);
}
function drawRes() {
  show('vRes', ''); RES = compute();
  const mine = +DIAG.user_id === +ME.id;
  const g = globalOf(RES), lv = REF.niveaux.filter(l => g >= l[0]).pop();
  $('rTitle').textContent = 'Bilan de ' + (DIAG.info?.nom || 'votre entreprise');
  $('rMeta').textContent = [REF.profils[DIAG.profil].n, DIAG.filiere_label, 'Diagnostic ' + (DIAG.formule === 's' ? 'sommaire' : 'complet'), DIAG.info?.pays, DIAG.submitted_at ? 'validé le ' + dt(DIAG.submitted_at) : '',
    !mine && DIAG.prenom !== undefined ? '' : ''].filter(Boolean).join(' · ');
  $('rScore').innerHTML = f1(g) + '<small> / 5</small>'; $('rLvl').textContent = lv[1]; $('rTxt').textContent = lv[2];
  $('rBars').innerHTML = RES.map(x => '<div class="bar"><span>' + esc(x.n) + '</span><div class="t"><i style="width:' + (x.m / 5 * 100) + '%;background:' + col(x.m) + '"></i></div><b>' + f1(x.m) + ' / 5</b></div>').join('');
  const sorted = [...RES].sort((a, b) => a.m - b.m), top = [...RES].sort((a, b) => b.m - a.m).slice(0, 2), pr = sorted.slice(0, 3);
  $('rStr').innerHTML = top.map(x => '<p><b>' + esc(x.n) + ' (' + f1(x.m) + ' / 5)</b><br>' + (x.m >= 3.5 ? REF.reco[rkey(x.k)].hi : x.m >= 2.5 ? REF.reco[rkey(x.k)].mi : 'C\'est votre fonction la mieux tenue, même si elle reste à renforcer.') + '</p>').join('');
  $('rProf').textContent = REF.profil_txt[DIAG.profil];
  $('rPrio').innerHTML = pr.map((x, i) => '<div class="prio"><h3>' + (i + 1) + '. ' + esc(x.n) + ' · ' + f1(x.m) + ' / 5' + (x.md - x.m > .05 ? '<span class="cap">déclaré ' + f1(x.md) + ', plafonné faute de preuves</span>' : '') + '</h3><p>' + esc(REF.reco[rkey(x.k)][rk(x)]) + '</p><p class="of">' + esc(REF.reco[rkey(x.k)].of) + '</p></div>').join('');
  $('rPlan').innerHTML = pr.map((x, i) => '<li><b>' + ['Dans les 30 jours', 'Entre 30 et 60 jours', 'Entre 60 et 90 jours'][i] + ' :</b> ' + esc(REF.reco[rkey(x.k)].a) + '</li>').join('');
  const cp = qsOf(DIAG).filter(q => ST.a[q.id] >= 3 && !ST.e[q.id]);
  $('capBox').classList.toggle('hidden', !cp.length);
  $('capTxt').textContent = cp.length + (cp.length > 1 ? ' pratiques ont été déclarées' : ' pratique a été déclarée') + ' au niveau 3 ou plus sans preuve, et retenue' + (cp.length > 1 ? 's' : '') + ' à 2. C\'est le gain le plus rapide : rassembler les documents qui démontrent ce que vous faites déjà relève votre score sans rien changer à l\'activité.';
  $('capList').innerHTML = cp.map(q => '<li>' + esc(q.t) + ' <span class="note">(déclaré ' + ST.a[q.id] + ', retenu 2)</span></li>').join('');
  $('edit').classList.toggle('hidden', !mine);
  $('toBp').classList.toggle('hidden', !mine);
  $('ctaBox').classList.toggle('hidden', !mine);
  $('cTel').value = DIAG.contact_tel || ME.tel || '';
  $('cMsg').value = DIAG.contact_msg || '';
  if (+DIAG.contact_requested) msg($('cOut'), 'Votre demande a été transmise le ' + dt(DIAG.contact_at) + '. Un consultant Cogesto vous recontactera.'); else $('cOut').classList.add('hidden');
  drawRadar();
  window.COGESTO_BILAN = bilanData(g, lv, top, pr, cp);
}
function bilanData(g, lv, top, pr, cp) {
  const list = qsOf(DIAG), LAB = n => REF.echelle[n - 1][1], i = DIAG.info || {};
  const owner = +DIAG.user_id === +ME.id ? ME : {prenom: DIAG.prenom || '', nom: DIAG.nom || '', email: DIAG.email || '', tel: DIAG.tel || ''};
  const lvlOf = m => m < 2.5 ? 'Fondations à poser' : m < 3.5 ? 'En construction' : 'Point d\'appui';
  return {
    id: DIAG.id, entreprise: i.nom || 'Entreprise', titre: $('rTitle').textContent,
    profil: REF.profils[DIAG.profil].n, filiere: DIAG.filiere_label, formule: DIAG.formule === 's' ? 'Diagnostic sommaire' : 'Diagnostic complet',
    pays: i.pays || '', region: i.region || '', date: DIAG.submitted_at ? dt(DIAG.submitted_at) : dt(new Date().toISOString().slice(0, 19).replace('T', ' ')),
    repondant: ((owner.prenom || '') + ' ' + (owner.nom || '')).trim(), contact: [owner.tel, owner.email].filter(Boolean).join(' · '),
    g, gTxt: f1(g), niveau: lv[1], niveauTxt: lv[2], profilTxt: REF.profil_txt[DIAG.profil],
    echelle: REF.echelle.map(x => x[0] + ' ' + x[1] + ' : ' + x[2]),
    fonctions: RES.map(x => ({n: x.n, s: x.s, m: x.m, md: x.md, mTxt: f1(x.m), mdTxt: f1(x.md), lvl: lvlOf(x.m), cap: x.md - x.m > .05})),
    appuis: top.map(x => ({n: x.n, mTxt: f1(x.m), txt: x.m >= 3.5 ? REF.reco[rkey(x.k)].hi : x.m >= 2.5 ? REF.reco[rkey(x.k)].mi : 'C\'est la fonction la mieux tenue, même si elle reste à renforcer.'})),
    prio: pr.map(x => ({n: x.n, mTxt: f1(x.m), mdTxt: f1(x.md), cap: x.md - x.m > .05, txt: REF.reco[rkey(x.k)][rk(x)], of: REF.reco[rkey(x.k)].of})),
    plan: pr.map((x, k) => ({quand: ['Dans les 30 jours', 'Entre 30 et 60 jours', 'Entre 60 et 90 jours'][k], action: REF.reco[rkey(x.k)].a})),
    sansPreuve: cp.map(q => ({t: q.t, a: ST.a[q.id]})),
    reponses: list.map(q => {
      const a = ST.a[q.id], na = a === 'na';
      return {fonction: fnOf(q.f).s, question: q.t, note: na ? 'NA' : a, label: na ? 'Non applicable' : LAB(a),
        preuve: na || a < 3 ? '' : ST.e[q.id] ? 'Oui' : 'Non', retenue: na ? 'NA' : eff(q, ST.a, ST.e)};
    })
  };
}
const radar = $('radar');
function drawRadar() {
  if (!RES.length || $('vRes').classList.contains('hidden')) return;
  const W = radar.clientWidth, H = radar.clientHeight; if (!W || !H) return;
  const small = W < 520, cx = W / 2, cy = H / 2, r = Math.min(W, H) / 2 - (small ? 46 : 74), n = RES.length;
  const pt = (i, f) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * r * f, cy + Math.sin(a) * r * f]; };
  let s = '';
  for (const f of [.2, .4, .6, .8, 1]) s += '<polygon points="' + RES.map((_, i) => pt(i, f).join(',')).join(' ') + '" fill="none" stroke="var(--line)" stroke-width="1"/>';
  RES.forEach((_, i) => { const p = pt(i, 1); s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="var(--line)"/>'; });
  s += '<polygon points="' + RES.map((x, i) => pt(i, x.m / 5).join(',')).join(' ') + '" fill="color-mix(in srgb,#978360 32%,transparent)" stroke="#978360" stroke-width="2.5"/>';
  RES.forEach((x, i) => {
    const p = pt(i, x.m / 5); s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="var(--sel)"/>';
    const l = pt(i, 1.13), anc = Math.abs(l[0] - cx) < 8 ? 'middle' : l[0] > cx ? 'start' : 'end';
    s += '<text x="' + l[0] + '" y="' + (l[1] + 4) + '" text-anchor="' + anc + '" font-size="' + (small ? 12 : 13) + '" fill="var(--ink)" font-family="Inter">' + esc(x.s) + (small ? '' : ' · ' + f1(x.m)) + '</text>';
  });
  radar.innerHTML = s;
}
new ResizeObserver(drawRadar).observe(radar);
function report() {
  const list = qsOf(DIAG), LAB = n => REF.echelle[n - 1][1];
  return ['AUTO-DIAGNOSTIC COGESTO CONSULTING', $('rTitle').textContent, $('rMeta').textContent, '',
    'Échelle : 1 Inexistant, 2 Embryonnaire, 3 Partiel, 4 Maîtrisé, 5 Optimisé, NA non applicable. Notation sur preuves : une pratique déclarée mais non démontrée est retenue au plus à 2.', '',
    'Note globale retenue : ' + $('rScore').textContent + ' (' + $('rLvl').textContent + ')', '',
    'Notes par fonction (retenue / déclarée) :', ...RES.map(x => '- ' + x.n + ' : ' + f1(x.m) + ' / 5 (déclarée ' + f1(x.md) + ')'), '',
    'Chantiers prioritaires :', ...[...RES].sort((a, b) => a.m - b.m).slice(0, 3).map((x, i) => (i + 1) + '. ' + x.n + ' (' + f1(x.m) + ' / 5)'), '',
    'Détail des réponses :', ...list.map(q => '[' + fnOf(q.f).s + '] ' + q.t + ' -> ' + (ST.a[q.id] === 'na' ? 'NA' : ST.a[q.id] + ' ' + LAB(ST.a[q.id]) + (ST.a[q.id] >= 3 ? (ST.e[q.id] ? ' (preuve disponible)' : ' (sans preuve, retenu 2)') : '')))].join('\n');
}
$('copy').onclick = async () => {
  const t = report(), ok = window.COPY_TEXT ? await window.COPY_TEXT(t) : await navigator.clipboard.writeText(t).then(() => true, () => false);
  if (ok) msg($('copyMsg'), 'Rapport copié. Vous pouvez le coller dans un e-mail ou un document.');
  else { msg($('copyMsg'), 'La copie est bloquée sur ce navigateur : le rapport est enregistré en fichier texte.'); if (window.SAVE_FILE) window.SAVE_FILE('bilan-autodiagnostic-' + (DIAG && DIAG.id || '') + '.txt', new Blob([t], {type: 'text/plain'})); }
};
$('print').onclick = () => {
  const pdf = () => { const b = document.querySelector('[data-exp="pdf"]'); if (b) b.click(); };
  if (window.SMART_PRINT) window.SMART_PRINT(pdf); else { try { window.print(); } catch (e) {} }
};
$('edit').onclick = async () => { try { await api('diag_reopen', {id: DIAG.id}); location.hash = '#q-' + DIAG.id; } catch (err) { toast(err.message); } };
$('toBp').onclick = async () => {
  const i = DIAG.info || {}, lieu = [i.region, i.pays].filter(Boolean).join(', ');
  const s = {nom: i.nom || ME.entreprise || '', promoteur: ((ME.prenom || '') + ' ' + (ME.nom || '')).trim() + (ME.fonction ? ', ' + ME.fonction : ''),
    contact: [ME.tel, ME.email].filter(Boolean).join(' · '), lieu,
    appui: 'Auto-diagnostic Cogesto n° ' + DIAG.id + ' : score ' + f1(globalOf(RES)) + ' / 5. Chantiers prioritaires : ' +
      [...RES].sort((a, b) => a.m - b.m).slice(0, 3).map(x => x.s.toLowerCase()).join(', ') + '.'};
  try {
    const r = await bp('plan_create', {titre: 'Business plan – ' + (s.nom || 'mon entreprise'), diag_id: DIAG.id, data: {s, fin: {}}});
    location.href = '/espace-client/business-plan#plan-' + r.id;
  } catch (err) { toast(err.message); }
};
$('cForm').addEventListener('submit', async e => {
  e.preventDefault();
  try { await api('contact_request', {id: DIAG.id, tel: $('cTel').value, message: $('cMsg').value}); DIAG.contact_requested = 1; DIAG.contact_at = new Date().toISOString().slice(0, 19).replace('T', ' ');
    msg($('cOut'), 'Merci. Votre demande et votre bilan ont été transmis à Cogesto Consulting. Un consultant vous recontactera.'); }
  catch (err) { msg($('cOut'), err.message, true); }
});

/* ---------------------------------------------------------------- mon compte */
function drawAccount() {
  show('vAcc', 'compte');
  $('aPre').value = ME.prenom; $('aNom').value = ME.nom; $('aMail').value = ME.email; $('aTel').value = ME.tel;
  $('aFct').value = ME.fonction; $('aEnt').value = ME.entreprise; $('aPays').value = ME.pays;
}
$('fProf').addEventListener('submit', async e => {
  e.preventDefault();
  try { const j = await api('profile_update', {prenom: $('aPre').value, nom: $('aNom').value, tel: $('aTel').value, fonction: $('aFct').value, entreprise: $('aEnt').value, pays: $('aPays').value});
    ME = j.user; drawMenu(); msg($('aOut'), 'Vos informations sont enregistrées.'); } catch (err) { msg($('aOut'), err.message, true); }
});
$('fPw').addEventListener('submit', async e => {
  e.preventDefault();
  if ($('pNew').value !== $('pNew2').value) return msg($('pOut'), 'Les deux mots de passe ne correspondent pas.', true);
  try { await api('password_change', {old: $('pOld').value, new: $('pNew').value}); ME.must_change = 0; e.target.reset(); msg($('pOut'), 'Votre mot de passe est changé.'); }
  catch (err) { msg($('pOut'), err.message, true); }
});

/* ---------------------------------------------------------------- administration */
async function drawAdmin() {
  show('vAdm', 'admin');
  const [s, d, u, b] = await Promise.all([api('admin_stats'), api('admin_diags'), api('admin_users'), bp('stats').catch(() => null)]);
  ADM = {d: d.items, u: u.items};
  $('kpis').innerHTML = [[s.users, 'bénéficiaires inscrits'], [s.diags, 'diagnostics commencés'], [s.done, 'diagnostics validés'],
    [s.done ? f1(s.avg) + ' / 5' : '—', 'score moyen'], [s.contacts, 'demandes d\'échange']].concat(b ? [[b.plans, 'business plans'], [(b.statuts.soumis || 0) + (b.statuts.en_revue || 0), 'business plans à traiter']] : []).map(k => '<div class="kpi"><b>' + k[0] + '</b><span>' + k[1] + '</span></div>').join('');
  drawAdmD(); drawAdmU();
}
function drawAdmD() {
  const q = $('fQ').value.toLowerCase(), st = $('fSt').value, fil = $('fFil').value, spe = $('fSpe').value, pro = $('fPro').value, ct = $('fCt').value;
  const rows = ADM.d.filter(d => (!st || d.status === st) && (!fil || filsOf(d).some(x => x.fil === fil)) && (!spe || filsOf(d).some(x => x.spe === spe)) && (!pro || d.profil === pro) && (!ct || +d.contact_requested)
    && (!q || [d.prenom, d.nom, d.email, d.info?.nom, d.entreprise].join(' ').toLowerCase().includes(q)));
  $('tbD').innerHTML = '<thead><tr><th>N°</th><th>Bénéficiaire</th><th>Entreprise</th><th>Taille</th><th>Filière</th><th>Formule</th><th>Statut</th><th>Score</th><th>Échange</th><th></th></tr></thead><tbody>' +
    (rows.map(d => '<tr><td class="num">' + d.id + '</td><td>' + esc(d.prenom + ' ' + d.nom) + '<br><span class="note">' + esc(d.email) + ' · ' + esc(d.tel) + '</span></td><td>' + esc(d.info?.nom || d.entreprise) + '<br><span class="note">' + esc(d.info?.pays || '') + '</span></td><td>' + REF.profils[d.profil].ab +
      '</td><td>' + esc(d.filiere_label) + '</td><td>' + (d.formule === 's' ? 'Sommaire' : 'Complet') + '</td><td>' + (d.status === 'termine' ? 'Validé le ' + dt(d.submitted_at) : 'En cours') + '</td><td class="num">' + (d.score !== null ? f1(d.score) + ' / 5<br><span class="note">' + esc(d.niveau) + '</span>' : '') +
      '</td><td>' + (+d.contact_requested ? 'Oui, le ' + dt(d.contact_at) : '') + '</td><td>' + (d.status === 'termine' ? '<a class="btn sm ghost" href="#bilan-' + d.id + '">Voir</a>' : '') + '</td></tr>').join('') || '<tr><td colspan="10" class="note">Aucun diagnostic ne correspond.</td></tr>') + '</tbody>';
}
function drawAdmU() {
  const q = $('uQ').value.toLowerCase();
  const rows = ADM.u.filter(u => !q || [u.prenom, u.nom, u.email, u.entreprise].join(' ').toLowerCase().includes(q));
  $('tbU').innerHTML = '<thead><tr><th>Bénéficiaire</th><th>Téléphone</th><th>Entreprise</th><th>Pays</th><th>Inscrit le</th><th>Dernière connexion</th><th>Diagnostics</th><th>Compte</th><th></th></tr></thead><tbody>' +
    rows.map(u => '<tr><td>' + esc(u.prenom + ' ' + u.nom) + (u.role === 'admin' ? ' <span class="badge">admin</span>' : '') + '<br><span class="note">' + esc(u.email) + '</span></td><td>' + esc(u.tel) + '</td><td>' + esc(u.entreprise) + '</td><td>' + esc(u.pays) +
      '</td><td>' + dt(u.created_at) + '</td><td>' + dt(u.last_login) + '</td><td class="num">' + u.nb + '</td><td>' + (+u.actif ? 'Actif' : 'Désactivé') + '</td><td><div class="row">' +
      (u.role === 'admin' ? '' : '<button class="btn sm ghost" data-reset="' + u.id + '">Mot de passe provisoire</button><button class="btn sm danger" data-toggle="' + u.id + '">' + (+u.actif ? 'Désactiver' : 'Réactiver') + '</button>') + '</div></td></tr>').join('') + '</tbody>';
}
['fQ', 'fSt', 'fSpe', 'fPro', 'fCt'].forEach(id => $(id).addEventListener('input', drawAdmD));
$('fFil').addEventListener('input', () => {
  const f = FIL($('fFil').value);
  $('fSpe').innerHTML = '<option value="">Toutes les spéculations</option>' + (f ? f.spe.map(x => '<option value="' + x[0] + '">' + esc(x[1]) + '</option>').join('') : '');
  drawAdmD();
});
$('uQ').addEventListener('input', drawAdmU);
$('tD').onclick = () => { $('tD').classList.add('on'); $('tU').classList.remove('on'); $('admD').classList.remove('hidden'); $('admU').classList.add('hidden'); };
$('tU').onclick = () => { $('tU').classList.add('on'); $('tD').classList.remove('on'); $('admU').classList.remove('hidden'); $('admD').classList.add('hidden'); };
$('tbU').addEventListener('click', async e => {
  const r = e.target.closest('[data-reset]'), t = e.target.closest('[data-toggle]');
  try {
    if (r) { const j = await api('admin_reset_pw', {id: +r.dataset.reset}); const u = ADM.u.find(x => +x.id === +r.dataset.reset);
      msg($('uOut'), 'Mot de passe provisoire de ' + u.prenom + ' ' + u.nom + ' : ' + j.password + '. Transmettez-le au bénéficiaire ; il lui sera demandé d\'en choisir un nouveau.'); $('uOut').scrollIntoView({block: 'center'}); }
    if (t) { await api('admin_user_toggle', {id: +t.dataset.toggle}); drawAdmin(); }
  } catch (err) { msg($('uOut'), err.message, true); }
});

/* ---------------------------------------------------------------- démarrage */
(async () => {
  try {
    const [ref, me] = await Promise.all([fetch('/espace-client-app/assets/referentiel.json').then(r => r.json()), api('me')]);
    REF = ref; ME = me.user; CSRF = me.csrf;
    if (me.site) { $('siteLink').href = me.site; $('wm').href = me.site; }
  } catch (e) { document.querySelector('main').innerHTML = '<section class="band"><div class="wrap"><p class="msg err">La plateforme ne répond pas. Réessayez dans quelques instants.</p></div></section>'; return; }
  const opts = '<option value="">Choisir</option>' + PAYS.map(p => '<option>' + esc(p) + '</option>').join('');
  ['rPays', 'iPays', 'aPays'].forEach(id => $(id).innerHTML = opts);
  $('fFil').innerHTML = '<option value="">Toutes les filières</option>' + REF.filieres.map(f => '<option value="' + f.k + '">' + esc(f.n) + '</option>').join('');
  $('fPro').innerHTML = '<option value="">Toutes les tailles</option>' + Object.entries(REF.profils).map(([k, v]) => '<option value="' + k + '">' + v.ab + '</option>').join('');
  $('leg').innerHTML = REF.echelle.map(x => '<div><b>' + x[0] + ' · ' + esc(x[1]) + '</b>' + esc(x[2]) + '</div>').join('') + '<div><b>NA · Non applicable</b>La pratique ne concerne pas votre activité</div>';
  drawMenu(); route();
})();
}
