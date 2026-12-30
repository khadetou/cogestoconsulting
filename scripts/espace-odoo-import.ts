/**
 * « Importer un BP »: reading a business plan written outside the platform.
 *
 * The prototype only understood its own exports. The reading itself now lives in
 * `public/espace-client-app/business-plan/import.js` (written by hand); this file
 * plugs it into the generated plan editor and fixes what surrounds it:
 *   - the review window opens over the page (it was drawn, unstyled, below it);
 *   - passages that match no field are listed, with a field to choose for each;
 *   - only the figures really read replace those of the plan being edited, and
 *     its previous state is saved in the history first;
 *   - a file that cannot be read says why, in a window that stays open.
 */
function once(js: string, find: string, replace: string) {
  const count = js.split(find).length - 1
  if (count !== 1)
    throw new Error(`Import: expected 1 match, found ${count}: ${find}`)
  return js.replace(find, () => replace)
}

function section(js: string, from: string, until: string, replace: string) {
  const start = js.indexOf(from)
  const end = js.indexOf(until, start + from.length)
  if (start < 0 || end < 0) throw new Error("Import: missing section " + from)
  return js.slice(0, start) + replace + js.slice(end)
}

const READERS = String.raw`/* ----- Lecture d'un document quelconque : voir import.js ----- */
function fieldDef(k){for(const sec of ALL_SECTIONS)for(const x of (sec.f||[]))if(x[0]==k)return x;return null}
/* Listes déroulantes : la réponse du document -> l'option de la plateforme, ou null */
const FIT={
 forme:[[/entreprise individuelle|^individuel/,"Entreprise individuelle"],[/\bsuarl\b/,"SUARL"],[/\bsarl\b/,"SARL"],[/\bsasu\b/,"SASU"],[/\bsas\b/,"SAS"],[/\bsa\b|societe anonyme/,"SA"],[/\bgie\b|groupement/,"GIE"],[/cooperative|scoop/,"Société coopérative"],[/pas encore|a creer/,"Pas encore créée"]],
 chaine:[[/\briz\b/,"Riz"],[/\blait/,"Lait"],[/oeuf|avicul|poulet|volaille/,"Œufs et aviculture"],[/viande|bovin|ovin|caprin|mouton|embouche|\bporc/,"Viandes"],[/oignon|pommes? de terre|banane|horticult|maraich|tomate|piment|mangue|\bchoux?\b|carotte|legume/,"Horticulture (oignon, pomme de terre, banane…)"],[/\bmil\b|sorgho|\bmais\b|fonio|cereale/,"Céréales sèches (mil, sorgho, maïs)"],[/./,"Autre"]],
 zoneProd:[[/vallee/,"Vallée du Fleuve Sénégal"],[/niayes/,"Niayes"],[/ferlo|sylvopastoral/,"Zone sylvopastorale (Ferlo)"],[/nord bassin/,"Nord Bassin arachidier"],[/bassin arachidier/,"Bassin arachidier"],[/haute casamance|senegal oriental/,"Haute Casamance et Sénégal oriental"],[/casamance/,"Basse et Moyenne Casamance"],[/./,"Autre zone"]],
 categorie:[[/\bgie\b/,"GIE"],[/cooperative/,"Coopérative"],[/organisation de producteurs|groupement/,"Organisation de producteurs"],[/individuel/,"Entreprise individuelle"],[/\bpme\b|entreprise|societe|sarl/,"PME"],[/./,"Autre"]],
 profil:[[/groupe(ment)? de femmes/,"Groupe de femmes"],[/femme/,"Femme"],[/jeune/,"Jeune"],[/diplome/,"Diplômé(e)s"],[/groupe/,"Groupe"],[/individuel/,"Individuel"]],
 genre:[[/mixte|femmes? et hommes?|hommes? et femmes?/,"Mixte (groupement)"],[/femme/,"Femme"],[/homme/,"Homme"]],
 agroeco:[[/^non\b/,"Non"],[/^oui\b/,"Oui"]],foncier:[[/^non\b/,"Non"],[/^oui\b/,"Oui"]],
 stade:[[/idee/,"Idée"],[/demarrage/,"Démarrage (moins de 2 ans)"],[/creation/,"En création"],[/developpement|extension/,"Développement / extension"]]};
function fitSelect(k,v){
 const d=fieldDef(k),many=Array.isArray(v);if(!d||d[2]!="select")return many?v.join(", "):v;
 const N=window.BP_IMPORT.norm,n=N(many?v.join(" "):v);if(!n)return null;
 const same=d[3].find(o=>o&&N(o)==n);if(same)return same;
 const r=(FIT[k]||[]).find(x=>x[0].test(n));return r?r[1]:null;
}
const intitules=()=>{const L={};ALL_SECTIONS.forEach(sec=>(sec.f||[]).forEach(x=>{if(!L[x[1]]&&!x[0].startsWith("s_")&&x[0]!="format")L[x[1]]=x[0]}));Object.entries(DOC_LABEL).forEach(([k,t])=>{if(!L[t])L[t]=k});return L};
function rangeBlocs(blocs,target,src){
 const fs=target&&[FMT_FM,FMT_FP].includes(target.s.format||""),R=window.BP_IMPORT.ranger(blocs,{fit:fitSelect,fsrp:fs,labels:intitules()});
 const s=R.s;if(R.fsrp&&!fs)s.format=R.petite?FMT_FP:FMT_FM;
 const fin=R.fin;if(fin){
  if(fin.inv)fin.inv.forEach(r=>r.c=guessInv(r.l));
  if(fin.ext)fin.ext.forEach(r=>r.c=/banque|bancaire/i.test(r.l)?"631":guessExt(r.l));
  if(fin.subv&&R.fsrp)fin.subvL="Subvention FSRP-SN";}
 return Object.assign(R,{s,fin,src:Object.fromEntries(Object.keys(s).map(k=>[k,"texte"]))});
}
const parLignes=blocs=>blocs.flatMap(b=>b.t=="tbl"?b.rows.flat():[b.text]).flatMap(t=>String(t).split(/\n+/));
async function readDocx(file,target){
 const zip=await zipOf(file),cp=await coreProps(zip),pay=findPayload(cp.desc);
 const M=await loadLib("mammoth","mammoth");const r=await M.convertToHtml({arrayBuffer:await file.arrayBuffer()},{styleMap:["p[style-name='Title'] => p:fresh > strong","p[style-name='Titre'] => p:fresh > strong"]});
 const box=new DOMParser().parseFromString(r.value,"text/html").body,blocs=window.BP_IMPORT.blocsHtml(box);
 const edited=pay&&(cp.lastBy&&cp.lastBy!=cp.creator||(Date.parse(cp.modified)-Date.parse(cp.created))>180000);
 if(pay)return merge(pay,{lignes:parLignes(blocs)},edited,"document Word",target);
 const out=rangeBlocs(blocs,target,"document Word");
 if(!blocs.length)throw new Error("Ce document Word est vide, ou ne contient que des images.");
 return merge(null,out,false,"document Word",target);
}
/* Fichier de la plateforme retouché dans Word : on refait le document d'origine et on compare ligne à ligne.
   Une ligne changée remplace la ligne d'origine la plus proche ; une ligne ajoutée est proposée à part. */
function retouches(pay,brut){
 const eclate=L=>L.flatMap(x=>x.includes(" · ")&&x.includes(" : ")?x.split(" · "):[x]),lignes=eclate(brut);
 const sv=P,N=window.BP_IMPORT.norm,box=document.createElement("div");let h;
 try{P={name:pay.name,s:pay.s,fin:Object.assign(blankFin(),pay.fin)};syncSecs();h=printHTML()}finally{P=sv;if(P)syncSecs()}
 box.innerHTML=h.replace(/<br\s*\/?>/gi,"\n").replace(/<\/(p|h\d|li|td|th|div)>/gi,"\n$&");
 const sansLab=x=>{const m=x.match(/^[^:]{2,90}?\s*:\s*(.+)$/);return m?m[1]:null},ordre=eclate(box.textContent.split("\n")).map(N).filter(Boolean),avant=new Set(ordre),nu=x=>N(x).replace(/^((etape|point|partie) \d+|[ivx]+|\d+)( \d+)* /,""),titres=new Set(ordre.map(nu)),la=new Set(),suite=lignes.map(N);
 lignes.forEach(x=>{la.add(N(x));const q=sansLab(x);if(q)la.add(N(q))});
 const neuves=[...new Set(lignes.map(x=>x.replace(/\s+/g," ").trim()))].filter(x=>N(x)&&!avant.has(N(x))&&!titres.has(nu(x))&&!/^(\d{1,2}(er)? )?[a-z]+ 20\d\d$|^dossier elabore avec|sous projet de (petite taille|moyenne ou grande taille)$|^ii presentation de votre entreprise/.test(N(x)) && !/\(partie [IVX]+\)/.test(x));
 const mots=x=>N(x).split(" "),proche=(a,b)=>{const A=mots(a),B=mots(b),s=new Set(B);const c=A.filter(w=>s.has(w)).length;return 2*c/(A.length+B.length)};
 const s=Object.assign({},pay.s),change=[],perdu=[],pris=new Set(),mis=[];
 Object.keys(s).forEach(k=>{const d=fieldDef(k);if(!d||k=="format"||!s[k])return;
  let ici=0,ok=1;const L=String(s[k]).split("\n").map(l=>{if(!N(l)||la.has(N(l))||l.includes(";")&&l.split(";").every(x=>!N(x)||la.has(N(x))))return l;
   const autre=avant.has(N(l))||[...avant].some(a=>a.endsWith(" "+N(l)));if(!autre)return l;
   let best=null,sc=0;neuves.forEach(x=>{[x,sansLab(x)].forEach(y=>{if(y){const q=proche(l,y);if(q>sc){sc=q;best=[x,y]}}})});
   /* Réécrite de bout en bout : la ligne nouvelle qui suit le même intitulé */
   if(sc<.5){const i=ordre.indexOf(N(l)),j=i>0?suite.indexOf(ordre[i-1]):-1,x=j>=0&&neuves.find(y=>N(y)==suite.slice(j+1).find(Boolean));if(x&&!pris.has(x)){best=[x,x];sc=1}}
   if(best&&sc>=.5){ici++;pris.add(best[0]);mis.push(N(best[1]));return best[1]}ok=0;return l});
  if(ici){const v=d[2]=="select"?fitSelect(k,L.join(" ")):L.join("\n");if(v&&v!=s[k]){s[k]=v;change.push(k)}}if(!ok)perdu.push(d[1])});
 return {s,change,perdu,ajouts:neuves.filter(x=>!pris.has(x)&&N(x).length>3&&!mis.some(m=>m.length>8&&N(x).includes(m))&&!neuves.some(y=>y!=x&&N(y).endsWith(" "+N(x))))};
}
async function readPdf(file,target){
 const buf=await file.arrayBuffer();
 let raw="";const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=0x8000)raw+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));
 const pay=findPayload(raw);if(pay)return merge(pay,null,false,"PDF",target);
 const L=await loadLib("pdfjs","pdfjsLib");try{L.GlobalWorkerOptions.workerSrc=new URL("/espace-client-app/business-plan/vendor/pdf.worker.min.js",location.href).href}catch(e){}
 const doc=await L.getDocument({data:new Uint8Array(buf),isEvalSupported:false}).promise;
 let r;try{r=await window.BP_IMPORT.blocsPdf(doc,L)}finally{doc.destroy()}
 if(r.scan)throw new Error("Ce PDF est une image : il a été scanné ou photographié, et la plateforme ne peut pas en lire le texte. Importez plutôt le fichier Word d'origine, ou un PDF enregistré depuis Word.");
 return merge(null,rangeBlocs(r.blocs,target,"PDF"),false,"PDF",target);
}
`

