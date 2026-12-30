/**
 * The business plan as a PDF, and what every export prints.
 *
 * The prototype photographed the preview to make its PDF. On the site that
 * lost the whole layout (the document's styles only apply inside `.ec-plan`),
 * and long plans exceed the picture size phones accept. The PDF is now laid
 * out with real text by `business-plan/document-pdf.js`, from the same HTML as
 * the preview.
 *
 * It also keeps the form's own wording out of the document: no question as a
 * heading, no "À compléter." line, no heading for a part left empty.
 *
 * The two FSRP documents carry plain numbered titles like the standard one:
 * no "Étape 1", "Point 1" or roman numerals, and the same table of contents.
 * The "Fiche de présentation" of the small one has no number.
 */
import { swap } from "./espace-odoo-guide"

const PDF_EXPORT = String.raw`/* ---------- Export PDF en fichier ---------- */
async function pdfExport(btn){await busy(btn,async(dlBlob)=>{
 try{
  const [L,make]=await Promise.all([loadLib("pdf","jspdf"),loadLib("pdfdoc","BP_PDF")]);
  const box=document.createElement("div");box.innerHTML=printHTML();
  const nom=String(P.s.nom||P.name||"Business plan").trim();
  const blob=await make(box,{jsPDF:L.jsPDF,nom,props:{title:/^business plan/i.test(nom)?nom:nom+" · Business plan",author:"Cogesto Consulting",creator:"Cogesto Consulting",keywords:bpPayload()}});
  dlBlob(fname()+".pdf",blob);toast("PDF téléchargé.");
 }catch(e){console.error(e);toast(/dossier a changé/.test(e&&e.message)?e.message:"Le PDF n'a pas pu être préparé. Vérifiez votre connexion, puis réessayez.")}
})}

`

const HELPERS = String.raw`
/* ---------- Ce que les exports impriment ---------- */
/* Intitulés du document quand celui du formulaire est une question */
const DOC_LABEL={maturite:"Stade de l'offre",validation:"Validation de la demande"};
const docLabel=x=>DOC_LABEL[x[0]]||x[1];
const finFilled=f=>!!((f.inv||[]).some(r=>num(r.m))||num(f.ca1)||num(f.apport)||num(f.subv)||num(f.emp)||(f.ext||[]).some(r=>num(r.m))||(f.pers||[]).some(r=>num(r.s)));
const secFilled=x=>x.id=="finances"?finFilled(P.fin):(x.f||[]).some(k=>k[0]!="format"&&String(P.s[k[0]]||"").trim());
/* Les deux formats FSRP portent le nom de leur guichet. Les valeurs enregistrées dans les plans (FMT_FP, FMT_FM) ne changent pas. */
const GUICHET={[FMT_FP]:"Guichet 1 : Entreprise individuelle ou TPE",[FMT_FM]:"Guichet 2 : PME"};
const fmtLabel=o=>GUICHET[o]?"FSRP · "+GUICHET[o]:o;
/* Au-delà de 28,5 millions FCFA, le sous-projet relève du Guichet 3 */
const guichetDoc=cout=>(fmtOf()==FMT_FM&&cout>28500000?"Guichet 3 : PME":GUICHET[fmtOf()]).toUpperCase();
/* L'aperçu signale ce qui reste « À compléter » ; les fichiers téléchargés ne l'impriment pas */
function printHTML(){
 const h=docHTML();if(!isFSRP()||guided())return h;
 const box=document.createElement("div");box.innerHTML=h;trimDoc(box,P.s);return box.innerHTML;
}
`

