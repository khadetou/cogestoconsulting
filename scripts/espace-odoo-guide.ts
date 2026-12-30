/**
 * Guided FSRP forms (TPE and PME), added to the generated plan editor.
 *
 * A plan is "guided" when its figures carry the marker `fin.guide = "FSRP"`,
 * which the two Odoo models set, and its format is an FSRP one. In that case:
 *   - the questions of `business-plan/questions.js` show beside the answer
 *     boxes and are never stored in the plan nor printed;
 *   - the document prints every answer and leaves out what was not answered;
 *   - progress counts only what the form asks.
 * Every other plan keeps the exact behaviour it had before.
 */
export function swap(js: string, find: string, replace: string) {
  const count = js.split(find).length - 1
  if (count !== 1)
    throw new Error(
      `Plan editor patch: expected 1 match, found ${count}: ${find}`
    )
  return js.replace(find, () => replace)
}

const HELPERS = String.raw`
/* ---------- Formulaires FSRP guidés (TPE et PME) : questions à côté des cases, réponses seules dans le document ---------- */
const guided=()=>!!(P&&P.fin&&P.fin.guide=="FSRP"&&window.BP_GUIDES&&isFSRP());
const guide=()=>window.BP_GUIDES[fmtOf()==FMT_FP?"tpe":"pme"];
/* Chiffres du document : les lignes proposées par le modèle et restées à zéro ne sont pas imprimées */
function docFin(){
 if(!guided())return P.fin;
 const m=r=>num(r.m)!=0;
 return Object.assign({},P.fin,{inv:P.fin.inv.filter(m),ext:P.fin.ext.filter(m),pers:P.fin.pers.filter(r=>String(r.l||"").trim()||num(r.s))});
}
function guideIntro(){
 const g=guide();
 return '<div class="guide"><h3>Est-ce le bon modèle&nbsp;? ('+GUICHET[fmtOf()]+')</h3><p>'+esc(g.regle)+'</p><h3>Comment remplir ce dossier</h3><ul>'+g.how.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul></div>';
}
function guideField(x){
 const [id,l,t]=x,q=t=="area"&&guide().f[id];if(!q)return "";
 return '<div class="f full ask"><label for="f_'+id+'">'+l+'</label><div class="askrow"><div class="q" id="q_'+id+'"><ul>'+q.q.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul>'+(q.ex?'<p><b>Exemple :</b> '+esc(q.ex)+'</p>':"")+'</div><textarea id="f_'+id+'" data-s="'+id+'" rows="5" aria-describedby="q_'+id+'" placeholder="Votre réponse">'+esc(P.s[id]||"")+'</textarea></div></div>';
}
function guidePc(s){
 const filled=k=>String(P.s[k]||"").trim();
 if(s.id=="finances"){const f=docFin(),k=[f.inv.length,num(f.ca1),f.ext.length,f.pers.length,num(f.apport)+num(f.emp)+num(f.subv)];return Math.round(k.filter(Boolean).length/k.length*100)}
 const L=(s.f||[]).filter(x=>x[2]!="area"||guide().f[x[0]]);
 return L.length?Math.round(L.filter(x=>filled(x[0])).length/L.length*100):null;
}
/* Partie du document où ranger une réponse que le canevas ne reprend pas de lui-même */
const GUIDE_PLACE={
 tpe:{projet:1,offre:2,marche:2,commercial:2,operations:3,equipe:3,juridique:1,risques:2,fsrp1:1,fsrp2:2,synthese:1,demande:4,emplois:3,fournisseurs:3,produitsTransf:3,moyensActuels:3,moyensNouveaux:3,calendrier:3,cadreSuivi:3},
 pme:{projet:2,offre:4,marche:4,commercial:4,operations:5,equipe:5,juridique:2,risques:6,fsrp1:3,fsrp2:4,synthese:1,existants:5,docsAdmin:2}
};
const GUIDE_COLS={existants:["Désignation","Quantité","Valeur estimée (FCFA)"],calendrier:["Activité","Début","Fin","Responsable"],cadreSuivi:["Résultat attendu","Indicateur","Situation de départ","Cible","Source de vérification"],mix:["Segment de clientèle","Produit proposé","Prix","Lieu de distribution","Communication"],planMkt:["Type d'action","Période","Coût (FCFA)"]};
function guideBlock(k,l,v){
 if(k.startsWith("s_")){const r=fieldDef("r_"+k.slice(2));l="Réponse aux "+(r?r[1].charAt(0).toLowerCase()+r[1].slice(1):"risques")}
 const h='<h4>'+l.replace(/ \(tableau \d\)/,"")+'</h4>',c=GUIDE_COLS[k];
 if(!c||!v.includes(";"))return h+'<p>'+esc(v)+'</p>';
 return h+'<div class="scroll"><table><thead><tr>'+c.map(x=>'<th>'+x+'</th>').join("")+'</tr></thead><tbody>'+v.split(/\n+/).map(r=>r.trim()).filter(Boolean).map(r=>r.split(";").map(x=>x.trim())).map(r=>'<tr>'+c.map((_,i)=>'<td>'+esc(i==c.length-1?r.slice(i).join(" ; "):r[i]||"")+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
}
function guidedDoc(){
 const real=P.s,A=[];
 SECTIONS.forEach(sec=>(sec.f||[]).forEach(x=>{const v=String(real[x[0]]||"").trim();if(v&&x[0]!="format")A.push({k:x[0],l:x[1],area:x[2]=="area",v,sec:sec.id})}));
 /* 1. Réponses que le canevas laisserait de côté : on le remplit avec des repères et on regarde lesquels manquent */
 const marks={format:real.format};A.forEach((a,i)=>{marks[a.k]="QZ"+i+"ZQ"});
 let probe;try{P.s=marks;probe=canevasFSRP()}finally{P.s=real}
 const rest=A.filter((a,i)=>!probe.includes("QZ"+i+"ZQ"));
 const box=document.createElement("div");box.innerHTML=canevasFSRP();
 const heads=()=>[...box.children].filter(e=>e.tagName=="H2");
 const small=rest.filter(a=>!a.area),body=box.querySelector("table.fiche tbody");
 if(small.length&&body){
  const at=[...body.rows].find(r=>r.cells[0].textContent=="Catégorie de promoteur")||null;
  small.forEach(a=>{const tr=document.createElement("tr");tr.innerHTML='<td class="ref">'+a.l+'</td><td>'+esc(a.v)+'</td>';body.insertBefore(tr,at)});
 }
 const place=GUIDE_PLACE[fmtOf()==FMT_FP?"tpe":"pme"];
 rest.filter(a=>a.area).forEach(a=>{
  const n=heads()[(place[a.k]??place[a.sec])+1]||box.querySelector(":scope>.foot"),t=document.createElement("div");
  t.innerHTML=guideBlock(a.k,a.l,a.v);
  let at=n;if(n&&fmtOf()==FMT_FP){const d=[...box.querySelectorAll("h4")].find(e=>e.textContent=="Décision du comité de sélection");if(d&&d.nextElementSibling&&d.nextElementSibling.nextElementSibling===n)at=d}
  [...t.childNodes].forEach(e=>box.insertBefore(e,at));
 });
 trimDoc(box,real);
 return box.innerHTML;
}
/* Ce qui n'a pas de réponse n'est pas imprimé */
function trimDoc(box,real){
 const RES="Réservé au comité de sélection.";
 box.querySelectorAll("table.fiche tr").forEach(r=>{if(r.querySelector(".todo"))r.remove()});
 box.querySelectorAll("p.todo").forEach(p=>{if(p.textContent!=RES)p.remove()});
 const f=docFin();
 if(!f.inv.length&&!num(f.ca1))box.querySelectorAll("table.fiche tr").forEach(r=>{if(/^Indicateurs (financiers|économiques)/.test(r.cells[0].textContent))r.remove()});
 const nil=t=>/^[\s–\-]*$/.test(t);
 box.querySelectorAll("table").forEach(t=>{
  const th=t.tHead?t.tHead.textContent:"";
  if(th.includes("Nature du risque"))[...t.tBodies[0].rows].forEach(r=>{if([...r.cells].slice(1).every(c=>nil(c.textContent)))r.remove();else [...r.cells].forEach(c=>{if(nil(c.textContent))c.textContent=""})});
  if(th.includes("Forces"))[...t.tBodies].forEach(b=>[...b.rows].forEach(r=>[...r.cells].forEach(c=>{if(nil(c.textContent))c.textContent=""})));
  const rows=[...t.tBodies].flatMap(b=>[...b.rows]);
  const empty=!rows.length||(th.includes("Forces")?rows.every(r=>nil(r.textContent)):rows.length==1&&rows[0].classList.contains("tot")&&[...rows[0].cells].slice(1).every(c=>/^[\s–0]*$/.test(c.textContent)));
  if(empty)(t.parentElement.classList.contains("scroll")?t.parentElement:t).remove();
 });
 const has=k=>String(real[k]||"").trim();
 [...box.querySelectorAll("p")].forEach(p=>{
  const t=p.textContent;
  if(t.startsWith("Début prévu : ")){
   const L=[has("dateDemarrage")&&"Début prévu : "+has("dateDemarrage")+".",has("dateFin")&&"Fin prévue : "+has("dateFin")+".",has("calendrier")&&"Le détail figure au tableau 1 (partie 5)."].filter(Boolean);
   if(L.length)p.textContent=L.join(" ");else p.remove();
  }
  else if(t=="Voir le tableau 2 (partie 5)."&&!has("cadreSuivi"))p.remove();
  else if(t.startsWith("Synthèse des risques")&&!(p.nextElementSibling&&p.nextElementSibling.matches(".scroll")))p.remove();
  else if(t.startsWith("Le budget détaillé figure")&&!f.inv.length)p.textContent="Le budget détaillé figure au plan financier (partie 7).";
 });
 [...box.querySelectorAll("h4")].reverse().forEach(h=>{const n=h.nextElementSibling;if(!/^4\.\d /.test(h.textContent)&&(!n||/^H[24]$/.test(n.tagName)||n.classList.contains("foot")))h.remove()});
}
/* Présentation PowerPoint : on reprend les réponses que ces formulaires demandent */
function guideSlides(){
 if(!guided())return P.s;
 const s=P.s,pick=(...k)=>k.map(x=>String(s[x]||"").trim()).find(Boolean)||"";
 return Object.assign({},s,{resume:pick("resume","activitesSP","activite"),probleme:pick("probleme","contexte"),valeur:pick("valeur","innovation","activitesSP"),cible:pick("cible","segments"),canaux:pick("canaux","prix","segments"),process:pick("process","mecanisme","local"),dirigeant:pick("dirigeant","experience")});
}
`

