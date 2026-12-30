/* ---------- Administration : dossiers, invitations et modèles, pour les conseillers Cogesto ---------- */
const isAdm=()=>!!(ME&&ME.role=="admin");
const ETAPES={attente:"E-mail en attente",invite:"Invité",echec:"E-mail en échec",active:"Compte activé",ouvert:"Plan ouvert",cree:"Créé par le client",redaction:"En rédaction"};
const MAILS={attente:"En attente",envoye:"Envoyé",echec:"Non envoyé",rejete:"Refusé"};
const etape=p=>{const e=p.statut=="brouillon"&&ETAPES[p.etape];return e?'<span class="badge st-'+(p.etape=="echec"?"a_corriger":"brouillon")+'">'+e+'</span>':badge(p.statut)};
const mailTag=m=>m?'<span class="badge st-'+({envoye:"valide",attente:"brouillon"}[m]||"a_corriger")+'">'+esc(MAILS[m]||m)+'</span>':"";
const jour=d=>d?new Date(String(d).replace(" ","T")+"Z").toLocaleDateString("fr-FR",{day:"numeric",month:"short",year:"numeric"}):"";
let admF={q:"",vue:""},admList=[],admPlan=null,admTurn=0;
const VUES=[["","Tous les dossiers",()=>true],["examiner","À examiner",p=>["soumis","en_revue"].includes(p.statut)],["message","Message du client sans réponse",p=>p.question],["redaction","En rédaction",p=>["brouillon","a_corriger"].includes(p.statut)],["valide","Validés",p=>p.statut=="valide"],["echec","Invitation non reçue",p=>["echec","rejete"].includes(p.mail)&&p.statut=="brouillon"]];

function admNav(items,on,cls,label){return '<nav class="'+cls+'" aria-label="'+label+'">'+items.map(t=>'<button class="'+(on==t[0]?"on":"")+'"'+(on==t[0]?' aria-current="page"':"")+' data-nav="'+t[0]+'">'+t[1]+'</button>').join("")+'</nav>'}
function admShell(on,titre,lead){
 const gens=on=="admin-admins";
 $("#vApp").innerHTML='<section class="page adm"><div class="pageHead"><div><h1>'+titre+'</h1><p class="lead">'+lead+'</p></div>'+(on&&!gens?'<div class="acts"><button class="btn gold" data-nav="admin-inviter">Inviter un client</button></div>':"")+'<div class="admNav">'+admNav([["admin","Gestion des business plans"],["admin-admins","Gestion des admins"]],gens?on:"admin","tabs","Administration")+(gens?"":admNav([["admin","Dossiers"],["admin-invitations","Invitations"],["admin-modeles","Modèles"]],on,"subtabs","Gestion des business plans"))+'</div></div><div id="adm"><div class="card"><p class="small">Chargement…</p></div></div></section>';
}
const admErr=x=>{const e=$("#adm");if(e)e.innerHTML='<div class="card"><p class="msg err">'+esc(x.message)+'</p></div>'};
/* Une réponse arrivée après un changement d’écran est ignorée */
async function admCall(name,body,done){
 const turn=++admTurn;
 try{const r=await api(name,body||{});if(turn==admTurn)done(r)}catch(x){if(turn==admTurn)admErr(x)}
}
function admRoute(h){
 const m=h.match(/^admin-(plan|lire|inviter)-(\d+)$/);
 if(m&&m[1]!="inviter")return admOpen(+m[2],m[1]=="lire");
 if(m||h=="admin-inviter")return admInviteForm(m?+m[2]:0);
 if(h=="admin-invitations")return admInvites();
 if(h=="admin-modeles")return admModels();
 if(h=="admin-admins")return admAdmins();
 admShell("admin","Gestion des business plans","Tous les business plans des clients de Cogesto, leurs invitations et les modèles.");
 return admCall("admin_plans",null,r=>{admList=r.plans;admDraw()});
}