/** Titles of the FSRP documents (TPE and PME), in the style of the standard one. */
function plainTitles(source: string) {
  const from = source.indexOf("\nfunction canevasFSRP(){")
  const to = source.indexOf("\nfunction dl(name", from)
  if (from < 0 || to < from) throw new Error("FSRP document missing")
  let doc = source.slice(from, to)
  const on = (
    find: RegExp,
    count: number,
    replace: (m: Array<string>) => string
  ) => {
    const found = doc.match(find)?.length ?? 0
    if (found !== count)
      throw new Error(
        `FSRP titles: expected ${count} match(es), found ${found}: ${find}`
      )
    doc = doc.replace(find, (...m) => replace(m as Array<string>))
  }
  const roman: Record<string, string> = {
    I: "1",
    II: "2",
    III: "3",
    IV: "4",
    V: "5",
    VI: "6",
    VII: "7",
  }

  // Table of contents: the numbered list of the standard document
  on(
    /<div class="toc2">((?:<p>.*?<\/p>)+)<\/div>/g,
    2,
    (m) =>
      `<ol class="toc">${m[1]
        .split("</p>")
        .map((p) => p.replace("<p>", ""))
        .filter((p) => p && !p.startsWith("&nbsp;"))
        .map((p) =>
          p
            .replace(/^(?:Étape \d|[IVX]+)\. /, "")
            .replace(
              "de votre entreprise ou projet",
              "de l\\'entreprise ou du projet"
            )
        )
        .map((p) => `<li>${p}</li>`)
        .join("")}</ol>`
  )
  // TPE: the "fiche" comes first and has no number, the parts are 1 to 4
  on(
    /<ol class="toc"><li>(Fiche de présentation du sous-projet)<\/li>/g,
    1,
    (m) => `<p class="toc0">${m[1]}</p><ol class="toc">`
  )
  on(/<h2>Étape (\d)\. /g, 4, (m) => `<h2>${m[1]}. `)
  on(/<h4>Point \d\. /g, 11, () => "<h4>")
  // PME
  on(/<h2>([IVX]+)\. /g, 7, (m) => `<h2>${roman[m[1]]}. `)
  on(
    /de votre entreprise ou projet<\/h2>/g,
    1,
    () => "de l\\'entreprise ou du projet</h2>"
  )
  on(/<h4>IV\.(\d) /g, 2, (m) => `<h4>4.${m[1]} `)
  on(/<h4>\d\. |H\("\d\. /g, 11, (m) => m[0].replace(/\d\. /, ""))
  on(/\(partie (V|VII)\)/g, 3, (m) => `(partie ${roman[m[1]]})`)
  return source.slice(0, from) + doc + source.slice(to)
}

export function pdfJs(source: string) {
  let js = source
  const on = (find: string, replace: string) => {
    js = swap(js, find, replace)
  }

  // PDF file
  const from = js.indexOf("/* ---------- Export PDF en fichier ---------- */")
  const to = js.indexOf("/* ---------- Démarrage ---------- */")
  if (from < 0 || to < from) throw new Error("PDF export section missing")
  js = js.slice(0, from) + PDF_EXPORT + js.slice(to)
  on(
    ' pdf:["/espace-client-app/business-plan/vendor/html2pdf.bundle.min.js","https://cdn.jsdelivr.net/npm/html2pdf.js@0.12.1/dist/html2pdf.bundle.min.js"],',
    ' pdf:["/espace-client-app/business-plan/vendor/jspdf.umd.min.js","https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js"],\n pdfdoc:["/espace-client-app/business-plan/document-pdf.js?v=2"],'
  )

  // Titles of the FSRP documents, and what refers to them
  js = plainTitles(js)
  on(
    "||/^(II|III|IV|V|VI|VII)\\. /.test(n.textContent)||/^Étape [2-4]\\./.test(n.textContent)",
    ""
  )
  // On screen, the parts of the form are not called "étape" either
  on(
    "se déposent dans l\\'étape « Suivi du dossier »",
    "se déposent dans la partie « Suivi du dossier »"
  )
  on(
    "une étape « Fiche FSRP-SN » et une étape « Marché",
    "une partie « Fiche FSRP-SN » et une partie « Marché"
  )
  on(
    "aussi en changer à l'étape 1.",
    "aussi en changer dans la première partie."
  )
  on(
    "saisis dans les étapes précédentes",
    "saisis dans les parties précédentes"
  )

  // The FSRP formats are named after their "guichet"
  on(
    '"select",["",FMT_STD,FMT_FM,FMT_FP]]',
    '"select",["",FMT_STD,FMT_FP,FMT_FM]]'
  )
  on(
    `value="'+esc(o)+'">'+(o||"Choisir…")+'</option>'`,
    `value="'+esc(o)+'">'+(fmtLabel(o)||"Choisir…")+'</option>'`
  )
  on(
    '(small?"SOUS-PROJET DE PETITE TAILLE":"SOUS-PROJET DE MOYENNE OU GRANDE TAILLE")',
    "guichetDoc(cout)"
  )
  on(
    "passera au format FSRP-SN (moyenne ou grande taille).",
    "passera au format « FSRP · Guichet 2 : PME »."
  )
  on(
    `esc(String(v).slice(0,220))+(String(v).length>220`,
    `esc(fmtLabel(String(v)).slice(0,220))+(String(v).length>220`
  )

  // What is printed
  on("\nfunction docHTML(){", `\n${HELPERS.trim()}\nfunction docHTML(){`)
  on(
    'const parts=SECTIONS.filter(x=>x.id!="document"&&x.id!="suivi");',
    'const parts=SECTIONS.filter(x=>x.id!="document"&&x.id!="suivi"&&secFilled(x));'
  )
  on(
    'const order=["synthese",...parts.map(x=>x.id).filter(x=>x!="synthese")];\n h+=',
    'const order=parts.map(x=>x.id).sort((a,b)=>(b=="synthese")-(a=="synthese"));\n if(!order.length)h+=\'<p>Ce business plan ne contient pas encore de réponses.</p>\';else h+='
  )
  on(
    'sec.f.forEach(x=>{const v=String(s[x[0]]||"").trim();if(v)h+=(id=="synthese"&&x[0]=="resume"?"":\'<h4>\'+x[1]+\'</h4>\')',
    'sec.f.forEach(x=>{const v=String(s[x[0]]||"").trim();if(v&&x[0]!="format")h+=(id=="synthese"&&x[0]=="resume"?"":\'<h4>\'+docLabel(x)+\'</h4>\')'
  )
  on("A.push({k:x[0],l:x[1],", "A.push({k:x[0],l:docLabel(x),")
  on(
    '"Total","",[c.invTot,0,c.dot[0]],"tot"]',
    '"Total","",[c.invTot,null,c.dot[0]],"tot"]'
  )
  on(
    `r[3].map(v=>'<td class="num'+(v<-0.5?" neg":"")+'">'+fm(v)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>'}\nconst Y3`,
    `r[3].map(v=>'<td class="num'+(v<-0.5?" neg":"")+'">'+(v===null?"":fm(v))+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>'}\nconst Y3`
  )
  on(
    'Les rubriques sans réponse ne sont pas imprimées.</p>\':"")',
    'Les rubriques sans réponse ne sont pas imprimées.</p>\':isFSRP()?\'<p class="note">Les mentions « À compléter » vous signalent ce qui manque. Elles ne sont pas imprimées dans les fichiers téléchargés.</p>\':"")'
  )

  on(
    "<li>Autofinancement (résultat net + amortissements) : '",
    "<li>Autofinancement (résultat net + amortissements'+(c.rep_[0]>0.5?' − quote-part de subvention':'')+') : '"
  )
  on(
    'const fname=()=>(P.s.nom||P.name||"business-plan").normalize',
    'const fname=()=>(P.s.nom||P.name||"business-plan").replace(/œ/g,"oe").replace(/Œ/g,"Oe").replace(/[ŋŊ]/g,"n").normalize'
  )

  // Word: every numbered part starts a page, except one that follows the contents
  on(
    "pageBreakBefore:(/^\\d+\\. /.test(n.textContent)&&!/^1\\. /.test(n.textContent))",
    'pageBreakBefore:/^\\d+\\. /.test(n.textContent)&&!(n.previousElementSibling&&n.previousElementSibling.classList.contains("toc"))'
  )

  // The other files print the same document
  on(
    'const box=document.createElement("div");box.innerHTML=docHTML();\n const out=[]',
    'const box=document.createElement("div");box.innerHTML=printHTML();\n const out=[]'
  )
  on(
    "'</style></head><body>'+docHTML().replace(",
    "'</style></head><body>'+printHTML().replace("
  )
  on(
    `<article class="doc">'+docHTML()+'</article>`,
    `<article class="doc">'+printHTML()+'</article>`
  )

  // A file read back by its headings recognises the new ones
  on(
    'demande:"votre demande|besoin financier"};',
    'demande:"votre demande|besoin financier",maturite:"stade de l offre",validation:"validation de la demande"};'
  )
  return js
}