const MERGE = String.raw` const vides=out.n<1||!Object.keys(out.s).some(k=>k!="format"&&k!="nom")&&!out.fin;
 if(vides)throw new Error("Aucune rubrique de business plan n'a été reconnue dans ce "+src+". Vérifiez que c'est le bon fichier. Pour être reconnues, les parties doivent porter un titre, par exemple « Étude de marché » ou « Plan de financement ».");
 const fin=out.fin;
 if(out.form&&!target)Object.assign(out,{guide:"FSRP"});
 const r={s:out.s,fin,guide:out.guide,reste:out.reste,name:out.s.nom||out.s.titreSP||"",notes:["Les intitulés du "+src+" ont été rapprochés des rubriques de la plateforme. Relisez le résultat avant de valider."].concat(out.notes),src:out.src};
 if(fin&&!target)r.notes.push("Les hypothèses que le "+src+" ne donne pas gardent les valeurs proposées par la plateforme : complétez-les dans la partie Plan financier.");
 return r;
}
`

const ERRORS = String.raw`/* ----- Fenêtres de l'import, posées sur la page (les styles de l'espace client les suivent) ----- */
function importLayer(html){
 importClose();const d=document.createElement("div");d.className="ec-shell ec-layer";d.id="impLayer";d.innerHTML='<div class="ec-app ec-plan">'+html+'</div>';
 d._o=document.body.style.overflow;d._f=document.activeElement;document.body.appendChild(d);document.body.style.overflow="hidden";const h=d.querySelector("h2");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
 return d;
}
function importClose(){const d=document.getElementById("impLayer");if(!d)return;d.remove();document.body.style.overflow=d._o||"";if(d._f&&d._f.isConnected&&d._f.focus)d._f.focus({preventScroll:true})}
document.addEventListener("keydown",e=>{const b=document.getElementById("impOk");if(e.key=="Escape"&&document.getElementById("impLayer")&&!(b&&b.disabled))importClose()});
function importError(x,name,ext){
 let m=String(x&&x.message||"");const zip=["docx","xlsx","xlsm"].includes(ext),quoi=ext=="pdf"?"Ce PDF":ext=="json"?"Cette sauvegarde":ext=="docx"?"Ce document Word":"Ce classeur Excel";
 if(x&&x.name=="PasswordException"||x&&x.locked)m=quoi+" est protégé par un mot de passe. Enregistrez-en une copie sans mot de passe, puis importez-la.";
 else if(x instanceof SyntaxError||zip&&/zip|central directory|end of data|corrupt|body element|docx file/i.test(m)||/Invalid PDF|PDF structure|XRef|MissingPDF/i.test(m)||x&&x.name=="InvalidPDFException")m=quoi+" ne s'ouvre pas : le fichier est abîmé, incomplet, ou n'est pas du bon type. Ouvrez-le sur votre appareil, enregistrez-le à nouveau, puis réessayez.";
 else if(!/^(Ce |Cette |Aucun|Ancien|Format)/.test(m))m=quoi+" n'a pas pu être lu. Vérifiez votre connexion et réessayez, ou importez le plan dans un autre format (Word, PDF ou Excel).";
 const d=importLayer('<div id="impRev" class="modal" role="alertdialog" aria-modal="true" aria-labelledby="impErrT" aria-describedby="impErrM"><div class="mbox"><h2 id="impErrT">Import impossible</h2><p class="small">Fichier : <b>'+esc(name)+'</b></p><p class="msg err" id="impErrM"></p><p class="small">Rien n\'a été modifié dans vos business plans.</p><div class="nav" style="border:0;padding:0;margin-top:18px"><button class="btn gold" id="impErr">Fermer</button></div></div></div>');
 d.querySelector("#impErrM").textContent=m;d.querySelector("#impErr").onclick=importClose;
}

`