/* ----- Liste des dossiers ----- */
function admDraw(){
 const n=k=>admList.filter(VUES.find(v=>v[0]==k)[2]).length;
 $("#adm").innerHTML='<div class="kpis">'+["examiner","message","redaction","valide"].map(k=>'<button class="kpi" data-act="admVue" data-v="'+k+'" aria-pressed="'+(admF.vue==k)+'"><span>'+{examiner:"À examiner",message:"Messages sans réponse",redaction:"En rédaction",valide:"Validés"}[k]+'</span><b>'+n(k)+'</b></button>').join("")+'</div>'+
 '<div class="card"><div class="filters"><div class="f"><label for="admQ">Rechercher</label><input type="text" id="admQ" value="'+esc(admF.q)+'" placeholder="Projet, client, entreprise ou e-mail"></div><div class="f"><label for="admV">Afficher</label><select id="admV">'+VUES.map(v=>'<option value="'+v[0]+'"'+(admF.vue==v[0]?" selected":"")+'>'+v[1]+'</option>').join("")+'</select></div></div><div id="admRows"></div></div>';
 admRows();
}
function admRows(){
 const q=normL(admF.q),ok=VUES.find(v=>v[0]==admF.vue)[2];
 const L=admList.filter(p=>ok(p)&&(!q||normL([p.titre,p.client,p.entreprise,p.email,p.modele].join(" ")).includes(q)));
 $("#admRows").innerHTML=L.length?'<p class="small admCount" role="status">'+L.length+(L.length>1?" dossiers":" dossier")+'</p><ul class="admList">'+L.map(p=>
  '<li><div class="who2"><a href="#admin-plan-'+p.id+'">'+esc(p.titre)+'</a><span class="small">'+esc(p.client)+(p.entreprise&&p.entreprise!=p.client?" · "+esc(p.entreprise):"")+(p.interne?" · compte interne":"")+'</span></div>'+
  '<div class="tags">'+etape(p)+(p.question?'<span class="badge st-soumis">Message</span>':"")+'</div><div class="avc">'+bar(p.avancement)+'</div>'+
  '<div class="small when">'+(p.submitted_at?"Transmis le "+jour(p.submitted_at):"Modifié le "+jour(p.updated_at))+'</div></li>').join("")+'</ul>'
  :'<div class="empty"><p><b>'+(admList.length?"Aucun dossier ne correspond.":"Aucun business plan pour l’instant.")+'</b></p>'+(admList.length?'<p><button class="btn sm" data-act="admVue" data-v="">Afficher tous les dossiers</button></p>':'<p>Invitez un premier client pour commencer.</p>')+'</div>';
}