export function guideJs(source: string) {
  let js = source
  const on = (find: string, replace: string) => {
    js = swap(js, find, replace)
  }

  on("\nfunction syncSecs(){", `\n${HELPERS.trim()}\nfunction syncSecs(){`)

  // Form
  on(
    'function secPc(s){\n if(s.id=="finances")',
    'function secPc(s){\n if(guided())return guidePc(s);\n if(s.id=="finances")'
  )
  on(
    'const [id,l,t,h,full]=x,v=P.s[id]||"";let c;',
    'const ask=guided()?guideField(x):"";if(ask)return ask;\n const [id,l,t,h,full]=x,v=P.s[id]||"";let c;'
  )
  on(
    `h+='<div class="grid">'+s.f.map(field).join("")+'</div>';`,
    `if(s.id=="projet"&&guided())h+=guideIntro();
  h+='<div class="grid">'+s.f.map(field).join("")+'</div>';`
  )
  on(
    'if(t.dataset.s=="format"){syncSecs();renderSteps();',
    'if(t.dataset.s=="format"){syncSecs();renderSteps();if(P.fin.guide){render();const q=$("#f_format");if(q)q.focus()}'
  )
  on(
    `se déposent dans l\\'étape « Suivi du dossier ».</p><div class="sheet">`,
    `se déposent dans l\\'étape « Suivi du dossier ».</p>'+(guided()?'<p class="note">Ce document contient seulement vos réponses. Les rubriques sans réponse ne sont pas imprimées.</p>':"")+'<div class="sheet">`
  )

  // Document
  on(
    "function docFSRP(){\n const s=P.s,f=P.fin,c=compute(f)",
    "const docFSRP=()=>guided()?guidedDoc():canevasFSRP();\nfunction canevasFSRP(){\n const s=P.s,f=docFin(),c=compute(f)"
  )

  // Excel
  on(
    "const c=compute(P.fin),f=P.fin,s=P.s,nom=s.nom||P.name;",
    "const f=docFin(),c=compute(f),s=P.s,nom=s.nom||P.name;"
  )
  on(
    "await window.FSRP_XLSX(P,compute(P.fin))",
    "await window.FSRP_XLSX(guided()?Object.assign({},P,{fin:docFin()}):P,compute(docFin()))"
  )
  on(
    "function xlsHTMLBlob(){\n const c=compute(P.fin);",
    "function xlsHTMLBlob(){\n const c=compute(docFin());"
  )

  // PowerPoint
  on(
    "const s=P.s,c=compute(P.fin),f=P.fin,nm=s.nom||P.name,pp=new G();",
    `const s=guideSlides(),f=docFin(),c=compute(f),nm=s.nom||P.name,pp=new G(),vide=guided()?" ":"À compléter.",avec=(...v)=>!guided()||v.some(x=>String(x||"").trim());`
  )
  on('cut(txt,o.max||900)||"À compléter."', "cut(txt,o.max||900)||vide")
  on('cut(x,max||520)||"À compléter."', "cut(x,max||520)||vide")
  on(
    ' body(slide("Le projet en bref")',
    ' if(avec(s.resume,s.activite))body(slide("Le projet en bref")'
  )
  on(
    ' two(slide("Le besoin et notre réponse")',
    ' if(avec(s.probleme,s.valeur))two(slide("Le besoin et notre réponse")'
  )
  on(
    ' two(slide("Le marché")',
    ' if(avec(s.cible,s.concurrence))two(slide("Le marché")'
  )
  on(
    ' two(slide("Vendre et produire")',
    ' if(avec(s.canaux,s.communication,s.process,s.equipements))two(slide("Vendre et produire")'
  )
  on(
    ' two(slide("L\'équipe")',
    ' if(avec(s.dirigeant,s.origine,s.equipeCle,s.appui))two(slide("L\'équipe")'
  )
  on(
    ' body(slide("Notre demande")',
    ' if(avec(s.demande))body(slide("Notre demande")'
  )
  return js
}