export function importJs(source: string) {
  let js = source
  js = section(
    js,
    "/* ----- Reconnaissance des rubriques dans un document quelconque",
    "function merge(",
    READERS
  )
  js = once(
    js,
    "function merge(pay,out,n,edited,src){",
    "function merge(pay,out,edited,src,target){"
  )
  js = section(
    js,
    ` if(!n)throw new Error("Aucune rubrique de business plan reconnue dans ce "+src+".");`,
    "\n/* ----- Excel : classeur",
    MERGE
  )
  // A platform file retouched in Word: compared with the document it came from.
  js = section(
    js,
    "  if(edited&&out.seen){",
    "  return r;\n",
    String.raw`  if(edited&&out&&out.lignes){
   const R=retouches(pay,out.lignes);r.s=Object.assign({},r.s,R.s);R.change.forEach(k=>r.src[k]="texte");
   r.notes.push(R.change.length?"Le "+src+" a été retouché après l'export : "+R.change.length+" rubrique(s) dont le texte a changé sont reprises du document (repérées ci-dessous).":"Le "+src+" a été ouvert après l'export, mais aucun texte de rubrique ne semble avoir changé.");
   if(R.perdu.length)r.notes.push("Texte effacé ou réécrit dans le document : la version d'origine est gardée pour "+R.perdu.join(", ")+". Reportez la modification à la main si besoin.");
   if(R.ajouts.length)r.reste=R.ajouts.map(x=>({titre:"Texte ajouté dans Word",texte:x}));
  }
`
  )

  // Excel
  js = section(
    js,
    "async function readXlsx(file){",
    ' const pm=wb.getWorksheet("Parametres");',
    String.raw`async function openXlsx(file){
 const X=await loadLib("excel","ExcelJS"),buf=await file.arrayBuffer();let wb=new X.Workbook();
 try{await wb.xlsx.load(buf);return wb}catch(e){
  /* Dessins et graphiques que la bibliothèque ne sait pas lire : on ouvre le classeur sans eux */
  const Z=await loadLib("zip","JSZip"),z=await Z.loadAsync(buf);
  for(const p of Object.keys(z.files)){if(/^xl\/worksheets\/[^/]+\.xml$/.test(p))z.file(p,(await z.file(p).async("string")).replace(/<(legacyDrawingHF|legacyDrawing|drawing|picture)\b[^>]*\/>/g,"").replace(/<tableParts[\s\S]*?<\/tableParts>/g,""));else if(/^xl\/(worksheets\/_rels|drawings|charts|tables|media)\//.test(p))z.remove(p)}
  wb=new X.Workbook();await wb.xlsx.load(await z.generateAsync({type:"arraybuffer"}));return wb}
}
async function readXlsx(file,target){
 const zip=await zipOf(file),cp=await coreProps(zip),pay=findPayload(cp.desc);
 let wb;try{wb=await openXlsx(file)}catch(e){if(!pay)throw e;return merge(pay,null,false,"classeur",target)}
`
  )
  js = once(
    js,
    'const m=merge(pay,{s:{},fin:{}},1,false,"classeur");if(edited)',
    'const m=merge(pay,null,false,"classeur",target);if(edited)'
  )
  js = once(
    js,
    ' if(pay)return merge(pay,{s:{},fin:{}},1,false,"classeur");',
    ' if(pay)return merge(pay,null,false,"classeur",target);'
  )
  js = once(
    js,
    `if(!ws)throw new Error("Ni onglet « Parametres » (modèle FSRP v7) ni onglet « Hypothèses » dans ce classeur.");`,
    `if(!ws)return merge(null,rangeBlocs(window.BP_IMPORT.blocsXlsx(wb,cellV),target,"classeur"),false,"classeur",target);`
  )
  // FSRP v7 workbook: only the figures it really holds.
  js = once(
    js,
    "const F=Object.assign(blankFin(),f);if(!figures){delete F.inv}",
    'const F=Object.fromEntries(Object.entries(f).filter(([,v])=>Array.isArray(v)?v.length:v!==0&&v!==""));'
  )
  // The template's year-1 sales note must not be dropped with the sales channels.
  js = once(js, "/* ----- Écran de contrôle avant validation ----- */", ERRORS + "/* ----- Écran de contrôle avant validation ----- */")

  // Review window: every figure that will be written is shown
  js = once(
    js,
    ' if(f.pers&&f.pers.length)L.push(f.pers.length+" poste(s) de personnel");',
    ' if(num(f.achats)&&num(f.ca1)&&!f.guide&&!("vr" in f))L.push("Achats : "+pct(f.achats)+" du chiffre d\'affaires");if(num(f.emp)&&("taux" in f||"duree" in f)&&!("vr" in f))L.push("Crédit"+(num(f.taux)?" à "+pct(f.taux):"")+(num(f.duree)?" sur "+f.duree+" an(s)":""));if(num(f.taxes))L.push("Impôts et taxes : "+fm(f.taxes)+" FCFA");\n if(f.pers&&f.pers.length)L.push(f.pers.length+" poste(s) de personnel");'
  )
  js = once(
    js,
    ' const old=document.getElementById("impRev");if(old)old.remove();\n',
    ""
  )
  js = once(
    js,
    "if(!res.exact&&fmt!=FMT_FM",
    "if(res.v7&&!res.exact&&fmt!=FMT_FM"
  )
  js = once(
    js,
    " const fs=finSummary(res.fin);\n",
    String.raw` const fs=finSummary(res.fin),reste=res.reste||[],noms=secs.map(sec=>'<optgroup label="'+esc(sec.t)+'">'+sec.f.filter(x=>x[2]=="area").map(x=>'<option value="'+x[0]+'">'+esc(x[1])+'</option>').join("")+'</optgroup>').join("");
 const libre=reste.length?'<h3>À ranger vous-même ('+reste.length+')</h3><p class="small">Ces passages sont dans votre fichier, mais leur titre ne correspond à aucune rubrique. Choisissez où les mettre. Ceux que vous laissez sur « Ne pas reprendre » ne seront pas importés.</p><ul class="plain impReste">'+reste.map((x,i)=>'<li><p><b>'+esc(x.titre)+'</b><br><span class="small">'+esc(x.texte.slice(0,220))+(x.texte.length>220?"…":"")+'</span></p><select data-reste="'+i+'" aria-label="Rubrique pour « '+esc(x.titre)+' »"><option value="">Ne pas reprendre</option>'+noms+'</select></li>').join("")+'</ul>':"";
`
  )
  js = once(
    js,
    `  res.notes.map(n=>'<p class="msg">'+esc(n)+'</p>').join("")+`,
    `  '<div class="msg impNotes">'+res.notes.map(n=>'<p>'+esc(n)+'</p>').join("")+'</div>'+`
  )
  js = once(
    js,
    `  '<h3>Rubriques reprises ('+nb+')</h3>'`,
    `  libre+'<h3>Rubriques reprises ('+nb+')</h3>'`
  )
  js = once(
    js,
    `margin-top:18px"><button class="btn" id="impNo">`,
    `margin-top:18px"><p class="msg err" id="impMsg" role="alert"></p><button class="btn" id="impNo">`
  )
  js = section(
    js,
    ' document.body.insertAdjacentHTML("beforeend",h);document.body.style.overflow="hidden";',
    ' $("#impOk").onclick=async()=>{',
    ` importLayer(h);const close=importClose;
 $("#impNo").onclick=close;
`
  )
  js = once(
    js,
    "  if(got.format&&!keep.format)keep.format=got.format;\n",
    `  document.querySelectorAll("#impRev [data-reste]").forEach(c=>{const x=c.value&&reste[+c.dataset.reste];if(x)keep[c.value]=[keep[c.value]||(target&&!got[c.value]?String(target.s[c.value]||"").trim():""),x.texte].filter(Boolean).join("\\n")});
`
  )
  js = section(
    js,
    "   if(!target){const fin=",
    '   close();syncSecs();renderSteps();render();toast("Import validé',
    String.raw`   if(!target){const fin=Object.assign(blankFin(),res.guide?{guide:res.guide}:{},useFin?res.fin:{});["inv","ext","pers"].forEach(k=>{if(!Array.isArray(fin[k]))fin[k]=[]});
    const r=await api("plan_create",{titre:tit||keep.nom||"Business plan importé",data:{s:keep,fin}});close();toast("Business plan importé.");return go("plan-"+r.id)}
   if(!await save())throw new Error("Le business plan en cours n'a pas pu être enregistré : l'import n'a rien modifié. "+($("#saveState")?$("#saveState").textContent:""));
   /* L'état d'avant l'import entre d'abord dans l'historique ; rien ne change à l'écran tant que l'import n'est pas enregistré */
   const avant=await api("plan_save",{id:P.id,data:{s:P.s,fin:P.fin},titre:P.name,avancement:overall(),base:P.revision,note:"Avant l'import de "+fileName});P.revision=avant.revision;
   const old={s:P.s,fin:P.fin};P.s=Object.assign({},P.s,keep);if(useFin){const nf=Object.assign({},P.fin,res.fin);["inv","ext","pers"].forEach(k=>{if(!Array.isArray(nf[k]))nf[k]=P.fin[k]||[]});P.fin=nf}
   try{const r=await api("plan_save",{id:P.id,data:{s:P.s,fin:P.fin},titre:P.name,avancement:overall(),base:P.revision,note:"Import du fichier "+fileName});P.revision=r.revision}catch(x){Object.assign(P,old);throw x}
`
  )
  js = once(
    js,
    `}catch(x){toast(x.message||"Import impossible.");$("#impOk").disabled=false;$("#impOk").textContent="Valider l'import"}`,
    `}catch(x){$("#impMsg").textContent=x.message||"Import impossible.";$("#impOk").disabled=false;$("#impOk").textContent="Valider l'import"}`
  )

  // Reading the file
  js = once(
    js,
    '  toast("Lecture du fichier…");let res;\n',
    String.raw`  toast("Lecture du fichier…");let res;
  if(!file.size)throw new Error("Ce fichier est vide.");
  const tete=new Uint8Array(await file.slice(0,8).arrayBuffer());if(["docx","xlsx","xlsm"].includes(ext)&&tete[0]==0xD0&&tete[1]==0xCF)throw Object.assign(new Error(""),{locked:true});
`
  )
  js = once(
    js,
    "if(!d||!d.s||!d.fin)throw",
    'if(!d||typeof d.s!="object"||!d.s||typeof d.fin!="object"||!d.fin)throw'
  )
  js = once(js, "res=await readXlsx(file);", "res=await readXlsx(file,target);")
  js = once(js, "res=await readDocx(file);", "res=await readDocx(file,target);")
  js = once(js, "res=await readPdf(file);", "res=await readPdf(file,target);")
  js = once(
    js,
    ` }catch(x){console.error(x);toast(x.message||"Import impossible.")}\n}\n\n/* ---------- Export PowerPoint`,
    ` }catch(x){console.error(x);$("#toast").classList.remove("show");importError(x,file.name,ext)}\n}\n\n/* ---------- Export PowerPoint`
  )
  return js
}