/* ----- Un dossier ----- */
function admOpen(id,lire){
 if(admPlan&&admPlan.id==id&&lire!==admPlan.vueLire){admPlan.vueLire=lire;return admPlanDraw()}
 $("#vApp").innerHTML='<section class="page adm"><div class="pageHead"><div><p class="crumb"><a href="#admin">← Tous les dossiers</a></p><h1>Dossier</h1></div></div><div id="adm"><div class="card"><p class="small">Chargement…</p></div></div></section>';
 return admCall("admin_plan",{id},r=>{admPlan=Object.assign(r.plan,{vueLire:lire});admPlanDraw()});
}
async function admReload(){const r=await api("admin_plan",{id:admPlan.id});admPlan=Object.assign(r.plan,{vueLire:admPlan.vueLire});admPlanDraw()}
function admPlanDraw(){
 const p=admPlan;
 $("#vApp").innerHTML='<section class="page adm"><div class="pageHead"><div><p class="crumb"><a href="#admin">← Tous les dossiers</a></p><h1>'+esc(p.titre)+'</h1><p class="lead">'+esc(p.client)+(p.entreprise&&p.entreprise!=p.client?" · "+esc(p.entreprise):"")+' · <a href="mailto:'+esc(p.email)+'">'+esc(p.email)+'</a></p><p class="pmeta">'+etape(p)+bar(p.avancement)+(p.modele?'<span>Modèle : '+esc(p.modele)+'</span>':"")+'</p></div></div>'+
 '<nav class="tabs" aria-label="Dossier">'+[["plan","Suivi et réponse"],["lire","Contenu du plan"]].map(t=>'<button class="'+((t[0]=="lire")==p.vueLire?"on":"")+'"'+((t[0]=="lire")==p.vueLire?' aria-current="page"':"")+' data-nav="admin-'+t[0]+'-'+p.id+'">'+t[1]+'</button>').join("")+'</nav><div id="adm">'+(p.vueLire?admRead(p):admFollow(p))+'</div></section>';
 if(p.vueLire&&p.lisible){
  P={id:p.id,lecture:true,name:p.titre,s:p.data.s||{},fin:Object.assign(blankFin(),p.data.fin||{}),statut:p.statut};
  if(Array.isArray(P.s))P.s={};["inv","ext","pers"].forEach(k=>{if(!Array.isArray(P.fin[k]))P.fin[k]=[]});
  syncSecs();$("#docOut").innerHTML=docHTML();
 }else P=null;
 const c=$("#admCmts");if(c)c.scrollTop=c.scrollHeight;
}
function admSteps(p){
 const i=p.invitations[0],S=[];
 if(i){
  S.push(i.mail=="envoye"?["ok","Invitation envoyée",fmtDate(i.sent_at)+" à "+i.email]:i.mail=="attente"?["","Invitation en attente d’envoi",i.email]:["ko",i.mail=="rejete"?"Invitation refusée":"Invitation non envoyée",i.email+(i.motif?" · "+i.motif:"")]);
  S.push(p.compte?["ok","Compte activé","Dernière connexion le "+fmtDate(p.compte)]:["","Mot de passe pas encore choisi",""]);
  S.push(p.ouvert?["ok","Plan ouvert par le client",fmtDate(p.ouvert)]:["","Plan pas encore ouvert",""]);
 }else S.push(["ok","Plan créé par le client",fmtDate(p.created_at)]);
 const w=!["attente","invite","echec","active","ouvert","cree"].includes(p.etape);
 S.push(w?["ok","Rédaction commencée","Dernière activité le "+fmtDate(p.updated_at)]:["","Rédaction pas commencée",""]);
 S.push(p.submitted_at?["ok","Transmis à Cogesto",fmtDate(p.submitted_at)]:["","Pas encore transmis",""]);
 return '<ol class="suivi">'+S.map(s=>'<li class="'+s[0]+'"><b>'+esc(s[1])+'</b>'+(s[2]?'<span class="small">'+esc(s[2])+'</span>':"")+'</li>').join("")+'</ol>';
}
function admFollow(p){
 const parle=p.submitted_at||p.suivi,inv=p.invitations;
 let h='<div class="grid2"><div class="card"><h3>Où en est le client</h3>'+admSteps(p)+'</div><div class="card"><h3>Répondre au client</h3>';
 if(parle)h+=(p.submitted_at?'<div class="f"><label for="admSt">Statut du dossier</label><select id="admSt"><option value="keep">Garder : '+esc(STATUTS[p.statut]||p.statut)+'</option>'+["en_revue","a_corriger","valide"].filter(k=>k!=p.statut).map(k=>'<option value="'+k+'">'+esc(STATUTS[k])+'</option>').join("")+'</select></div>':'<p class="note">Le statut pourra changer quand le client aura transmis son dossier.</p>')+
  '<div class="f"><label for="admMsg">Message</label><textarea id="admMsg" rows="4" placeholder="Le client le lira dans son dossier."></textarea></div><p id="admOut" class="msg err" role="alert"></p><button class="btn navy" data-act="admReply">Envoyer au client</button><p class="note">Le client ne reçoit pas d’e-mail : il voit votre réponse en ouvrant son dossier.</p>';
 else h+='<p class="note">Le client a commencé ce dossier seul. Vous pourrez lui répondre ici dès qu’il l’aura transmis à Cogesto.</p>';
 h+='</div></div>';
 if(parle)h+='<div class="card"><h3>Échanges</h3><div id="admCmts" class="cmts" tabindex="0">'+(p.messages.length?p.messages.map(c=>'<div class="cmt'+(c.role=="admin"?" adm":"")+(c.kind=="statut"?" sys":"")+'"><p>'+esc(c.message)+'</p><span class="small">'+esc(c.auteur||"")+(c.role=="admin"?" (Cogesto)":"")+' · '+fmtDate(c.created_at)+'</span></div>').join(""):'<p class="small">Aucun échange pour l’instant.</p>')+'</div></div>';
 h+='<div class="grid2">';
 if(p.submitted_at)h+='<div class="card"><h3>Pièces jointes</h3>'+(p.fichiers.length?'<ul class="plain">'+p.fichiers.map(a=>'<li><a href="'+fileUrl(a.id)+'">'+esc(a.filename)+'</a>'+(canView(a.filename)?' <button class="btn sm navy" data-act="view" data-id="'+a.id+'" data-name="'+esc(a.filename)+'">Lire</button>':"")+'<a class="btn sm" href="'+fileUrl(a.id)+'">Télécharger</a> <span class="small">'+Math.max(1,Math.round(a.size/1024))+' Ko · '+fmtDate(a.created_at)+'</span></li>').join("")+'</ul>':'<p class="small">Aucune pièce jointe.</p>')+'</div>';
 if(inv.length)h+='<div class="card"><h3>Invitation</h3><ul class="plain">'+inv.map(i=>'<li><b>'+esc(i.email)+'</b> '+mailTag(i.mail)+'<span class="small">'+fmtDate(i.sent_at)+' · '+esc(i.auteur)+(i.motif?" · "+esc(i.motif):"")+'</span></li>').join("")+'</ul>'+(p.submitted_at?"":
  '<div class="f"><label for="admMail">Renvoyer à cette adresse</label><input type="email" id="admMail" value="'+esc(p.email)+'"></div><p id="admOut2" class="msg err" role="alert"></p><div class="acts"><button class="btn sm navy" data-act="admResend">Renvoyer l’invitation</button>'+(["attente","invite","echec","active"].includes(p.etape)?'<button class="btn sm danger" data-act="admCancel">Annuler l’invitation</button>':"")+'</div>')+'</div>';
 h+='<div class="card"><h3>Historique</h3><ul class="plain">'+p.versions.map(v=>'<li><b>Version transmise</b><span class="small">'+fmtDate(v.created_at)+'</span></li>').join("")+p.exports.map(x=>'<li><b>Document '+esc(x.format)+' créé par le client</b><span class="small">'+fmtDate(x.created_at)+'</span></li>').join("")+'<li><b>Dossier créé</b><span class="small">'+fmtDate(p.created_at)+'</span></li></ul><p class="note"><a class="lnk" target="_blank" rel="noopener" href="'+esc(window.cogestoClient.odoo("cogesto_online.plan_action",p.id))+'">Ouvrir ce dossier dans Odoo</a>, par exemple pour le rattacher à PACTES.</p></div></div>';
 return h;
}
function admRead(p){
 if(p.lisible)return '<div class="card"><p class="admInfo">'+(p.source=="transmis"?"Version transmise par le client le ":"Brouillon en cours, enregistré par le client le ")+fmtDate(p.source_at)+'. Vous la lisez sans pouvoir la modifier.</p><div class="docbar"><button class="btn navy" id="pdfdl">Télécharger PDF</button><button class="btn" id="word">Word</button><button class="btn" id="xlsx">Excel</button><button class="btn" id="pptx">PowerPoint</button></div><div class="sheet"><div class="doc" id="docOut"></div></div></div>';
 const has=new Set(p.remplies);
 return '<div class="card"><p class="admInfo">Le client n’a pas encore transmis ce dossier. Ses textes restent privés jusque-là, comme le site le lui indique. Vous voyez seulement quelles rubriques sont remplies.</p><div class="admSecs">'+ALL_SECTIONS.filter(s=>s.f&&s.f.length&&(!s.fsrp||s.f.some(x=>has.has(x[0])))).map(s=>{const n=s.f.filter(x=>has.has(x[0])).length;return '<details><summary><b>'+s.t+'</b><span class="badge st-'+(n==s.f.length?"valide":n?"en_revue":"brouillon")+'">'+n+' sur '+s.f.length+'</span></summary><ul>'+s.f.map(x=>'<li class="'+(has.has(x[0])?"ok":"")+'">'+x[1]+'</li>').join("")+'</ul></details>'}).join("")+'</div></div>';
}

