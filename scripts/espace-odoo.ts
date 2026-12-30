// The upstream bundle uses demo accounts and PHP URLs. Keep the editor and
// questionnaire, but replace their platform layer before shipping either script.
function section(text: string, from: string, until: string, replacement = "") {
  const start = text.indexOf(from)
  const end = text.indexOf(until, start + from.length)
  if (start < 0 || end < 0) throw new Error("Missing upstream section: " + from)
  return text.slice(0, start) + replacement + "\n" + text.slice(end)
}

export function portalHtml(text: string) {
  let html = section(text, "<!-- ===== Connexion", "<!-- ===== Mes diagnostics")
  html = section(html, "<!-- ===== Mon compte", "</main>")
  // Business plans are managed on the builder's page. The menu shows this link
  // to advisers only, and Odoo checks their rights again on every request.
  return html.replace(
    '<a href="#admin" data-nav="admin" class="auth admin">',
    '<a href="/espace-client/business-plan#admin" class="auth admin">'
  )
}

export function portalJs(text: string) {
  let js = section(
    text,
    "async function api(",
    "const BPST",
    "const api = window.cogestoClient.api, bp = api;"
  )
  js = section(
    js,
    "function setTab(",
    "async function drawDash",
    "$('logout').onclick = async () => { await flush(); await api('logout'); };"
  )
  js = section(js, "function drawAccount()", "(async () => {")
  js = section(js, "  ['rPays'", "  $('leg')", "  $('iPays').innerHTML = opts;")
  return js
    .replace("'vAuth', ", "")
    .replace(", 'vAcc', 'vAdm'", "")
    .replace(/  if \(!ME\) .*\n/, "")
    .replace("return drawAccount()", "return window.cogestoClient.account()")
    .replace(/  if \(h === 'admin'.*\n/, "")
    .replace(
      "  drawMenu(); route();",
      "  drawMenu(); await route().catch(e=>toast(e.message));"
    )
    .replace(
      "window.addEventListener('hashchange', route)",
      "window.addEventListener('hashchange', () => route().catch(e=>toast(e.message)))"
    )
    .replace("CSRF = '', ", "")
    .replace(" CSRF = me.csrf;", "")
}

export function planJs(text: string) {
  let js = section(
    text,
    "async function api(",
    "function go(h)",
    `
const api=window.cogestoClient.api;
const fileUrl=window.cogestoClient.file;
let pendingSave=false;
window.addEventListener("beforeunload",e=>{
 if(saveT||pendingSave){e.preventDefault();e.returnValue=""}
});
`
  )
  js = section(js, " /* Espace client unifié", ' if(h.startsWith("plan-")')
  js = section(js, "function authView(", "async function homeView()")
  js = section(
    js,
    "async function save(){",
    "function suiviUI()",
    `
async function save(){
 if(!P)return false;
 clearTimeout(saveT);saveT=null;
 const current=P, snap=structuredClone({id:P.id,data:{s:P.s,fin:P.fin},titre:P.name,avancement:overall()});
 pendingSave=true;
 saveQ=saveQ.then(async()=>{
   setSave("Enregistrement…");
   try{
     const r=await api("plan_save",{...snap,base:current.revision});
     current.revision=r.revision;
     pendingSave=false;
     setSave("Enregistré à "+hm()+".");
     return true;
   }catch(x){setSave(x.message,true);toast(x.message);return false}
 });
 return saveQ;
}
`
  )
  js = section(js, '  if(a=="uActif")', " }catch(x){toast(x.message)}")
  js = section(
    js,
    "async function attBlob(id)",
    "/* Lecteur ZIP minimal",
    `
async function attBlob(id){
 const r=await fetch(fileUrl(id),{credentials:"include"});
 if(!r.ok||r.redirected)throw new Error("Fichier indisponible.");
 return r.blob();
}
async function attSrc(id,ext){
 const type=ext==="pdf"?"application/pdf":ext==="png"?"image/png":"image/jpeg";
 const src=URL.createObjectURL(new Blob([await attBlob(id)],{type}));
 $("#viewer").dataset.src=src;return src;
}
`
  )
  // Track the authenticated plan only when a file has been produced.
  // Long-running exports must never be attributed to a subsequently opened plan.
  return js
    .replace(
      "const api=window.cogestoClient.api;",
      `const api=window.cogestoClient.api;
function exportFile(name,blob){
 const result=window.SAVE_FILE(name,blob);
 if(result)void api("plan_export",{id:P.id,format:name.split(".").pop().toLowerCase()})
   .catch(()=>toast("Document généré. Impossible d’enregistrer cet export dans Odoo."));
 return result;
}`
    )
    .replaceAll("return window.SAVE_FILE(name,", "return exportFile(name,")
    .replace(
      "try{await fn()}finally",
      `const plan=P;
 try{await fn((name,blob)=>{
   if(P!==plan)throw new Error("Le dossier a changé. Relancez l’export.");
   return dlBlob(name,blob);
 })}finally`
    )
    .replaceAll("await busy(btn,async()=>", "await busy(btn,async(dlBlob)=>")
    .replace(
      /let ME=null,CSRF=.*;/,
      "let ME=null,STATUTS={},MAXUP=2097152,saveQ=Promise.resolve(true);"
    )
    .replace(
      /async function leaveEditor\(\).*\n/,
      "async function leaveEditor(){return P&&saveT ? save() : saveQ}\n"
    )
    .replace(" await leaveEditor();", " if(!await leaveEditor())return;")
    .replace("return accountView()", "return window.cogestoClient.account()")
    .replace(/.*if\(h.startsWith\("admin".*\n/, "")
    .replace(
      /.*if\(b.id=="logout"\).*\n/,
      ' if(b.id=="logout"){if(await leaveEditor())await api("logout");return}\n'
    )
    .replace(
      /.*if\(adm\)h\+=.*\n|.*const t=\$\("#aTpl"\).*\n|.*if\(a=="status"\).*\n|.*dataset.urole.*\n/g,
      ""
    )
    .replace("P={id:p.id,", "P={id:p.id,revision:p.revision,")
    .replace(
      'data-act="del" data-id=',
      `data-act="del" data-base="'+esc(p.revision)+'" data-id=`
    )
    .replace(
      'api("plan_delete",{id})',
      'api("plan_delete",{id,base:b.dataset.base})'
    )
    .replace(
      'P.name=t;await api("plan_rename",{id:P.id,titre:t});',
      "P.name=t;if(!await save())return;"
    )
    .replaceAll("await save();", "if(!await save())return;")
    .replace(
      'await api("plan_submit",{id:P.id,',
      'P.revision=(await api("plan_submit",{id:P.id,base:P.revision,'
    )
    .replace(
      'message:$("#sMsg").value});',
      'message:$("#sMsg").value})).revision;'
    )
    .replace(
      'api("version_restore",{id:P.id,',
      'api("version_restore",{id:P.id,base:P.revision,'
    )
    .replace("base:P.updated_at,note:", "base:P.revision,note:")
    .replace("P.updated_at=r.updated_at;", "P.revision=r.revision;")
    .replace(
      'api("attach_delete",{att:id})',
      'api("attach_delete",{att:id,id:P.id})'
    )
    .replace(
      /\/espace-client\/business-plan\/api\.php\?a=download&att='\+(a\.id|id)\+'/g,
      "'+fileUrl($1)+'"
    )
    .replace("await attSrc(id);", "await attSrc(id,ext);")
    .replace(
      "if(v)v.remove();",
      "if(v){if(v.dataset.src)URL.revokeObjectURL(v.dataset.src);v.remove()}"
    )
    .replace(/INSCRIPTION=d.inscription!==false;/, "")
    .replace(
      /La plateforme doit être ouverte.*?LISEZMOI\)\./,
      "Vérifiez votre connexion, puis réessayez."
    )
    .replace(
      /Vous pouvez continuer à le modifier.*?historique\./,
      "Votre conseiller consultera la version transmise."
    )
    .replace(
      /Vous pouvez encore le compléter.*?modifications\./,
      "Votre conseiller consulte la dernière version transmise."
    )
}