/* ----- Invitations ----- */
function admInvites(){
 admShell("admin-invitations","Invitations","Les e-mails envoyés aux clients, et ce qu’ils en ont fait.");
 return admCall("admin_invites",null,r=>{
  $("#adm").innerHTML='<div class="card">'+(r.invites.length?'<ul class="admList inv">'+r.invites.map(i=>'<li><div class="who2">'+(i.plan?'<a href="#admin-plan-'+i.plan+'">'+esc(i.client)+'</a>':'<b>'+esc(i.client)+'</b>')+'<span class="small">'+esc(i.email)+(i.modele?" · "+esc(i.modele):"")+'</span></div><div class="tags">'+(i.plan?mailTag(i.mail):'<span class="badge st-brouillon">Annulée</span>')+'</div><div class="small">'+(i.motif?esc(i.motif):!i.plan&&!i.ouvert?"":i.ouvert?"Plan ouvert le "+jour(i.ouvert):i.compte?"Compte activé, plan pas encore ouvert":"Mot de passe pas encore choisi")+'</div><div class="small when">Envoyée le '+jour(i.sent_at)+'</div></li>').join("")+'</ul>':'<div class="empty"><p><b>Aucune invitation envoyée.</b></p><p>Le client reçoit un e-mail avec un bouton qui ouvre son business plan.</p></div>')+'</div>';
 });
}
function admInviteForm(tpl){
 admShell("","Inviter un client","Son business plan est préparé à partir du modèle choisi, puis il reçoit un e-mail pour l’ouvrir.");
 return admCall("admin_templates",null,r=>{
  $("#adm").innerHTML='<form id="admInv" class="card" novalidate><div class="grid2"><div class="f"><label for="iN">Nom du client</label><input type="text" id="iN" autocomplete="off" placeholder="Prénom et nom"></div><div class="f"><label for="iE">E-mail</label><input type="email" id="iE" autocomplete="off" placeholder="nom@domaine.com"></div><div class="f"><label for="iM">Modèle de départ</label><select id="iM"><option value="">Choisir un modèle</option>'+r.templates.map(t=>'<option value="'+t.id+'"'+(t.id==tpl?" selected":"")+'>'+esc(t.nom)+'</option>').join("")+'</select></div><div class="f"><label for="iT">Titre du plan (facultatif)</label><input type="text" id="iT" placeholder="Business plan de + nom du client"></div><div class="f full"><label for="iW">Un mot pour le client (facultatif)</label><textarea id="iW" rows="3" placeholder="Il apparaîtra dans l’e-mail."></textarea></div></div><p class="note">Si cette adresse a déjà un compte, le plan s’ajoute à ce compte. Sinon le client choisit son mot de passe à la première visite. L’e-mail lui dit que son conseiller peut lire le brouillon.</p><p id="admOut" class="msg err" role="alert"></p><div class="acts"><button class="btn navy" type="submit">Envoyer l’invitation</button><button class="btn" type="button" data-nav="admin-invitations">Annuler</button></div></form>';
  $("#admInv").addEventListener("submit",async e=>{
   e.preventDefault();const b=e.target.querySelector("[type=submit]"),v={nom:$("#iN").value.trim(),email:$("#iE").value.trim(),modele:+$("#iM").value,titre:$("#iT").value.trim(),note:$("#iW").value.trim()};
   const miss=!v.nom?"Indiquez le nom du client.":!/^\S+@\S+\.\S+$/.test(v.email)?"Indiquez une adresse e-mail valide, par exemple nom@domaine.com.":!v.modele?"Choisissez le modèle de départ.":"";
   if(miss){$("#admOut").textContent=miss;return}
   $("#admOut").textContent="";b.disabled=true;b.textContent="Envoi…";
   try{const r=await api("admin_invite",v);toast(r.envoye?"Invitation envoyée à "+v.email+".":"E-mail non envoyé : "+r.message);admPlan=null;go("admin-plan-"+r.id)}
   catch(x){if(b.isConnected){b.disabled=false;b.textContent="Envoyer l’invitation";$("#admOut").textContent=x.message}else toast(x.message)}
  });
 });
}

/* ----- Modèles ----- */
function admModels(){
 admShell("admin-modeles","Modèles","Les plans de départ proposés aux clients. « Sur le site » les montre dans « Mes business plans ».");
 return admCall("admin_templates",null,r=>{
  $("#adm").innerHTML='<div class="card">'+(r.templates.length?'<ul class="admList mod">'+r.templates.map(t=>'<li><div class="who2"><b>'+esc(t.nom)+'</b><span class="small">'+esc(t.description)+'</span></div><div class="small">'+esc(t.remplies)+' rubriques remplies<br>'+t.plans+(t.plans>1?" plans créés":" plan créé")+'</div><label class="chk"><input type="checkbox" data-tplv="'+t.id+'"'+(t.visible?" checked":"")+'> Sur le site</label><div class="acts"><button class="btn sm navy" data-nav="admin-inviter-'+t.id+'">Inviter</button><a class="btn sm" target="_blank" rel="noopener" href="'+esc(window.cogestoClient.odoo("cogesto_online.template_action",t.id))+'">Modifier dans Odoo</a></div></li>').join("")+'</ul>':'<div class="empty"><p>Aucun modèle.</p></div>')+'</div>';
 });
}

/* ----- Administrateurs ----- */
let admUsers=null;
function admAdmins(){
 admShell("admin-admins","Gestion des admins","Les personnes de Cogesto qui voient tous les business plans des clients et peuvent leur répondre.");
 return admCall("admin_admins",null,r=>{admUsers=r;admAdminsDraw()});
}
function admAdminsDraw(){
 const r=admUsers,seul=r.admins.length<2;
 $("#adm").innerHTML='<div class="card"><h3>Administrateurs</h3><ul class="admList gens">'+r.admins.map(u=>'<li><div class="who2"><b>'+esc(u.nom)+(u.moi?' <span class="ownerTag">Vous</span>':"")+'</b><span class="small">'+esc(u.login)+'</span></div><div class="small">'+(u.vu?"Vu le "+jour(u.vu):"Jamais connecté")+'</div><div class="acts"><button class="btn sm" data-act="admAsk" data-on="0" data-id="'+u.id+'"'+(seul?" disabled":"")+' aria-label="Retirer '+esc(u.nom)+'">Retirer</button></div></li>').join("")+'</ul>'+(seul?'<p class="note">Il faut toujours au moins un administrateur.</p>':"")+'</div>'+
 '<div class="grid2"><div class="card"><h3>Ajouter un administrateur</h3>'+(r.autres.length?'<div class="f"><label for="admWho">Utilisateur de Cogesto</label><select id="admWho"><option value="">Choisir une personne</option>'+r.autres.map(u=>'<option value="'+u.id+'">'+esc(u.nom)+' ('+esc(u.login)+')</option>').join("")+'</select></div><p id="admOut" class="msg err" role="alert"></p><button class="btn navy" data-act="admAsk" data-on="1">Ajouter</button>':'<p>Tous les utilisateurs de Cogesto sont déjà administrateurs.</p>')+'<p class="note">La liste montre les personnes qui ont un compte utilisateur dans l’Odoo de Cogesto. Un compte client ne peut pas devenir administrateur.</p></div>'+
 '<div class="card"><h3>Historique</h3>'+(r.journal.length?'<ul class="plain admLog">'+r.journal.map(j=>'<li><b>'+esc(j.texte)+'</b><span class="small">par '+esc(j.auteur)+' · '+fmtDate(j.created_at)+'</span></li>').join("")+'</ul>':'<p class="small">Aucun changement pour l’instant.</p>')+'<p class="note">Un changement fait directement dans Odoo n’apparaît pas ici.</p></div></div>';
}
/* Donner ou retirer l'accès passe toujours par cette confirmation */
function admAsk(b){
 const on=b.dataset.on=="1",id=on?+$("#admWho").value:+b.dataset.id,u=(on?admUsers.autres:admUsers.admins).find(x=>x.id==id);
 if(!u){$("#admOut").textContent="Choisissez une personne.";return}
 const o=$("#admOut");if(o)o.textContent="";
 const d=document.createElement("dialog");d.className="admDlg";d.setAttribute("aria-labelledby","admDlgT");
 d.innerHTML='<h3 id="admDlgT">'+(on?"Donner l’accès à ":"Retirer l’accès à ")+esc(u.nom)+' ?</h3><p>'+(on?"Cette personne verra <b>tous les business plans des clients</b>. Elle pourra leur répondre, inviter des clients, et ajouter ou retirer des administrateurs.":u.moi?"C’est votre compte. Vous ne verrez plus les dossiers des clients, et un autre administrateur devra vous rendre l’accès.":"Cette personne ne verra plus les dossiers des clients. Son compte Odoo reste ouvert.")+'</p><p class="small">'+esc(u.login)+'</p><p class="msg err" role="alert"></p><div class="acts"><button class="btn '+(on?"navy":"danger armed")+'" type="button" data-ok>'+(on?"Donner l’accès":"Retirer l’accès")+'</button><button class="btn" type="button" data-no>Annuler</button></div>';
 ($("#vApp").closest(".ec-app")||document.body).appendChild(d);
 d.addEventListener("close",()=>d.remove());d.querySelector("[data-no]").onclick=()=>d.close();
 d.querySelector("[data-ok]").onclick=async e=>{
  const k=e.currentTarget;k.disabled=true;d.querySelector(".msg").textContent="";
  try{await api("admin_admin_set",{id,on,confirme:true})}catch(x){k.disabled=false;d.querySelector(".msg").textContent=x.message;return}
  d.close();
  if(!on&&u.moi){location.hash="mes-plans";location.reload();return}
  toast(on?u.nom+" est administrateur.":"Accès retiré à "+u.nom+".");
  if(location.hash=="#admin-admins")admAdmins();
 };
 d.showModal();d.querySelector("[data-no]").focus();
}

async function admAct(a,b){
 if(a=="admAsk")return admAsk(b);
 if(a=="admVue"){admF.vue=b.dataset.v==admF.vue?"":b.dataset.v;if(!b.dataset.v)admF.q="";return admDraw()}
 const out=$(a=="admReply"?"#admOut":"#admOut2");
 if(a=="admCancel"&&!armed(b))return;
 if(b.disabled)return;
 if(out)out.textContent="";b.disabled=true;
 try{
  if(a=="admReply"){const s=$("#admSt"),d=s?s.value:"keep",m=$("#admMsg").value.trim();if(d=="keep"&&!m)throw new Error("Écrivez un message ou choisissez un statut.");await api("admin_review",{id:admPlan.id,decision:d,message:m});toast("Réponse publiée dans le dossier du client.");await admReload()}
  if(a=="admResend"){const r=await api("admin_invite",{id:admPlan.id,email:$("#admMail").value.trim()});toast(r.envoye?"Invitation renvoyée.":"E-mail non envoyé : "+r.message);await admReload()}
  if(a=="admCancel"){await api("admin_cancel",{id:admPlan.id});admPlan=null;toast("Invitation annulée.");go("admin")}
 }catch(x){if(out&&out.isConnected)out.textContent=x.message;else toast(x.message)}
 finally{if(b.isConnected)b.disabled=false}
}
document.addEventListener("input",e=>{if(e.target.id=="admQ"){admF.q=e.target.value;admRows()}});
document.addEventListener("change",async e=>{
 const t=e.target;
 if(t.id=="admV"){admF.vue=t.value;return admDraw()}
 if(t.dataset&&t.dataset.tplv){t.disabled=true;try{await api("admin_template_visible",{id:+t.dataset.tplv,on:t.checked});toast(t.checked?"Modèle proposé sur le site.":"Modèle retiré du site.")}catch(x){t.checked=!t.checked;toast(x.message)}t.disabled=false}
});
