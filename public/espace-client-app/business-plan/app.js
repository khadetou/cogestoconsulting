{
/* ---------- Contenu méthodologique ---------- */
const FORMES=["","Entreprise individuelle","SUARL","SARL","SAS","SASU","SA","GIE","Société coopérative","Pas encore créée"];
const FMT_STD="Standard Cogesto (SYSCOHADA)",FMT_FM="FSRP-SN · sous-projet de moyenne ou grande taille",FMT_FP="FSRP-SN · sous-projet de petite taille";
const ALL_SECTIONS=[
 {id:"projet",t:"Le projet et le promoteur",lead:"Qui porte le projet, de quoi il s'agit et où vous voulez aller.",
  tip:"Le banquier lit d'abord cette partie : il veut savoir à qui il prête. Parlez de vous sans fausse modestie. Vos années de métier, ce que vous avez déjà réussi, pourquoi c'est vous qui portez ce projet.",
  f:[["format","Format du business plan","select",["",FMT_STD,FMT_FP,FMT_FM]],["nom","Nom de l'entreprise ou du projet","text"],["promoteur","Promoteur(s)","text","Nom et prénom, fonction"],["contact","Téléphone et e-mail","text"],["lieu","Localisation","text","Ville, quartier"],["forme","Forme juridique","select",FORMES],["stade","Stade du projet","select",["","Idée","En création","Démarrage (moins de 2 ans)","Développement / extension"]],["activite","Description de l'activité","area","En quelques phrases : que faites-vous, pour qui, comment ?",1],["origine","Genèse du projet et parcours du promoteur","area","D'où vient l'idée ? Quelles expériences et compétences vous y préparent ?",1],["mission","Mission et vision","area","Ce que l'entreprise veut apporter et ce qu'elle veut devenir dans 5 ans."],["objectifs","Objectifs à 3 ans","area","Chiffre d'affaires visé, emplois créés, zones couvertes, étapes clés."]]},
 {id:"offre",t:"Produits et services",lead:"Ce que vous vendez et pourquoi les clients le choisiront.",
  tip:"Décrivez ce que le client achète vraiment. Une gérante de restaurant n'achète pas seulement un poulet : elle achète une heure gagnée chaque matin. Le prix, lui, doit couvrir vos coûts et rester cohérent avec ce que le client paie déjà ailleurs.",
  f:[["produits","Produits ou services proposés","area","Gamme, conditionnements, formules.",1],["probleme","Le besoin auquel vous répondez","area","Quel problème réglez-vous pour vos clients ?"],["valeur","Votre différence","area","Qualité, prix, proximité, délai, innovation… ce qui vous distingue."],["prix","Prix de vente et logique de fixation","area","Prix unitaires, marges, comparaison avec la concurrence."],["maturite","Où en est l'offre ?","select",["","Idée ou prototype","Testée auprès de clients","Déjà commercialisée"]]]},
 {id:"marche",t:"Étude de marché",lead:"La preuve que la demande existe et que vous pouvez la capter.",
  tip:"Trois vraies conversations avec des clients valent mieux qu'une page de statistiques générales. Si vous avez des bons de commande, des lettres d'intention ou des ventes test, citez-les : rien ne rassure davantage un financeur.",
  f:[["secteur","Le secteur d'activité","area","Taille, tendances, réglementation, saisonnalité.",1],["zone","Zone géographique visée","text"],["cible","Clients cibles","area","Particuliers, entreprises, administrations ? Qui sont-ils, combien sont-ils, comment achètent-ils ?"],["concurrence","Concurrence","area","Principaux concurrents, leurs forces et leurs faiblesses, produits de substitution.",1],["validation","Comment avez-vous validé la demande ?","area","Enquêtes, précommandes, ventes test, partenaires déjà engagés."],["hypVentes","Hypothèses de ventes","area","Nombre de clients, volumes et paniers moyens qui justifient votre chiffre d'affaires."]]},
 {id:"commercial",t:"Stratégie commerciale",lead:"Comment vous allez faire connaître l'offre et vendre.",
  tip:"Soyez concret : qui vend, où, combien de clients par semaine. Si le chiffre d'affaires du volet financier ne s'appuie sur aucun plan de vente, le banquier le verra tout de suite.",
  f:[["canaux","Canaux de distribution","area","Vente directe, boutique, revendeurs, grandes surfaces, en ligne, export…"],["communication","Communication","area","Réseaux sociaux, WhatsApp, radio, salons, bouche-à-oreille, affichage."],["force","Organisation de la vente","area","Qui vend ? Objectifs, rémunération, suivi des clients."],["partenaires","Partenariats stratégiques","area","Fournisseurs clés, distributeurs, institutions, programmes d'appui."],["fidelisation","Fidélisation","area","Service après-vente, programmes de fidélité, abonnements."]]},
 {id:"operations",t:"Plan opérationnel",lead:"Les moyens concrets pour produire et livrer.",
  tip:"Commencez par ce dont vous avez besoin le premier jour. L'usine idéale attendra. Pensez aussi aux coupures d'électricité, aux délais d'importation des équipements et à la saisonnalité de vos matières premières.",
  f:[["local","Locaux","area","Surface, statut (location, propriété), loyer, aménagements nécessaires."],["equipements","Équipements et matériel","area","Liste et état (neuf, occasion), fournisseurs, délais de livraison."],["appro","Approvisionnement","area","Matières premières, fournisseurs, conditions de paiement, stocks."],["process","Processus de production ou de prestation","area","Les grandes étapes, les capacités, les délais.",1],["qualite","Qualité, normes et autorisations","area","Autorisations sanitaires, normes, certifications, licences."]]},
 {id:"equipe",t:"Organisation et équipe",lead:"Qui fait quoi dans l'entreprise, et qui vous épaule.",
  tip:"Un projet se finance d'abord sur la qualité de son équipe. S'il vous manque une compétence (gestion, vente, technique), dites comment vous allez la combler : recrutement, associé, mentor ou cabinet.",
  f:[["dirigeant","Profil du dirigeant","area","Formation, expérience, réalisations.",1],["equipeCle","Équipe clé","area","Associés, responsables, compétences de chacun."],["recrutement","Plan de recrutement","area","Postes à pourvoir et calendrier."],["appui","Encadrement et appui","area","Expert-comptable, conseiller, mentor, conseil d'administration, incubateur."]]},
 {id:"juridique",t:"Cadre juridique et fiscal",lead:"Le statut de l'entreprise et ses obligations.",
  tip:"La forme juridique a des conséquences sur votre responsabilité, votre fiscalité et votre accès au crédit. Faites valider ce choix par un professionnel avant d'immatriculer l'entreprise.",
  f:[["statut","Choix de la forme juridique et capital","area","Pourquoi cette forme ? Montant du capital, répartition entre associés."],["formalites","Formalités","area","Immatriculation (RCCM, NINEA), autorisations et licences, état d'avancement."],["fiscal","Régime fiscal envisagé","area","Régime simplifié ou réel, TVA, avantages éventuels (code des investissements, zones économiques)."],["social","Obligations sociales","area","Déclaration des salariés (IPRES, Caisse de sécurité sociale), contrats de travail."],["marque","Propriété intellectuelle","area","Dépôt de marque ou de brevet (OAPI), noms de domaine."]]},
 {id:"risques",t:"Risques et analyse SWOT",lead:"Regarder les difficultés en face et prévoir les parades.",
  tip:"Un plan qui ne cite aucun risque inquiète plus qu'il ne rassure. Montrez que vous avez regardé ce qui peut mal tourner, et ce que vous ferez si cela arrive.",
  f:[["forces","Forces","area","Ce qui joue en votre faveur, en interne."],["faiblesses","Faiblesses","area","Ce qui vous manque aujourd'hui."],["opportunites","Opportunités","area","Évolutions du marché, politiques publiques, nouveaux besoins."],["menaces","Menaces","area","Concurrence, prix des intrants, réglementation, climat."],["risques","Principaux risques et mesures prévues","area","Pour chaque risque : probabilité, impact et ce que vous ferez.",1]]},
 {id:"fsrp1",fsrp:1,t:"Fiche FSRP-SN et description du sous-projet",lead:"Les rubriques propres au canevas du FSRP-SN : identification du sous-projet, puis sa description détaillée.",
  tip:"Le comité de sélection lit la fiche de présentation avant tout le reste. Remplissez-la avec soin, même les cases qui paraissent administratives : une pièce manquante ou une localisation floue suffit à retarder un dossier. Pour les tableaux, écrivez une ligne par élément et séparez les colonnes par un point-virgule.",
  f:[["titreSP","Titre du sous-projet","text"],["chaine","Chaîne de valeur / filière","select",["","Céréales sèches (mil, sorgho, maïs)","Riz","Horticulture (oignon, pomme de terre, banane…)","Viandes","Lait","Œufs et aviculture","Autre"]],["zoneProd","Zone de production","select",["","Vallée du Fleuve Sénégal","Niayes","Zone sylvopastorale (Ferlo)","Bassin arachidier","Nord Bassin arachidier","Basse et Moyenne Casamance","Haute Casamance et Sénégal oriental","Autre zone"]],
   ["region","Région","text"],["departement","Département","text"],["commune","Commune","text"],["village","Village","text"],["gps","Coordonnées géographiques","text","Latitude, longitude"],
   ["categorie","Catégorie de promoteur","select",["","PME","Coopérative","Organisation de producteurs","GIE","Entreprise individuelle","Autre"]],["profil","Profil du porteur","select",["","Individuel","Femme","Jeune","Groupe","Groupe de femmes","Diplômé(e)s"]],["genre","Genre du porteur","select",["","Femme","Homme","Mixte (groupement)"]],["age","Âge du porteur","text"],
   ["dateCreation","Date de création de la structure","text"],["representant","Représentant légal (nom et fonction)","text"],["responsable","Responsable du sous-projet, s'il est différent (nom et fonction)","text"],["adresse","Adresse","text"],
   ["dateDemarrage","Date de démarrage prévue","text","Durée de mise en œuvre : 2 ans au plus"],["dateFin","Date de fin prévue","text"],
   ["experience","Expérience du promoteur","area","Années de métier, campagnes déjà conduites, références."],["formationEnv","Formation et encadrement envisagés","area","Plan d'affaires, gestion, marketing, techniques de production ou de transformation, test de produits…"],
   ["docsAdmin","Documents administratifs fournis","area","RCCM, NINEA, statuts, récépissé, procès-verbal d'assemblée…"],["agroeco","Fiche de progrès agroécologique jointe","select",["","Oui","Non"]],["foncier","Attestation de détention foncière jointe","select",["","Oui","Non"]],
   ["existants","Investissements existants","area","Un bien par ligne : désignation ; quantité ; valeur estimée en FCFA"],
   ["contexte","Contexte et justification","area","Pourquoi ce sous-projet doit être financé, et maintenant.",1],["pertinence","Pertinence","area","En quoi il répond aux besoins et aux contraintes de la chaîne de valeur et de la zone ciblées."],
   ["objectifsSP","Objectifs global et spécifiques","area","Par exemple : réduire les pertes post-récolte, créer des emplois dans la zone, introduire une technologie adaptée au climat."],["resultats","Résultats attendus","area","Ce que la subvention permettra d'obtenir, résultat par résultat."],
   ["activitesSP","Activités prévues","area","Les actions concrètes qui produiront ces résultats."],["mecanisme","Mécanisme de mise en œuvre","area","Méthode, organisation et répartition des rôles."],
   ["moyensActuels","Moyens de production actuels","area","Équipements, lignes de conditionnement ou de transformation déjà en place."],["moyensNouveaux","Moyens de production nouveaux","area","Ce qui sera acquis pour augmenter la capacité de production, de conditionnement ou de transformation."],
   ["produitsTransf","Produits fabriqués ou transformés","area","Riz, maïs, pomme de terre, œuf, poisson frais ou séché… Précisez les volumes."],["innovation","Innovation","area","Process utilisés aujourd'hui, puis process innovants après le projet : organisation, digital, traçabilité, nouveaux produits."],
   ["impactEnv","Impact environnemental","area","Pratiques améliorées, impacts négatifs possibles et mesures prévues pour les gérer."],["impactSocEco","Impact économique et social","area","Revenus, compétitivité, nouveaux marchés, emplois."],["genreInclusion","Femmes, jeunes et personnes vulnérables","area","Leur place dans la gouvernance, l'emploi et les retombées du projet."],
   ["calendrier","Calendrier de mise en œuvre (tableau 1)","area","Une activité par ligne : activité ; début ; fin ; responsable"],["suiviEval","Suivi-évaluation","area","Dispositif de suivi et structures d'accompagnement après le financement."],
   ["durabilite","Durabilité et visibilité","area","Comment le projet tiendra après la subvention, ses effets d'entraînement, sa communication."],["capacite","Capacité opérationnelle","area","Expérience en coordination, gestion financière et suivi de projets."],
   ["cadreSuivi","Cadre de suivi des résultats (tableau 2)","area","Un résultat par ligne : résultat ; indicateur ; situation de départ ; cible ; source de vérification"]]},
 {id:"fsrp2",fsrp:1,t:"Marché, marketing, technique et risques (FSRP)",lead:"Les compléments que le canevas FSRP-SN demande en plus des rubriques générales déjà remplies.",
  tip:"Inutile de tout réécrire : la clientèle, la concurrence, les canaux, les locaux ou l'équipe saisis dans les parties précédentes sont repris automatiquement aux bons endroits du plan FSRP. Ici, on ajoute seulement ce que le canevas demande en plus.",
  f:[["methode","Hypothèses et méthode de l'étude de marché","area","Produit pré-ciblé, marché visé, méthodes utilisées (questionnaire, étude documentaire, étude de la concurrence…)."],["approche","Approche générale du marché","area","Marché cible, potentiel et réel ; menaces et opportunités. Citez vos sources."],
   ["demandeCar","Caractéristiques de la demande","area","Volume, évolution, tendances de consommation, prescripteurs."],["environnement","Environnement des affaires","area","Cadre légal et réglementaire, facteurs externes, évolution des technologies."],
   ["emplois","Création d'emplois","area","Emplois directs déjà créés et à créer. Le personnel saisi au plan financier est repris automatiquement."],["partMarche","Part de marché visée","text"],
   ["segments","Segments de clientèle et positionnement","area"],["identite","Nom, logo, couleurs, message et slogan","area"],
   ["mix","Marketing-mix par segment","area","Un segment par ligne : segment ; produit proposé ; prix ; lieu de distribution ; communication"],["planMkt","Plan marketing et actions commerciales","area","Une action par ligne : action ; période ; coût en FCFA"],
   ["moyensMkt","Moyens et partenaires des actions commerciales","area"],["fournisseurs","Fournisseurs et sous-traitants","area","Liste, devis obtenus, tarifs, conditions négociées."],
   ["r_env","Risques liés à l'environnement général","area"],["s_env","Traitement de ces risques","area"],["r_mar","Risques liés au marché","area"],["s_mar","Traitement de ces risques","area"],
   ["r_out","Risques liés aux outils opérationnels (matériel, informatique)","area"],["s_out","Traitement de ces risques","area"],["r_pers","Risques liés aux personnes","area"],["s_pers","Traitement de ces risques","area"],
   ["r_tiers","Risques liés aux tiers","area"],["s_tiers","Traitement de ces risques","area"],["r_autre","Autres risques","area"],["s_autre","Traitement de ces risques","area"],
   ["remarques","Remarques particulières","area"]]},
 {id:"finances",t:"Plan financier",lead:"Vos hypothèses chiffrées et les états prévisionnels sur 3 ans, au format du SYSCOHADA révisé.",
  tip:"Partez de vos hypothèses de ventes et restez prudent : un chargé d'affaires repère vite un chiffre d'affaires gonflé. Mieux vaut un prévisionnel modeste, et tenu. Tous les montants sont en FCFA hors taxes."},
 {id:"synthese",t:"Résumé exécutif",lead:"Une page, écrite en dernier, qui donne envie de lire la suite.",
  tip:"En une page, le lecteur doit comprendre le projet, le marché, l'équipe, les chiffres clés et votre demande. Le bouton ci-dessous assemble un premier jet à partir de vos réponses. Reprenez-le ensuite avec vos mots.",
  f:[["resume","Résumé du projet","area","Une page au maximum.",1],["demande","Votre demande","area","Montant sollicité, type de financement (prêt, subvention, prise de participation), auprès de qui, pour financer quoi.",1]]},
 {id:"document",t:"Aperçu et export",lead:"Votre business plan mis en forme, prêt à imprimer ou à envoyer."},
 {id:"suivi",t:"Suivi du dossier",lead:"Transmission à Cogesto, échanges avec votre conseiller, pièces jointes, imports et historique des versions."}
];
let SECTIONS=ALL_SECTIONS.filter(x=>!x.fsrp);

/* ---------- Données ---------- */
const uid=()=>"p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const blankFin=()=>({inv:[],apport:0,subv:0,subvL:"Subvention / fonds d'appui",emp:0,taux:9,duree:5,ca1:0,g2:15,g3:10,achats:40,ext:[],infl:2,pers:[],cs:20,aug:3,taxes:0,is:30,imf:0.5,dc:30,ds:30,df:30,act:12,vr:"vnc",caNat:"702",achNat:"602"});
let P=null;
let step=0,finTab=0,undoResume=null,saveT=null;

const $=s=>document.querySelector(s);
const esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const NF=new Intl.NumberFormat("fr-FR",{maximumFractionDigits:0});
const fm=v=>NF.format(Math.round(v||0)).replace(/ | /g," ");
const pct=v=>(isFinite(v)?(Math.round(v*10)/10).toString().replace(".",","):"–")+" %";
const num=v=>{const n=parseFloat(String(v).replace(/\s/g,"").replace(",","."));return isFinite(n)?n:0};

const saveSoon=()=>{if(!P)return;clearTimeout(saveT);setSave("Modifications non enregistrées…");saveT=setTimeout(()=>{save();progress()},1200)};
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("show"),2600)}

/* ---------- Plan de comptes SYSCOHADA révisé ---------- */
const ACC_CA={"701":"Ventes de marchandises","702":"Ventes de produits finis","705":"Travaux facturés","706":"Services vendus"};
const ACC_ACH={"601":"Achats de marchandises","602":"Achats de matières premières et fournitures liées"};
const ACC_EXT={"6051":"Fournitures non stockables – eau","6052":"Fournitures non stockables – électricité","6053":"Fournitures non stockables – autres énergies (carburant, gaz)","6054":"Fournitures d'entretien non stockables","6055":"Fournitures de bureau non stockables","6056":"Achats de petit matériel et outillage","608":"Achats d'emballages","612":"Transports sur ventes","614":"Transports du personnel","618":"Autres frais de transport (voyages et déplacements)","622":"Locations et charges locatives","624":"Entretien, réparations et maintenance","625":"Primes d'assurance","627":"Publicité, publications, relations publiques","628":"Frais de télécommunications","631":"Frais bancaires","632":"Rémunérations d'intermédiaires et de conseils","633":"Frais de formation du personnel","638":"Autres charges externes","658":"Charges diverses"};
const ACC_INV={"21":"Immobilisations incorporelles (logiciels, site, brevets)","22":"Terrains","231":"Bâtiments","234":"Aménagements, agencements et installations","241":"Matériel et outillage industriel et commercial","244":"Matériel et mobilier (bureau, informatique)","245":"Matériel de transport","246":"Actifs biologiques (cheptel, plantations)"};
const BIL_INV=[["AD","Immobilisations incorporelles",c=>c.startsWith("21")],["AJ","Terrains",c=>c.startsWith("22")],["AK","Bâtiments",c=>c=="231"],["AL","Aménagements, agencements et installations",c=>c=="234"],["AM","Matériel, mobilier et actifs biologiques",c=>c.startsWith("24")&&c!="245"],["AN","Matériel de transport",c=>c=="245"]];
const low=t=>String(t||"").toLowerCase();
function guessExt(l){l=low(l);const R=[["loyer|location|bail","622"],["électric|electric","6052"],["\\beau\\b","6051"],["transport|livraison|taxi|fret","612"],["carburant|gasoil|essence|gaz","6053"],["déplacement|voyage|mission","618"],["téléphon|internet|télécom|crédit","628"],["publicit|communication|marketing|prospection|dégustation|parrainage|promotion","627"],["assurance","625"],["honoraire|comptab|conseil|vétérin|juridique|audit|contrôle","632"],["entretien|réparation|maintenance","624"],["banc|agios","631"],["formation","633"],["emballage|sachet|étiquette","608"],["fourniture.*bureau|papeterie","6055"],["petit matériel|outillage","6056"]];for(const [k,c] of R)if(new RegExp(k).test(l))return c;return "638"}
function guessInv(l){l=low(l);const R=[["logiciel|site|brevet|licence","21"],["terrain","22"],["aménagement|agencement|installation|carrel","234"],["bâtiment|batiment|poulailler|hangar|construction|local|magasin|bergerie|étable","231"],["tricycle|moto|véhicule|vehicule|camion|voiture|pick","245"],["informatique|ordinateur|bureau|mobilier|imprimante","244"],["cheptel|bétail|reproducteur|plantation|verger","246"]];for(const [k,c] of R)if(new RegExp(k).test(l))return c;return "241"}
const extAcc=r=>ACC_EXT[r.c]?r.c:guessExt(r.l);
const invAcc=r=>ACC_INV[r.c]?r.c:guessInv(r.l);
const grpExt=c=>c.startsWith("60")?"RE":c.startsWith("61")?"RG":c.startsWith("65")?"RJ":"RH";

/* ---------- Calculs financiers ---------- */
function npv(fl,r){return fl.reduce((s,v,t)=>s+v/Math.pow(1+r,t),0)}
function irr(fl){ /* TRI par dichotomie ; NaN si aucun changement de signe */
 if(!fl.some(v=>v<0)||!fl.some(v=>v>0))return NaN;
 let lo=-0.99,hi=10,flo=npv(fl,lo),fhi=npv(fl,hi);if(flo*fhi>0)return NaN;
 for(let i=0;i<200;i++){const m=(lo+hi)/2,fm_=npv(fl,m);if(Math.abs(fm_)<1e-6)return m;if(flo*fm_<0){hi=m}else{lo=m;flo=fm_}}
 return (lo+hi)/2;
}
function compute(f){
 const Y=[0,1,2],rep_=[],ca=[],ach=[],mb=[],ext=[],va=[],pers=[],tax=[],ebe=[],dot=[],re=[],int=[],rai=[],is=[],rn=[],caf=[],remb=[],bfr=[],dbfr=[];
 const infl=y=>Math.pow(1+num(f.infl)/100,y);
 const extBase=f.ext.reduce((a,r)=>a+num(r.m),0),persBase=f.pers.reduce((a,r)=>a+num(r.n)*num(r.s)*12,0)*(1+num(f.cs)/100);
 const invTot=f.inv.reduce((a,r)=>a+num(r.m),0);
 const r=num(f.taux)/100,n=Math.max(1,Math.round(num(f.duree))),P0=num(f.emp);
 const ann=P0?(r?P0*r/(1-Math.pow(1+r,-n)):P0/n):0;let crd=P0;
 Y.forEach(y=>{
  ca[y]=y==0?num(f.ca1):ca[y-1]*(1+num(y==1?f.g2:f.g3)/100);
  ach[y]=ca[y]*num(f.achats)/100;mb[y]=ca[y]-ach[y];
  ext[y]=extBase*Math.pow(1+num(f.infl)/100,y);va[y]=mb[y]-ext[y];
  pers[y]=persBase*Math.pow(1+num(f.aug)/100,y);tax[y]=num(f.taxes)*Math.pow(1+num(f.infl)/100,y);
  ebe[y]=va[y]-pers[y]-tax[y];
  dot[y]=f.inv.reduce((a,i)=>a+(num(i.d)>0&&y<num(i.d)?num(i.m)/num(i.d):0),0);
  re[y]=ebe[y]-dot[y];
  if(y<n&&crd>0){int[y]=crd*r;remb[y]=Math.min(crd,ann-int[y]);crd-=remb[y]}else{int[y]=0;remb[y]=0}
  rep_[y]=invTot?num(f.subv)*dot[y]/invTot:0;
  rai[y]=re[y]-int[y]+rep_[y];
  const imf=ca[y]*num(f.imf)/100;is[y]=Math.max(rai[y]>0?rai[y]*num(f.is)/100:0,imf);
  rn[y]=rai[y]-is[y];caf[y]=rn[y]+dot[y]-rep_[y];
  bfr[y]=ca[y]*num(f.dc)/360+ach[y]*num(f.ds)/360-ach[y]*num(f.df)/360;
  dbfr[y]=bfr[y]-(y?bfr[y-1]:0);
 });
 /* Imputation SYSCOHADA */
 const sal=f.pers.reduce((a,r)=>a+num(r.n)*num(r.s)*12,0),cs=num(f.cs)/100;
 const stock=Y.map(y=>ach[y]*num(f.ds)/360),dstock=Y.map(y=>stock[y]-(y?stock[y-1]:0)),clients=Y.map(y=>ca[y]*num(f.dc)/360),fourn=Y.map(y=>ach[y]*num(f.df)/360);
 const acc={};const put=(code,lib,vals)=>{if(!acc[code])acc[code]={lib,v:[0,0,0]};vals.forEach((v,y)=>acc[code].v[y]+=v)};
 const caN=ACC_CA[f.caNat]?f.caNat:"702",achN=ACC_ACH[f.achNat]?f.achNat:(caN=="701"?"601":"602");
 put(caN,ACC_CA[caN],ca);put(achN,ACC_ACH[achN],Y.map(y=>ach[y]+dstock[y]));put(achN=="601"?"6031":"6032",achN=="601"?"Variation des stocks de marchandises":"Variation des stocks de matières premières",dstock.map(v=>-v));
 f.ext.forEach(r=>{const c=extAcc(r);put(c,ACC_EXT[c],Y.map(y=>num(r.m)*infl(y)))});
 put("641","Impôts et taxes directs",tax);put("661","Rémunérations directes versées au personnel national",Y.map(y=>sal*Math.pow(1+num(f.aug)/100,y)));
 if(cs)put("664","Charges sociales",Y.map(y=>sal*cs*Math.pow(1+num(f.aug)/100,y)));
 put("681","Dotations aux amortissements d'exploitation",dot);put("671","Intérêts des emprunts",int);put("865","Reprises de subventions d'investissement",rep_);
 put("891","Impôts sur le résultat (IS ou IMF)",is);
 const G=k=>Y.map(y=>Object.keys(acc).filter(c=>k(c)).reduce((a,c)=>a+acc[c].v[y],0));
 const S={TA:G(c=>c=="701"),RA:G(c=>c=="601"),RB:G(c=>c=="6031"),TB:G(c=>c=="702"),TC:G(c=>c=="705"||c=="706"),RC:G(c=>c=="602"),RD:G(c=>c=="6032"),
  RE:G(c=>ACC_EXT[c]&&grpExt(c)=="RE"),RG:G(c=>ACC_EXT[c]&&grpExt(c)=="RG"),RH:G(c=>ACC_EXT[c]&&grpExt(c)=="RH"),RJ:G(c=>ACC_EXT[c]&&grpExt(c)=="RJ"),RI:tax,RK:pers,RL:dot,RM:int,TO:rep_,RS:is};
 const res0=num(f.apport)+num(f.subv)+P0;let cum=0;const besoins=[],ress=[],solde=[],treso=[];
 Y.forEach(y=>{besoins[y]=(y?0:invTot)+dbfr[y]+remb[y];ress[y]=(y?0:res0)+caf[y];solde[y]=ress[y]-besoins[y];cum+=solde[y];treso[y]=cum});
 /* Bilan de fin d'exercice */
 let cumDot=[0,0,0],cumRep=0,ran=0,crdY=P0;const bil=[];
 Y.forEach(y=>{const g={};BIL_INV.forEach(b=>{g[b[0]]=f.inv.filter(i=>b[2](invAcc(i))).reduce((a,i)=>{const m=num(i.m),d=num(i.d);const am=d>0?Math.min(m,m/d*(y+1)):0;return a+m-am},0)});
  cumRep+=rep_[y];crdY-=remb[y];
  bil.push({imm:g,AZ:Object.values(g).reduce((a,v)=>a+v,0),BB:stock[y],BI:clients[y],BS:Math.max(0,treso[y]),CA:num(f.apport),CH:ran,CJ:rn[y],CL:num(f.subv)-cumRep,DA:Math.max(0,crdY),DJ:fourn[y],DR:Math.max(0,-treso[y])});ran+=rn[y]});
 const cf=Y.map(y=>ext[y]+pers[y]+tax[y]+dot[y]+int[y]),tm=Y.map(y=>ca[y]?mb[y]/ca[y]:0),pm=Y.map(y=>tm[y]>0?cf[y]/tm[y]:Infinity);
 /* Rentabilité : flux de trésorerie disponibles du projet (avant financement) */
 const isE=Y.map(y=>Math.max(re[y]>0?re[y]*num(f.is)/100:0,ca[y]*num(f.imf)/100));
 const fcf=Y.map(y=>ebe[y]-isE[y]-dbfr[y]);
 const vnc=invTot-dot[0]-dot[1]-dot[2],vr=f.vr=="none"?0:Math.max(0,vnc)+bfr[2];
 const fluxP=[-invTot,fcf[0],fcf[1],fcf[2]+vr];
 const a=num(f.act)/100,van=fluxP.reduce((s,v,t)=>s+v/Math.pow(1+a,t),0);
 const crd3=P0-remb[0]-remb[1]-remb[2],valFP=treso[2]+Math.max(0,vnc)*(f.vr=="none"?0:1)+(f.vr=="none"?0:bfr[2])-crd3;
 const fluxFP=[-num(f.apport),0,0,valFP];
 let cum0=-invTot,payback=null;for(let y=0;y<3;y++){const nx=cum0+fcf[y];if(cum0<0&&nx>=0&&fcf[y]>0){payback=y+(-cum0)/fcf[y];break}cum0=nx}
 const ip=invTot?van/invTot+1:NaN;
 return{ca,ach,mb,ext,va,pers,tax,ebe,dot,re,int,rai,is,rn,caf,remb,bfr,dbfr,besoins,ress,solde,treso,pm,tm,invTot,ann,res0,coutProjet:invTot+Math.max(0,bfr[0]),
  isE,fcf,vnc,vr,fluxP,van,acc,S,bil,rep_,stock,dstock,clients,fourn,tri:irr(fluxP),fluxFP,triFP:irr(fluxFP),valFP,crd:crd3,payback,ip};
}
function checks(c,f){
 const L=[],apP=c.coutProjet?num(f.apport)/c.coutProjet*100:0;
 L.push([apP>=20?"ok":apP>=10?"warn":"bad","Apport personnel : "+pct(apP)+" du coût du projet",apP>=20?"C'est le niveau que demandent la plupart des banques (20 % et plus).":"Les banques attendent souvent au moins 20 % d'apport. Pensez à un associé, une subvention ou un apport en nature."]);
 const minT=Math.min(...c.treso);L.push([minT>=0?"ok":"bad","Trésorerie de fin d'année "+(minT>=0?"positive sur 3 ans":"négative au moins une année"),minT>=0?"Le plan de financement est équilibré chaque année.":"Il manque "+fm(-minT)+" FCFA. Augmentez les ressources, étalez les investissements ou négociez un différé."]);
 const yrs=[0,1,2].filter(y=>c.remb[y]>0);
 if(yrs.length){const cv=Math.min(...yrs.map(y=>c.caf[y]/c.remb[y]));L.push([cv>=1.5?"ok":cv>=1?"warn":"bad","Capacité de remboursement : CAF ÷ remboursement = "+(Math.round(cv*100)/100).toString().replace(".",","),cv>=1.5?"Les échéances sont couvertes, avec de la marge.":cv>=1?"Le remboursement est couvert mais sans marge de sécurité : un mois difficile peut créer un impayé.":"La CAF ne couvre pas les échéances. Allongez la durée du prêt ou réduisez l'emprunt."])}
 else L.push(["ok","Pas d'emprunt bancaire","Le projet se finance sans dette : pas d'échéance à couvrir."]);
 const rnOk=c.rn[1]>0;L.push([c.rn[0]>0?"ok":rnOk?"warn":"bad","Résultat net "+(c.rn[0]>0?"positif dès l'année 1":rnOk?"positif à partir de l'année 2":"encore négatif en année 2"),c.rn[0]>0?"L'entreprise gagne de l'argent dès la première année.":rnOk?"Classique pour une création : expliquez comment l'année 1 sera financée.":"Revoyez le niveau de charges ou les hypothèses de ventes."]);
 const pmR=c.ca[0]?c.pm[0]/c.ca[0]*100:Infinity;L.push([pmR<=85?"ok":pmR<=100?"warn":"bad","Point mort année 1 : "+(isFinite(c.pm[0])?fm(c.pm[0])+" FCFA":"non atteint"),isFinite(pmR)?"Soit "+pct(pmR)+" du chiffre d'affaires prévu"+(pmR<=100?", atteint vers le "+Math.ceil(pmR*12/100)+"e mois.":" : il n'est pas atteint en année 1."):"La marge ne couvre pas les charges fixes."]);
 const a=num(f.act);
 if(isFinite(c.tri))L.push([c.tri*100>=a+3?"ok":c.tri*100>=a?"warn":"bad","TRI du projet : "+triTxt(c.tri)+" pour un taux exigé de "+pct(a),c.tri*100>=a+3?"Le projet rémunère nettement le capital investi (VAN de "+fm(c.van)+" FCFA).":c.tri*100>=a?"Rentabilité juste au niveau exigé : peu de marge si les ventes tardent.":"La rentabilité ne couvre pas le coût du capital : revoyez le niveau d'investissement ou les marges."]);
 else L.push(["bad","TRI du projet non calculable","Les flux du projet restent négatifs (ou positifs) sur toute la période."]);
 const eq=c.res0>=c.invTot;L.push([eq?"ok":"bad","Ressources de démarrage "+(eq?"suffisantes":"insuffisantes")+" pour les investissements",eq?"Apport, subvention et emprunt couvrent "+fm(c.invTot)+" FCFA d'investissements.":"Il manque "+fm(c.invTot-c.res0)+" FCFA pour financer les seuls investissements."]);
 return L;
}

/* ---------- Progression ---------- */
function secPc(s){
 if(guided())return guidePc(s);
 if(s.id=="finances"){const f=P.fin;const k=[f.inv.length,num(f.ca1),f.ext.length,f.pers.length,num(f.apport)+num(f.emp)+num(f.subv)];return Math.round(k.filter(Boolean).length/k.length*100)}
 if(!s.f)return null;const n=s.f.filter(x=>String(P.s[x[0]]||"").trim()).length;return Math.round(n/s.f.length*100);
}
function overall(){const v=SECTIONS.map(secPc).filter(x=>x!==null);return Math.round(v.reduce((x,y)=>x+y,0)/v.length)}
function progress(){
 if(!P)return;const a=overall();
 $("#pcAll").textContent=a+" %";$("#pcBar").style.width=a+"%";
 SECTIONS.forEach((s,i)=>{const b=document.querySelector('#steps [data-i="'+i+'"]');if(!b)return;const p=secPc(s);b.classList.toggle("done",p===100);const e=b.querySelector(".pc");if(e)e.textContent=p===null?"":p+" %"});
}
function renderSteps(){
 $("#steps").innerHTML=SECTIONS.map((s,i)=>'<button type="button" data-i="'+i+'" class="'+(i==step?"on":"")+'" aria-current="'+(i==step?"step":"false")+'"><span class="n">'+(i+1)+'</span><span>'+s.t+'</span><span class="pc"></span></button>').join("");
 progress();
}

/* ---------- Rubriques ---------- */
function field(x){
 const ask=guided()?guideField(x):"";if(ask)return ask;
 const [id,l,t,h,full]=x,v=P.s[id]||"";let c;
 if(t=="select")c='<select id="f_'+id+'" data-s="'+id+'">'+h.map(o=>'<option'+(o==v?" selected":"")+' value="'+esc(o)+'">'+(fmtLabel(o)||"Choisir…")+'</option>').join("")+'</select>';
 else if(t=="area")c='<textarea id="f_'+id+'" data-s="'+id+'" rows="4">'+esc(v)+'</textarea>';
 else c='<input type="text" id="f_'+id+'" data-s="'+id+'" value="'+esc(v)+'">';
 const hint=t=="select"?"":(h?'<span class="h">'+h+'</span>':"");
 return '<div class="f'+(full||t=="area"&&id=="resume"?" full":"")+'"><label for="f_'+id+'">'+l+'</label>'+hint+c+'</div>';
}
function navBtns(){return '<div class="nav">'+(step>0?'<button class="btn" data-go="'+(step-1)+'">← '+SECTIONS[step-1].t+'</button>':"<span></span>")+(step<SECTIONS.length-1?'<button class="btn navy" data-go="'+(step+1)+'">'+SECTIONS[step+1].t+' →</button>':"")+'</div>'}
function render(){
 const s=SECTIONS[step];let h='<h2>'+s.t+'</h2><p class="lead">'+s.lead+'</p>';
 if(s.tip)h+='<div class="tip"><strong>Le conseil Cogesto</strong><p>'+s.tip+'</p></div>';
 if(s.id=="finances")h+=finUI();
 else if(s.id=="document")h+=docUI();
 else if(s.id=="suivi")h+=suiviUI();
 else{
  if(s.id=="projet"&&guided())h+=guideIntro();
  h+='<div class="grid">'+s.f.map(field).join("")+'</div>';
  if(s.id=="synthese")h+='<div class="nav" style="border:0;margin-top:14px;padding:0;justify-content:flex-start"><button class="btn gold" id="draft">Proposer un premier jet du résumé</button>'+(undoResume!==null?'<button class="btn" id="undo">Annuler la proposition</button>':"")+'</div>';
 }
 $("#panel").innerHTML=h+navBtns();
 if(s.id=="finances")finResults();
 if(s.id=="document")$("#docOut").innerHTML=docHTML();
 if(s.id=="suivi")loadSuivi();
}

/* ---------- Volet financier ---------- */
const FT=["Investissements et financement","Exploitation","États prévisionnels","Rentabilité (TRI)","Lecture du banquier"];
const triTxt=v=>isFinite(v)?pct(v*100):"non calculable";
const nIn=(p,v,u,st)=>'<input type="number" inputmode="decimal" step="'+(st||"any")+'" data-p="'+p+'" value="'+esc(v)+'" aria-label="'+esc(u||p)+'">';
function list(key,cols,addL){
 const rows=P.fin[key];
 return '<div class="scroll"><table class="edit"><thead><tr>'+cols.map(c=>'<th'+(c[2]?' class="num"':"")+'>'+c[1]+'</th>').join("")+'<th></th></tr></thead><tbody>'+
 (rows.length?rows.map((r,i)=>'<tr>'+cols.map(c=>'<td>'+(c[3]?selIn(key+"."+i+"."+c[0],c[3](r),c[4],c[1]):c[2]?nIn(key+"."+i+"."+c[0],r[c[0]],c[1]):'<input type="text" data-p="'+key+"."+i+"."+c[0]+'" value="'+esc(r[c[0]])+'" aria-label="'+c[1]+'">')+'</td>').join("")+'<td><button class="x" data-del="'+key+"."+i+'" title="Supprimer la ligne" aria-label="Supprimer la ligne">×</button></td></tr>').join(""):'<tr><td colspan="'+(cols.length+1)+'" style="color:var(--mute)">Aucune ligne pour l\'instant.</td></tr>')+
 '</tbody></table></div><button class="btn sm" data-add="'+key+'" style="margin-top:8px">+ '+addL+'</button>';
}
function selIn(p,v,opts,lab){return '<select class="acc-sel" data-p="'+p+'" aria-label="'+esc(lab)+'">'+Object.keys(opts).map(k=>'<option value="'+k+'"'+(k==v?" selected":"")+'>'+k+' · '+esc(opts[k])+'</option>').join("")+'</select>'}
function hyp(l,p,u,h){return '<div class="f"><label>'+l+' <span class="unit">('+u+')</span></label>'+(h?'<span class="h">'+h+'</span>':"")+nIn(p,P.fin[p],l)+'</div>'}
function finUI(){
 let h='<div class="tabs" role="tablist">'+FT.map((t,i)=>'<button role="tab" data-ft="'+i+'" class="'+(i==finTab?"on":"")+'" aria-selected="'+(i==finTab)+'">'+t+'</button>').join("")+'</div>';
 if(finTab==0)h+='<h3>Programme d\'investissements</h3>'+list("inv",[["l","Libellé"],["c","Compte SYSCOHADA",0,invAcc,ACC_INV],["m","Montant HT (FCFA)",1],["d","Durée d'amortissement (ans)",1]],"Ajouter un investissement")+
  '<h3>Plan de financement initial</h3><div class="grid">'+hyp("Apport personnel","apport","FCFA","Fonds propres et apports en compte courant des associés")+'<div class="f"><label for="subvL">Intitulé de la subvention</label><span class="h">Ex. fonds d\'appui, don, quasi-fonds propres</span><input type="text" id="subvL" data-p="subvL" value="'+esc(P.fin.subvL)+'"></div>'+hyp("Montant de la subvention","subv","FCFA")+hyp("Emprunt bancaire","emp","FCFA")+hyp("Taux d'intérêt annuel","taux","%")+hyp("Durée du prêt","duree","ans")+'</div><div id="finBox"></div>';
 if(finTab==1)h+='<h3>Chiffre d\'affaires et marge</h3><div class="grid">'+hyp("Chiffre d'affaires année 1","ca1","FCFA HT")+hyp("Achats consommés","achats","% du CA","Matières premières, marchandises, emballages")+hyp("Croissance du CA en année 2","g2","%")+hyp("Croissance du CA en année 3","g3","%")+'<div class="f"><label>Nature des ventes</label><span class="h">Compte de produits SYSCOHADA (classe 7)</span>'+selIn("caNat",ACC_CA[P.fin.caNat]?P.fin.caNat:"702",ACC_CA,"Nature des ventes")+'</div><div class="f"><label>Nature des achats</label><span class="h">Compte d\'achats SYSCOHADA (classe 6)</span>'+selIn("achNat",ACC_ACH[P.fin.achNat]?P.fin.achNat:"602",ACC_ACH,"Nature des achats")+'</div></div>'+
  '<h3>Charges externes annuelles</h3>'+list("ext",[["l","Nature de la charge"],["c","Compte SYSCOHADA",0,extAcc,ACC_EXT],["m","Montant annuel (FCFA)",1]],"Ajouter une charge")+
  '<h3>Personnel</h3>'+list("pers",[["l","Poste"],["n","Effectif",1],["s","Salaire brut mensuel (FCFA)",1]],"Ajouter un poste")+
  '<h3>Autres hypothèses</h3><div class="grid">'+hyp("Charges sociales patronales","cs","% des salaires","Taux indicatif (IPRES, CSS, IPM) à confirmer")+hyp("Hausse annuelle des salaires","aug","%")+hyp("Impôts et taxes hors IS","taxes","FCFA/an","Contribution économique locale, taxes diverses")+hyp("Hausse annuelle des charges","infl","%")+hyp("Impôt sur les sociétés","is","% du résultat")+hyp("Minimum fiscal","imf","% du CA","Taux et plancher à vérifier selon le régime fiscal")+hyp("Délai de paiement clients","dc","jours")+hyp("Stock moyen","ds","jours d'achats")+hyp("Délai de paiement fournisseurs","df","jours")+'</div><div id="finBox"></div>';
 if(finTab==3)h+='<div class="grid">'+hyp("Taux d'actualisation","act","%","Rendement minimum exigé : coût du capital ou taux d'un placement sans risque majoré d'une prime")+'<div class="f"><label for="vrSel">Valeur résiduelle en fin d\'année 3</label><span class="h">Ce que vaut encore le projet au terme de l\'horizon</span><select id="vrSel" data-p="vr"><option value="vnc"'+(P.fin.vr!="none"?" selected":"")+'>Valeur nette comptable + BFR récupéré</option><option value="none"'+(P.fin.vr=="none"?" selected":"")+'>Aucune (approche prudente)</option></select></div></div><div id="finBox"></div>';
 if(finTab==2||finTab==4)h+='<div id="finBox"></div>';
 return h;
}
function tbl(head,rows){return '<div class="scroll"><table><thead><tr>'+head.map((x,i)=>'<th'+(i?' class="num"':"")+'>'+x+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr class="'+(r[2]||"")+'"><td>'+r[0]+'</td>'+r[1].map(v=>'<td class="num'+(v<0?" neg":"")+'">'+fm(v)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>'}
const YH=["En FCFA","Année 1","Année 2","Année 3"];
function syscoRows(c){
 const S=c.S,a=(k,sg)=>S[k].map(v=>sg*v),add=(...xs)=>[0,1,2].map(y=>xs.reduce((t,x)=>t+x[y],0));
 const XA=add(S.TA,a("RA",-1),a("RB",-1)),XB=add(S.TA,S.TB,S.TC),XC=add(XB,a("RA",-1),a("RB",-1),a("RC",-1),a("RD",-1),a("RE",-1),a("RG",-1),a("RH",-1),a("RI",-1),a("RJ",-1));
 const XD=add(XC,a("RK",-1)),XE=add(XD,a("RL",-1)),XF=a("RM",-1),XG=add(XE,XF),XH=S.TO,XI=add(XG,XH,a("RS",-1));
 const R=[["TA","Ventes de marchandises","701",S.TA],["RA","Achats de marchandises","601",a("RA",-1)],["RB","Variation de stocks de marchandises","6031",a("RB",-1)],["XA","MARGE COMMERCIALE","",XA,"sub"],
 ["TB","Ventes de produits fabriqués","702",S.TB],["TC","Travaux, services vendus","705, 706",S.TC],["XB","CHIFFRE D'AFFAIRES","",XB,"sub"],
 ["RC","Achats de matières premières et fournitures liées","602",a("RC",-1)],["RD","Variation de stocks de matières premières","6032",a("RD",-1)],["RE","Autres achats","604, 605, 608",a("RE",-1)],["RG","Transports","61",a("RG",-1)],["RH","Services extérieurs","62, 63",a("RH",-1)],["RI","Impôts et taxes","64",a("RI",-1)],["RJ","Autres charges","65",a("RJ",-1)],["XC","VALEUR AJOUTÉE","",XC,"sub"],
 ["RK","Charges de personnel","66",a("RK",-1)],["XD","EXCÉDENT BRUT D'EXPLOITATION","",XD,"sub"],["RL","Dotations aux amortissements, provisions et dépréciations","681, 691",a("RL",-1)],["XE","RÉSULTAT D'EXPLOITATION","",XE,"sub"],
 ["RM","Frais financiers et charges assimilées","67",a("RM",-1)],["XF","RÉSULTAT FINANCIER","",XF,"sub"],["XG","RÉSULTAT DES ACTIVITÉS ORDINAIRES","",XG,"sub"],["TO","Autres produits HAO (reprises de subventions)","84, 86, 88",S.TO],["XH","RÉSULTAT HORS ACTIVITÉS ORDINAIRES","",XH,"sub"],["RS","Impôts sur le résultat","89",a("RS",-1)],["XI","RÉSULTAT NET","",XI,"tot"]];
 return R.filter(r=>r[0]=="XA"?(S.TA.some(v=>v)||S.RA.some(v=>v)):r[0]=="XH"?S.TO.some(v=>Math.abs(v)>0.5):r[0].startsWith("X")||r[3].some(v=>Math.abs(v)>0.5));
}
function stbl(head,rows){return '<div class="scroll"><table class="sysco"><thead><tr><th>Réf.</th><th>Libellé</th><th>Comptes</th>'+head.map(x=>'<th class="num">'+x+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr class="'+(r[4]||"")+'"><td class="ref">'+r[0]+'</td><td>'+r[1]+'</td><td class="cpt">'+r[2]+'</td>'+r[3].map(v=>'<td class="num'+(v<-0.5?" neg":"")+'">'+(v===null?"":fm(v))+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>'}
const Y3=["Année 1","Année 2","Année 3"];
function crSysco(c){return stbl(Y3,syscoRows(c))}
function comptesTable(c){const k=Object.keys(c.acc).filter(x=>c.acc[x].v.some(v=>Math.abs(v)>0.5)).sort();
 return '<div class="scroll"><table class="sysco"><thead><tr><th>Compte</th><th>Intitulé</th>'+Y3.map(x=>'<th class="num">'+x+'</th>').join("")+'</tr></thead><tbody>'+k.map(x=>'<tr><td class="ref">'+x+'</td><td>'+esc(c.acc[x].lib)+'</td>'+c.acc[x].v.map(v=>'<td class="num'+(v<-0.5?" neg":"")+'">'+fm(v)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>'}
function bilanTable(c){
 const B=c.bil,col=f=>B.map(f),imm=BIL_INV.filter(b=>B.some(x=>Math.abs(x.imm[b[0]])>0.5));
 const BK=col(b=>b.BB+b.BI),BZ=col((b,y)=>b.AZ+BK[y]+b.BS),CP=col(b=>b.CA+b.CH+b.CJ+b.CL),DF=col((b,y)=>CP[y]+b.DA),DZ=col((b,y)=>DF[y]+b.DJ+b.DR);
 const A=[...imm.map(b=>[b[0],b[1],"2 (net)",col(x=>x.imm[b[0]])]),["AZ","TOTAL ACTIF IMMOBILISÉ","",col(b=>b.AZ),"sub"],["BB","Stocks et encours","3",col(b=>b.BB)],["BI","Clients","411",col(b=>b.BI)],["BK","TOTAL ACTIF CIRCULANT","",BK,"sub"],["BS","Banques, chèques postaux, caisse","52, 57",col(b=>b.BS)],["BZ","TOTAL GÉNÉRAL ACTIF","",BZ,"tot"]];
 const Pp=[["CA","Capital (ou compte de l'exploitant)","101, 103",col(b=>b.CA)],["CH","Report à nouveau","12",col(b=>b.CH)],["CJ","Résultat net de l'exercice","13",col(b=>b.CJ)],["CL","Subventions d'investissement","14",col(b=>b.CL)],["CP","TOTAL CAPITAUX PROPRES","",CP,"sub"],["DA","Emprunts et dettes financières diverses","16",col(b=>b.DA)],["DF","TOTAL RESSOURCES STABLES","",DF,"sub"],["DJ","Fournisseurs d'exploitation","401",col(b=>b.DJ)],["DR","Banques, crédits de trésorerie","565",col(b=>b.DR)],["DZ","TOTAL GÉNÉRAL PASSIF","",DZ,"tot"]];
 const H=["Fin année 1","Fin année 2","Fin année 3"];
 return '<h4 class="bh">Actif</h4>'+stbl(H,A)+'<h4 class="bh">Passif</h4>'+stbl(H,Pp.filter(r=>r[4]||r[3].some(v=>Math.abs(v)>0.5)||r[0]=="CA"||r[0]=="CJ"));
}
function crTable(c){return tbl(YH,[["Chiffre d'affaires (ventes)",c.ca,"sub"],["Achats consommés",c.ach.map(v=>-v)],["Marge brute",c.mb,"sub"],["Services extérieurs",c.ext.map(v=>-v)],["Valeur ajoutée",c.va,"sub"],["Charges de personnel",c.pers.map(v=>-v)],["Impôts et taxes",c.tax.map(v=>-v)],["Excédent brut d'exploitation (EBE)",c.ebe,"sub"],["Dotations aux amortissements",c.dot.map(v=>-v)],["Résultat d'exploitation",c.re,"sub"],["Frais financiers",c.int.map(v=>-v)],["Résultat avant impôt",c.rai,"sub"],["Impôt sur le résultat",c.is.map(v=>-v)],["Résultat net",c.rn,"tot"],["Capacité d'autofinancement (CAF)",c.caf,"sub"]])}
function pfTable(c){return tbl(YH,[["Investissements",[c.invTot,0,0]],["Variation du BFR",c.dbfr],["Remboursement d'emprunt (capital)",c.remb],["Total des besoins",c.besoins,"sub"],["Apport personnel",[num(P.fin.apport),0,0]],[esc(P.fin.subvL||"Subvention"),[num(P.fin.subv),0,0]],["Emprunt bancaire",[num(P.fin.emp),0,0]],["Capacité d'autofinancement",c.caf],["Total des ressources",c.ress,"sub"],["Solde de l'année",c.solde],["Trésorerie de fin d'année",c.treso,"tot"]])}
function chart(c){
 const mx=Math.max(1,...c.ca.map(Math.abs),...c.ebe.map(Math.abs),...c.rn.map(Math.abs)),S=[["Chiffre d'affaires","ca","#152036"],["EBE","ebe","#978360"],["Résultat net","rn","#8a9ab5"]];
 return '<div class="chart"><div class="legend">'+S.map(s=>'<span><i style="background:'+s[2]+'"></i>'+s[0]+'</span>').join("")+'</div>'+[0,1,2].map(y=>'<div class="yr"><span>Année '+(y+1)+'</span><div class="bars">'+S.map(s=>{const v=c[s[1]][y];return '<div><i style="width:'+Math.abs(v)/mx*78+'%;background:'+(v<0?"#b3261e":s[2])+'"></i>'+fm(v)+'</div>'}).join("")+'</div></div>').join("")+'</div>';
}
function rentaHTML(c,ui){
 const f=P.fin,a=num(f.act),YH0=["En FCFA","Année 0","Année 1","Année 2","Année 3"],z=[0,0,0];
 const disc=c.fluxP.map((v,t)=>v/Math.pow(1+a/100,t));let cu=0;const cum=disc.map(v=>cu+=v);
 const pb=c.payback!==null?(c.payback.toFixed(1).replace(".",",")+" ans"):"au-delà de 3 ans";
 const verdict=!isFinite(c.tri)?"Le TRI ne peut pas être calculé : les flux du projet ne changent pas de signe (vérifiez les investissements et les hypothèses d'exploitation).":
  c.tri*100>=a?"Le projet crée de la valeur : son TRI de "+triTxt(c.tri)+" dépasse le taux exigé de "+pct(a)+", et la VAN est positive ("+fm(c.van)+" FCFA).":
  "Le projet ne rémunère pas le taux exigé : son TRI de "+triTxt(c.tri)+" reste sous les "+pct(a)+" attendus, et la VAN est négative ("+fm(c.van)+" FCFA).";
 let h=!ui?'<ul><li><b>TRI du projet :</b> '+triTxt(c.tri)+'</li><li><b>VAN à '+pct(a)+' :</b> '+fm(c.van)+' FCFA</li><li><b>TRI des fonds propres :</b> '+triTxt(c.triFP)+'</li><li><b>Délai de récupération :</b> '+pb+'</li></ul>':'<div class="kpis"><div class="kpi"><span>TRI du projet</span><b>'+triTxt(c.tri)+'</b><small>avant financement</small></div><div class="kpi"><span>VAN à '+pct(a)+'</span><b>'+fm(c.van)+'</b><small>FCFA</small></div><div class="kpi"><span>TRI des fonds propres</span><b>'+triTxt(c.triFP)+'</b><small>pour l\'apport du promoteur</small></div><div class="kpi"><span>Délai de récupération</span><b>'+pb+'</b><small>hors valeur résiduelle</small></div></div>';
 h+=(ui?'<div class="tip"><strong>Lecture</strong><p>':'<p>')+verdict+(isFinite(c.ip)?" Indice de profitabilité : "+(Math.round(c.ip*100)/100).toString().replace(".",",")+" (chaque franc investi rapporte "+(Math.round(c.ip*100)/100).toString().replace(".",",")+" franc actualisé).":"")+(ui?'</p></div>':'</p>');
 h+=(ui?'<h3>':'<h4>')+'Flux de trésorerie du projet'+(ui?'</h3>':'</h4>')+tbl(YH0,[["Investissements",[-c.invTot,0,0,0]],["Excédent brut d'exploitation",[0,...c.ebe]],["Impôt sur le résultat d'exploitation",[0,...c.isE.map(v=>-v)]],["Variation du BFR",[0,...c.dbfr.map(v=>-v)]],["Valeur résiduelle",[0,0,0,c.vr]],["Flux net du projet",c.fluxP,"sub"],["Flux actualisés à "+pct(a),disc],["Cumul des flux actualisés",cum,"tot"]]);
 h+=(ui?'<h3>':'<h4>')+'Rentabilité des fonds propres'+(ui?'</h3>':'</h4>')+tbl(YH0,[["Apport personnel",[-num(f.apport),0,0,0]],["Trésorerie de fin d'année 3",[0,0,0,c.treso[2]]],["Actifs nets et BFR récupérables",[0,0,0,f.vr=="none"?0:Math.max(0,c.vnc)+c.bfr[2]]],["Capital restant dû sur l'emprunt",[0,0,0,-c.crd]],["Flux pour le promoteur",c.fluxFP,"tot"]]);
 if(ui)h+='<p class="note">Méthode : le TRI du projet est le taux qui annule la valeur actuelle des flux de trésorerie disponibles (EBE − impôt sur le résultat d\'exploitation − variation du BFR), investissements en année 0 et valeur résiduelle en année 3. Il mesure la rentabilité de l\'activité, indépendamment de son financement. Le TRI des fonds propres compare l\'apport du promoteur à ce qui lui revient en fin d\'année 3 (sans distribution de dividendes dans l\'intervalle). Sur un horizon de 3 ans, la valeur résiduelle pèse lourd : testez aussi l\'option « Aucune ».</p>';
 return h;
}
function finResults(){
 const box=$("#finBox");if(!box)return;const c=compute(P.fin);
 if(finTab==0){box.innerHTML='<h3>Équilibre au démarrage</h3>'+tbl(["En FCFA","Montant"],[["Investissements",[c.invTot]],["Besoin en fonds de roulement initial",[c.bfr[0]]],["Coût total du projet",[c.coutProjet],"sub"],["Ressources de démarrage",[c.res0]],["Écart",[c.res0-c.coutProjet],"tot"]])+(P.fin.emp>0?'<p class="note">Échéance annuelle constante du prêt : <b>'+fm(c.ann)+' FCFA</b>.</p>':"")}
 if(finTab==1){box.innerHTML='<h3>Aperçu année 1</h3>'+stbl(["Année 1"],syscoRows(c).filter(r=>["XB","XC","RK","XD"].includes(r[0])||/^R[A-J]$/.test(r[0])).map(r=>[r[0],r[1],r[2],[r[3][0]],r[4]]))}
 if(finTab==2){box.innerHTML='<div class="docbar"><button class="btn gold sm" id="xlsx2">Exporter les états vers Excel (.xlsx)</button></div><div class="kpis"><div class="kpi"><span>CA année 3</span><b>'+fm(c.ca[2])+'</b><small>FCFA</small></div><div class="kpi"><span>Résultat net année 3</span><b>'+fm(c.rn[2])+'</b><small>FCFA</small></div><div class="kpi"><span>TRI du projet</span><b>'+triTxt(c.tri)+'</b><small>VAN : '+fm(c.van)+' FCFA</small></div><div class="kpi"><span>Trésorerie fin année 3</span><b>'+fm(c.treso[2])+'</b><small>FCFA</small></div></div>'+chart(c)+
  '<h3>Compte de résultat prévisionnel (SYSCOHADA révisé)</h3>'+crSysco(c)+'<h3>Bilan prévisionnel (SYSCOHADA révisé)</h3>'+bilanTable(c)+'<h3>Plan de financement sur 3 ans</h3>'+pfTable(c)+'<details class="acc"><summary>Détail par compte de gestion (classes 6, 7 et 8)</summary>'+comptesTable(c)+'</details>'+
  '<h3>Seuil de rentabilité</h3>'+tbl(YH,[["Charges fixes",[0,1,2].map(y=>c.ext[y]+c.pers[y]+c.tax[y]+c.dot[y]+c.int[y])],["Point mort (CA minimum)",c.pm.map(v=>isFinite(v)?v:0),"tot"]])+'<p class="note">Compte de résultat et bilan présentés selon les modèles du SYSCOHADA révisé (Acte uniforme relatif au droit comptable et à l\'information financière), en version simplifiée pour un prévisionnel : seules les rubriques mouvementées apparaissent. La subvention d\'investissement est inscrite au passif (compte 14) et reprise au résultat au rythme des amortissements (compte 865). Les montants sont des estimations à faire valider par votre conseiller ou votre expert-comptable.</p>'}
 if(finTab==3)box.innerHTML=rentaHTML(c,true);
 if(finTab==4){box.innerHTML='<p class="lead">Ce que regarde un chargé d\'affaires quand il ouvre votre dossier. Les points en orange ou en rouge sont à travailler avant le dépôt.</p><ul class="checks">'+checks(c,P.fin).map(k=>'<li><span class="dot '+k[0]+'">'+({ok:"✓",warn:"!",bad:"×"}[k[0]])+'</span><div><b>'+k[1]+'</b><p>'+k[2]+'</p></div></li>').join("")+'</ul>'}
}

/* ---------- Résumé automatique ---------- */
function draft(){
 const s=P.s,c=compute(P.fin),f=P.fin,nm=s.nom||"Le projet";
 const t=[nm+(s.forme&&s.forme!="Pas encore créée"?", "+s.forme:"")+(s.lieu?", installée à "+s.lieu:"")+"."];
 if(s.activite)t.push(s.activite);
 if(s.promoteur)t.push("Le projet est porté par "+s.promoteur+"."+(s.dirigeant?" "+s.dirigeant:""));
 if(s.cible)t.push("Clientèle visée : "+s.cible.charAt(0).toLowerCase()+s.cible.slice(1));
 if(s.valeur)t.push(s.valeur);
 if(s.validation)t.push(s.validation);
 if(c.invTot)t.push("Le programme d'investissements s'élève à "+fm(c.invTot)+" FCFA pour un coût total du projet de "+fm(c.coutProjet)+" FCFA. Il est financé par un apport personnel de "+fm(f.apport)+" FCFA"+(num(f.subv)?", "+(f.subvL||"une subvention").toLowerCase()+" de "+fm(f.subv)+" FCFA":"")+(num(f.emp)?" et un emprunt bancaire de "+fm(f.emp)+" FCFA sur "+f.duree+" ans":"")+".");
 if(c.ca[0])t.push("Le chiffre d'affaires prévu passe de "+fm(c.ca[0])+" FCFA en année 1 à "+fm(c.ca[2])+" FCFA en année 3, avec un résultat net de "+fm(c.rn[2])+" FCFA et une capacité d'autofinancement de "+fm(c.caf[2])+" FCFA la troisième année.");
 if(s.objectifs)t.push(s.objectifs);
 undoResume=s.resume||"";s.resume=t.join("\n\n");save();render();toast("Premier jet proposé : relisez-le et mettez-le à votre main.");
}

/* ---------- Document final ---------- */
function docUI(){return '<div class="docbar"><button class="btn gold" id="pdfdl">Télécharger PDF (.pdf)</button><button class="btn navy" id="html">Télécharger le BP en HTML</button><button class="btn gold" id="word">Télécharger Word (.docx)</button><button class="btn gold" id="xlsx">Télécharger Excel (.xlsx)</button><button class="btn gold" id="pptx">Télécharger PowerPoint (.pptx)</button><button class="btn" id="saveJson2">Sauvegarde (.json)</button><label class="btn" for="impDoc">Importer un BP (Word, PDF, Excel)</label><input type="file" id="impDoc" class="hidden" accept=".xlsx,.xlsm,.docx,.pdf,.json"></div><p class="note" style="margin-top:-6px">Les fichiers Word, PDF et Excel produits ici gardent les données du BP : vous pouvez les réimporter plus tard, même après les avoir retouchés. Vos autres documents (statuts, devis, états financiers) se déposent dans la partie « Suivi du dossier ».</p>'+(guided()?'<p class="note">Ce document contient seulement vos réponses. Les rubriques sans réponse ne sont pas imprimées.</p>':isFSRP()?'<p class="note">Les mentions « À compléter » vous signalent ce qui manque. Elles ne sont pas imprimées dans les fichiers téléchargés.</p>':"")+'<div class="sheet"><div class="doc" id="docOut"></div></div>'}
/* ---------- Ce que les exports impriment ---------- */
/* Intitul\u00E9s du document quand celui du formulaire est une question */
const DOC_LABEL={maturite:"Stade de l'offre",validation:"Validation de la demande"};
const docLabel=x=>DOC_LABEL[x[0]]||x[1];
const finFilled=f=>!!((f.inv||[]).some(r=>num(r.m))||num(f.ca1)||num(f.apport)||num(f.subv)||num(f.emp)||(f.ext||[]).some(r=>num(r.m))||(f.pers||[]).some(r=>num(r.s)));
const secFilled=x=>x.id=="finances"?finFilled(P.fin):(x.f||[]).some(k=>k[0]!="format"&&String(P.s[k[0]]||"").trim());
/* Les deux formats FSRP portent le nom de leur guichet. Les valeurs enregistr\u00E9es dans les plans (FMT_FP, FMT_FM) ne changent pas. */
const GUICHET={[FMT_FP]:"Guichet 1 : Entreprise individuelle ou TPE",[FMT_FM]:"Guichet 2 : PME"};
const fmtLabel=o=>GUICHET[o]?"FSRP \u00B7 "+GUICHET[o]:o;
/* Au-del\u00E0 de 28,5 millions FCFA, le sous-projet rel\u00E8ve du Guichet 3 */
const guichetDoc=cout=>(fmtOf()==FMT_FM&&cout>28500000?"Guichet 3 : PME":GUICHET[fmtOf()]).toUpperCase();
/* L'aper\u00E7u signale ce qui reste \u00AB \u00C0 compl\u00E9ter \u00BB ; les fichiers t\u00E9l\u00E9charg\u00E9s ne l'impriment pas */
function printHTML(){
 const h=docHTML();if(!isFSRP()||guided())return h;
 const box=document.createElement("div");box.innerHTML=h;trimDoc(box,P.s);return box.innerHTML;
}
function docHTML(){
 if(isFSRP())return docFSRP();
 const s=P.s,c=compute(P.fin),date=new Date().toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"});
 const parts=SECTIONS.filter(x=>x.id!="document"&&x.id!="suivi"&&secFilled(x));
 let h='<div class="cover"><div class="k">BUSINESS PLAN · CONFIDENTIEL</div><h1>'+esc(s.nom||P.name)+'</h1>'+(s.promoteur?'<p>'+esc(s.promoteur)+'</p>':"")+(s.lieu?'<p>'+esc(s.lieu)+'</p>':"")+(s.contact?'<p>'+esc(s.contact)+'</p>':"")+'<p style="margin-top:18px;color:#C9A84C">'+date+'</p></div>';
 const order=parts.map(x=>x.id).sort((a,b)=>(b=="synthese")-(a=="synthese"));
 if(!order.length)h+='<p>Ce business plan ne contient pas encore de réponses.</p>';else h+='<h2>Sommaire</h2><ol class="toc">'+order.map(id=>'<li>'+SECTIONS.find(x=>x.id==id).t+'</li>').join("")+'</ol>';
 order.forEach((id,i)=>{
  const sec=SECTIONS.find(x=>x.id==id);h+='<h2>'+(i+1)+'. '+sec.t+'</h2>';
  if(id=="finances"){const f=P.fin;
   h+='<h4>Programme d\'investissements</h4>'+stbl(["Montant (FCFA)","Durée (ans)","Dotation annuelle"],f.inv.map(r=>["",esc(r.l),invAcc(r),[num(r.m),num(r.d),num(r.d)?num(r.m)/num(r.d):0]]).concat([["","Total","",[c.invTot,null,c.dot[0]],"tot"]])).replace(/<th>Réf\.<\/th>/,"<th></th>");
   h+='<h4>Principales hypothèses</h4><p>Chiffre d\'affaires de '+fm(f.ca1)+' FCFA HT en année 1, puis croissance de '+pct(num(f.g2))+' et '+pct(num(f.g3))+'. Achats consommés : '+pct(num(f.achats))+' du chiffre d\'affaires. Effectif : '+f.pers.reduce((a,r)=>a+num(r.n),0)+' personne(s). Délais : clients '+f.dc+' jours, stock '+f.ds+' jours, fournisseurs '+f.df+' jours.</p>';
   h+='<h4>Compte de résultat prévisionnel (SYSCOHADA révisé)</h4>'+crSysco(c)+'<h4>Bilan prévisionnel (SYSCOHADA révisé)</h4>'+bilanTable(c)+'<h4>Plan de financement</h4>'+pfTable(c);
   h+='<h4>Rentabilité de l\'investissement</h4><p>Taux d\'actualisation retenu : '+pct(num(f.act))+'. Valeur résiduelle : '+(f.vr=="none"?"non prise en compte":"valeur nette comptable des investissements et BFR récupéré en fin d\'année 3")+'.</p>'+rentaHTML(c,false);
   h+='<h4>Indicateurs clés</h4><ul>'+checks(c,f).map(k=>'<li><b>'+k[1]+'</b> : '+k[2]+'</li>').join("")+'</ul>';
   h+='<h4>Annexe : détail par compte de gestion</h4>'+comptesTable(c);
  }else sec.f.forEach(x=>{const v=String(s[x[0]]||"").trim();if(v&&x[0]!="format")h+=(id=="synthese"&&x[0]=="resume"?"":'<h4>'+docLabel(x)+'</h4>')+'<p>'+esc(v)+'</p>'});
 });
 h+='<div class="foot">Dossier élaboré avec la plateforme Business Plan en ligne de Cogesto Consulting · www.cogestoconsulting.com · Les prévisions financières sont des estimations établies à partir des hypothèses du promoteur.</div>';
 return h;
}

/* ---------- Variante : plan d'affaires au format du canevas FSRP-SN ---------- */
const fmtOf=()=>P&&P.s?P.s.format||"":"";
const isFSRP=()=>fmtOf()==FMT_FM||fmtOf()==FMT_FP;
/* ---------- Formulaires FSRP guid\u00E9s (TPE et PME) : questions \u00E0 c\u00F4t\u00E9 des cases, r\u00E9ponses seules dans le document ---------- */
const guided=()=>!!(P&&P.fin&&P.fin.guide=="FSRP"&&window.BP_GUIDES&&isFSRP());
const guide=()=>window.BP_GUIDES[fmtOf()==FMT_FP?"tpe":"pme"];
/* Chiffres du document : les lignes propos\u00E9es par le mod\u00E8le et rest\u00E9es \u00E0 z\u00E9ro ne sont pas imprim\u00E9es */
function docFin(){
 if(!guided())return P.fin;
 const m=r=>num(r.m)!=0;
 return Object.assign({},P.fin,{inv:P.fin.inv.filter(m),ext:P.fin.ext.filter(m),pers:P.fin.pers.filter(r=>String(r.l||"").trim()||num(r.s))});
}
function guideIntro(){
 const g=guide();
 return '<div class="guide"><h3>Est-ce le bon mod\u00E8le&nbsp;? ('+GUICHET[fmtOf()]+')</h3><p>'+esc(g.regle)+'</p><h3>Comment remplir ce dossier</h3><ul>'+g.how.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul></div>';
}
function guideField(x){
 const [id,l,t]=x,q=t=="area"&&guide().f[id];if(!q)return "";
 return '<div class="f full ask"><label for="f_'+id+'">'+l+'</label><div class="askrow"><div class="q" id="q_'+id+'"><ul>'+q.q.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul>'+(q.ex?'<p><b>Exemple :</b> '+esc(q.ex)+'</p>':"")+'</div><textarea id="f_'+id+'" data-s="'+id+'" rows="5" aria-describedby="q_'+id+'" placeholder="Votre r\u00E9ponse">'+esc(P.s[id]||"")+'</textarea></div></div>';
}
function guidePc(s){
 const filled=k=>String(P.s[k]||"").trim();
 if(s.id=="finances"){const f=docFin(),k=[f.inv.length,num(f.ca1),f.ext.length,f.pers.length,num(f.apport)+num(f.emp)+num(f.subv)];return Math.round(k.filter(Boolean).length/k.length*100)}
 const L=(s.f||[]).filter(x=>x[2]!="area"||guide().f[x[0]]);
 return L.length?Math.round(L.filter(x=>filled(x[0])).length/L.length*100):null;
}
/* Partie du document o\u00F9 ranger une r\u00E9ponse que le canevas ne reprend pas de lui-m\u00EAme */
const GUIDE_PLACE={
 tpe:{projet:1,offre:2,marche:2,commercial:2,operations:3,equipe:3,juridique:1,risques:2,fsrp1:1,fsrp2:2,synthese:1,demande:4,emplois:3,fournisseurs:3,produitsTransf:3,moyensActuels:3,moyensNouveaux:3,calendrier:3,cadreSuivi:3},
 pme:{projet:2,offre:4,marche:4,commercial:4,operations:5,equipe:5,juridique:2,risques:6,fsrp1:3,fsrp2:4,synthese:1,existants:5,docsAdmin:2}
};
const GUIDE_COLS={existants:["D\u00E9signation","Quantit\u00E9","Valeur estim\u00E9e (FCFA)"],calendrier:["Activit\u00E9","D\u00E9but","Fin","Responsable"],cadreSuivi:["R\u00E9sultat attendu","Indicateur","Situation de d\u00E9part","Cible","Source de v\u00E9rification"],mix:["Segment de client\u00E8le","Produit propos\u00E9","Prix","Lieu de distribution","Communication"],planMkt:["Type d'action","P\u00E9riode","Co\u00FBt (FCFA)"]};
function guideBlock(k,l,v){
 if(k.startsWith("s_")){const r=fieldDef("r_"+k.slice(2));l="R\u00E9ponse aux "+(r?r[1].charAt(0).toLowerCase()+r[1].slice(1):"risques")}
 const h='<h4>'+l.replace(/ \(tableau \d\)/,"")+'</h4>',c=GUIDE_COLS[k];
 if(!c||!v.includes(";"))return h+'<p>'+esc(v)+'</p>';
 return h+'<div class="scroll"><table><thead><tr>'+c.map(x=>'<th>'+x+'</th>').join("")+'</tr></thead><tbody>'+v.split(/\n+/).map(r=>r.trim()).filter(Boolean).map(r=>r.split(";").map(x=>x.trim())).map(r=>'<tr>'+c.map((_,i)=>'<td>'+esc(i==c.length-1?r.slice(i).join(" ; "):r[i]||"")+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
}
function guidedDoc(){
 const real=P.s,A=[];
 SECTIONS.forEach(sec=>(sec.f||[]).forEach(x=>{const v=String(real[x[0]]||"").trim();if(v&&x[0]!="format")A.push({k:x[0],l:docLabel(x),area:x[2]=="area",v,sec:sec.id})}));
 /* 1. R\u00E9ponses que le canevas laisserait de c\u00F4t\u00E9 : on le remplit avec des rep\u00E8res et on regarde lesquels manquent */
 const marks={format:real.format};A.forEach((a,i)=>{marks[a.k]="QZ"+i+"ZQ"});
 let probe;try{P.s=marks;probe=canevasFSRP()}finally{P.s=real}
 const rest=A.filter((a,i)=>!probe.includes("QZ"+i+"ZQ"));
 const box=document.createElement("div");box.innerHTML=canevasFSRP();
 const heads=()=>[...box.children].filter(e=>e.tagName=="H2");
 const small=rest.filter(a=>!a.area),body=box.querySelector("table.fiche tbody");
 if(small.length&&body){
  const at=[...body.rows].find(r=>r.cells[0].textContent=="Cat\u00E9gorie de promoteur")||null;
  small.forEach(a=>{const tr=document.createElement("tr");tr.innerHTML='<td class="ref">'+a.l+'</td><td>'+esc(a.v)+'</td>';body.insertBefore(tr,at)});
 }
 const place=GUIDE_PLACE[fmtOf()==FMT_FP?"tpe":"pme"];
 rest.filter(a=>a.area).forEach(a=>{
  const n=heads()[(place[a.k]??place[a.sec])+1]||box.querySelector(":scope>.foot"),t=document.createElement("div");
  t.innerHTML=guideBlock(a.k,a.l,a.v);
  let at=n;if(n&&fmtOf()==FMT_FP){const d=[...box.querySelectorAll("h4")].find(e=>e.textContent=="D\u00E9cision du comit\u00E9 de s\u00E9lection");if(d&&d.nextElementSibling&&d.nextElementSibling.nextElementSibling===n)at=d}
  [...t.childNodes].forEach(e=>box.insertBefore(e,at));
 });
 trimDoc(box,real);
 return box.innerHTML;
}
/* Ce qui n'a pas de r\u00E9ponse n'est pas imprim\u00E9 */
function trimDoc(box,real){
 const RES="R\u00E9serv\u00E9 au comit\u00E9 de s\u00E9lection.";
 box.querySelectorAll("table.fiche tr").forEach(r=>{if(r.querySelector(".todo"))r.remove()});
 box.querySelectorAll("p.todo").forEach(p=>{if(p.textContent!=RES)p.remove()});
 const f=docFin();
 if(!f.inv.length&&!num(f.ca1))box.querySelectorAll("table.fiche tr").forEach(r=>{if(/^Indicateurs (financiers|\u00E9conomiques)/.test(r.cells[0].textContent))r.remove()});
 const nil=t=>/^[\s\u2013\-]*$/.test(t);
 box.querySelectorAll("table").forEach(t=>{
  const th=t.tHead?t.tHead.textContent:"";
  if(th.includes("Nature du risque"))[...t.tBodies[0].rows].forEach(r=>{if([...r.cells].slice(1).every(c=>nil(c.textContent)))r.remove();else [...r.cells].forEach(c=>{if(nil(c.textContent))c.textContent=""})});
  if(th.includes("Forces"))[...t.tBodies].forEach(b=>[...b.rows].forEach(r=>[...r.cells].forEach(c=>{if(nil(c.textContent))c.textContent=""})));
  const rows=[...t.tBodies].flatMap(b=>[...b.rows]);
  const empty=!rows.length||(th.includes("Forces")?rows.every(r=>nil(r.textContent)):rows.length==1&&rows[0].classList.contains("tot")&&[...rows[0].cells].slice(1).every(c=>/^[\s\u20130]*$/.test(c.textContent)));
  if(empty)(t.parentElement.classList.contains("scroll")?t.parentElement:t).remove();
 });
 const has=k=>String(real[k]||"").trim();
 [...box.querySelectorAll("p")].forEach(p=>{
  const t=p.textContent;
  if(t.startsWith("D\u00E9but pr\u00E9vu : ")){
   const L=[has("dateDemarrage")&&"D\u00E9but pr\u00E9vu : "+has("dateDemarrage")+".",has("dateFin")&&"Fin pr\u00E9vue : "+has("dateFin")+".",has("calendrier")&&"Le d\u00E9tail figure au tableau 1 (partie 5)."].filter(Boolean);
   if(L.length)p.textContent=L.join(" ");else p.remove();
  }
  else if(t=="Voir le tableau 2 (partie 5)."&&!has("cadreSuivi"))p.remove();
  else if(t.startsWith("Synth\u00E8se des risques")&&!(p.nextElementSibling&&p.nextElementSibling.matches(".scroll")))p.remove();
  else if(t.startsWith("Le budget d\u00E9taill\u00E9 figure")&&!f.inv.length)p.textContent="Le budget d\u00E9taill\u00E9 figure au plan financier (partie 7).";
 });
 [...box.querySelectorAll("h4")].reverse().forEach(h=>{const n=h.nextElementSibling;if(!/^4\.\d /.test(h.textContent)&&(!n||/^H[24]$/.test(n.tagName)||n.classList.contains("foot")))h.remove()});
}
/* Pr\u00E9sentation PowerPoint : on reprend les r\u00E9ponses que ces formulaires demandent */
function guideSlides(){
 if(!guided())return P.s;
 const s=P.s,pick=(...k)=>k.map(x=>String(s[x]||"").trim()).find(Boolean)||"";
 return Object.assign({},s,{resume:pick("resume","activitesSP","activite"),probleme:pick("probleme","contexte"),valeur:pick("valeur","innovation","activitesSP"),cible:pick("cible","segments"),canaux:pick("canaux","prix","segments"),process:pick("process","mecanisme","local"),dirigeant:pick("dirigeant","experience")});
}
function syncSecs(){const cur=SECTIONS[step]&&SECTIONS[step].id;SECTIONS=ALL_SECTIONS.filter(s=>!s.fsrp||isFSRP());const i=SECTIONS.findIndex(s=>s.id==cur);step=i<0?0:i}
const docFSRP=()=>guided()?guidedDoc():canevasFSRP();
function canevasFSRP(){
 const s=P.s,f=docFin(),c=compute(f),small=fmtOf()==FMT_FP,date=new Date().toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"});
 const V=k=>String(s[k]||"").trim(),first=(...k)=>{for(const x of k){const v=V(x);if(v)return v}return ""};
 const P_=t=>t?'<p>'+esc(t)+'</p>':'<p class="todo">À compléter.</p>',P0=t=>t?'<p>'+esc(t)+'</p>':"";
 const H=(t,...k)=>'<h4>'+t+'</h4>'+P_(first(...k));
 const cell=v=>typeof v=="number"?'<td class="num'+(v<-0.5?" neg":"")+'">'+fm(v)+'</td>':'<td class="num">'+v+'</td>';
 const T=(head,rows)=>'<div class="scroll"><table><thead><tr>'+head.map((x,i)=>'<th'+(i?' class="num"':"")+'>'+x+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr class="'+(r[2]||"")+'"><td>'+r[0]+'</td>'+r[1].map(cell).join("")+'</tr>').join("")+'</tbody></table></div>';
 const TT=(head,txt,empty)=>{const L=String(txt||"").split(/\n+/).map(l=>l.trim()).filter(Boolean).map(l=>l.split(";").map(x=>x.trim()));
  if(!L.length)return '<p class="todo">'+(empty||"Tableau à compléter.")+'</p>';
  return '<div class="scroll"><table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join("")+'</tr></thead><tbody>'+L.map(r=>'<tr>'+head.map((_,i)=>'<td>'+esc(i==head.length-1&&r.length>head.length?r.slice(i).join(" ; "):(r[i]||""))+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>'};
 const fiche=rows=>'<div class="scroll"><table class="fiche"><tbody>'+rows.map(r=>'<tr><td class="ref">'+r[0]+'</td><td>'+(r[1]===""||r[1]==null?'<span class="todo">À compléter</span>':r[1])+'</td></tr>').join("")+'</tbody></table></div>';
 const e=k=>esc(V(k)),F=v=>fm(v)+" FCFA";
 const apport=num(f.apport),subv=num(f.subv),emp=num(f.emp),cout=c.invTot+Math.max(0,c.bfr[0]),gap=Math.max(0,cout-apport-subv-emp);
 const lieu=[V("region")&&"Région : "+e("region"),V("departement")&&"Département : "+e("departement"),V("commune")&&"Commune : "+e("commune"),V("village")&&"Village : "+e("village")].filter(Boolean).join(" · ")||e("lieu");
 const persTot=f.pers.reduce((a,r)=>a+num(r.n),0),sal=f.pers.reduce((a,r)=>a+num(r.n)*num(r.s)*12,0),Y=[0,1,2],g=y=>Math.pow(1+num(f.aug)/100,y),inf=y=>Math.pow(1+num(f.infl)/100,y);
 const pctx=v=>(Math.round(v*1000)/10).toString().replace(".",",")+" %";
 /* investissements par rubrique du canevas */
 const CAT=[["Frais préliminaires et immobilisations incorporelles",a=>a.startsWith("21")],["Terrains",a=>a.startsWith("22")],["Constructions",a=>a=="231"],["Aménagements et installations",a=>a=="234"],["Équipements et matériels d'exploitation",a=>a.startsWith("24")]];
 const catM=CAT.map(k=>f.inv.filter(r=>k[1](invAcc(r))).reduce((a,r)=>a+num(r.m),0));
 const shares=cout?[apport/cout,emp/cout,subv/cout,gap/cout]:[0,0,0,0];
 const finRow=(l,m,cls)=>[l,[m,m*shares[0],m*shares[1],m*shares[2]].concat(gap>0.5?[m*shares[3]]:[]),cls];
 const coutTable=T(["Désignation","Montant","Apport personnel","Prêt (institution financière)","Subvention FSRP-SN"].concat(gap>0.5?["Reste à financer"]:[]),
  CAT.map((k,i)=>finRow(k[0],catM[i])).filter(r=>r[1][0]>0.5).concat([finRow("Besoin en fonds de roulement",Math.max(0,c.bfr[0])),finRow("Total",cout,"tot"),["Pourcentage",[cout?"100 %":"–",pctx(shares[0]),pctx(shares[1]),pctx(shares[2])].concat(gap>0.5?[pctx(shares[3])]:[]),"sub"]]));
 const invTable=T(["Désignation","Montant (FCFA)","Durée d'amortissement (ans)","Dotation annuelle"],f.inv.map(r=>[esc(r.l||"Investissement"),[num(r.m),String(num(r.d)||"–"),num(r.d)?num(r.m)/num(r.d):0]]).concat([["Total",[c.invTot,"",c.dot[0]],"tot"]]));
 const persTable=f.pers.length?T(["Poste","Effectif","Salaire brut mensuel","Coût annuel (charges comprises)"],f.pers.map(r=>[esc(r.l||"Poste"),[String(num(r.n)),num(r.s),num(r.n)*num(r.s)*12*(1+num(f.cs)/100)]]).concat([["Total",[String(persTot),"",sal*(1+num(f.cs)/100)],"tot"]])):'<p class="todo">Personnel à saisir dans le plan financier.</p>';
 const extTable=f.ext.length?T(["Charge de fonctionnement","Montant annuel (FCFA)"],f.ext.map(r=>[esc(r.l||"Charge"),[num(r.m)]]).concat([["Total",[f.ext.reduce((a,r)=>a+num(r.m),0)],"tot"]])):'<p class="todo">Charges de fonctionnement à saisir dans le plan financier.</p>';
 const existTable=TT(["Désignation","Quantité","Valeur estimée (FCFA)"],V("existants"),"Aucun investissement existant déclaré.");
 const acqTable=f.inv.length?T(["Description","Quantité","Prix unitaire","Montant"],f.inv.map(r=>[esc(r.l||"Investissement"),["1 lot",num(r.m),num(r.m)]]).concat([["Total",["","",c.invTot],"tot"]])):'<p class="todo">Investissements à saisir dans le plan financier.</p>';
 const ffom='<div class="scroll"><table><thead><tr><th>Forces</th><th>Faiblesses</th></tr></thead><tbody><tr><td>'+(e("forces")||"–")+'</td><td>'+(e("faiblesses")||"–")+'</td></tr></tbody><thead><tr><th>Opportunités</th><th>Menaces</th></tr></thead><tbody><tr><td>'+(e("opportunites")||"–")+'</td><td>'+(e("menaces")||"–")+'</td></tr></tbody></table></div>';
 const vanTri="VAN à "+pct(num(f.act))+" : "+fm(c.van)+" FCFA · TRI du projet : "+triTxt(c.tri)+" · TRI des fonds propres : "+triTxt(c.triFP)+" · délai de récupération : "+(c.payback!==null?c.payback.toFixed(1).replace(".",",")+" ans":"au-delà de 3 ans");
 const ecoTxt=c.ca[0]?"Taux d'excédent brut d'exploitation : "+pctx(c.ebe[0]/c.ca[0])+" en année 1 et "+pctx(c.ca[2]?c.ebe[2]/c.ca[2]:0)+" en année 3. Rentabilité nette (résultat net / chiffre d'affaires) : "+pctx(c.ca[2]?c.rn[2]/c.ca[2]:0)+" en année 3.":"";
 const caTable=T(["En FCFA","Année 1","Année 2","Année 3"],[["Chiffre d'affaires HT",c.ca,"tot"]]);
 /* tableaux financiers */
 const extL=f.ext.map(r=>["&nbsp;&nbsp;"+esc(r.l||"Autre charge"),Y.map(y=>-num(r.m)*inf(y))]);
 const crRows=[["Chiffre d'affaires HT",c.ca,"sub"],["Achats consommés",c.ach.map(v=>-v)],["Marge brute",c.mb,"sub"],["Charges externes",c.ext.map(v=>-v)],...extL,["Valeur ajoutée",c.va,"sub"],["Impôts et taxes",c.tax.map(v=>-v)],["Salaires employés",Y.map(y=>-sal*g(y))],["Charges sociales employés",Y.map(y=>-sal*num(f.cs)/100*g(y))],["Excédent brut d'exploitation",c.ebe,"sub"],["Frais bancaires, charges financières",c.int.map(v=>-v)],["Dotations aux amortissements",c.dot.map(v=>-v)]]
  .concat(c.rep_.some(v=>v>0.5)?[["Quote-part de subvention virée au résultat",c.rep_]]:[]).concat([["Résultat avant impôts",c.rai,"sub"],["Impôt sur les sociétés",c.is.map(v=>-v)],["Résultat net comptable",c.rn,"tot"]]);
 const pc=(a,y)=>c.ca[y]?pctx(a[y]/c.ca[y]):"–";
 const caf6=[["Chiffre d'affaires",c.ca],["Achats consommés",c.ach],["Marge globale",c.mb],["Charges externes",c.ext],["Valeur ajoutée",c.va],["Impôts et taxes",c.tax],["Charges de personnel",c.pers],["Excédent brut d'exploitation",c.ebe],["Dotations aux amortissements",c.dot],["Résultat d'exploitation",c.re],["Charges financières",c.int],["Résultat financier",c.int.map(v=>-v)],["Résultat courant",Y.map(y=>c.re[y]-c.int[y])],["Impôt sur le résultat",c.is],["Résultat de l'exercice",c.rn],["Capacité d'autofinancement",c.caf]];
 const caf6T='<div class="scroll"><table><thead><tr><th>En FCFA</th><th class="num">Année 1</th><th class="num">%</th><th class="num">Année 2</th><th class="num">%</th><th class="num">Année 3</th><th class="num">%</th></tr></thead><tbody>'+caf6.map((r,i)=>'<tr class="'+([2,4,7,9,14,15].includes(i)?"sub":"")+'"><td>'+r[0]+'</td>'+Y.map(y=>cell(r[1][y])+'<td class="num">'+pc(r[1],y)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
 const autoT=T(["En FCFA","Année 1","Année 2","Année 3"],[["Résultat de l'exercice",c.rn],["+ Dotations aux amortissements",c.dot]].concat(c.rep_.some(v=>v>0.5)?[["− Quote-part de subvention virée au résultat",c.rep_.map(v=>-v)]]:[]).concat([["Capacité d'autofinancement",c.caf,"sub"],["− Remboursement des emprunts",c.remb.map(v=>-v)],["Autofinancement net",Y.map(y=>c.caf[y]-c.remb[y]),"tot"]]));
 const cf=Y.map(y=>c.ext[y]+c.pers[y]+c.tax[y]+c.dot[y]+c.int[y]),mcv=Y.map(y=>c.ca[y]-c.ach[y]),tx=Y.map(y=>c.ca[y]?mcv[y]/c.ca[y]:0),seuil=Y.map(y=>tx[y]>0?cf[y]/tx[y]:0);
 const seuilT=T(["En FCFA","Année 1","Année 2","Année 3"],[["Ventes + production réelle",c.ca],["Achats consommés",c.ach],["Total des coûts variables",c.ach,"sub"],["Marge sur coûts variables",mcv],["Taux de marge sur coûts variables",tx.map(pctx)],["Coûts fixes",cf],["Total des charges",Y.map(y=>c.ach[y]+cf[y]),"sub"],["Résultat courant avant impôts",Y.map(y=>c.re[y]-c.int[y])],["Seuil de rentabilité (chiffre d'affaires)",seuil,"tot"],["Excédent / insuffisance",Y.map(y=>c.ca[y]-seuil[y])],["Point mort par jour ouvré (300 jours)",seuil.map(v=>v/300)]]);
 const bfrT=T(["En FCFA","Délai (jours)","Année 1","Année 2","Année 3"],[["Crédit clients HT",[String(num(f.dc)),...c.clients]],["Stocks",[String(num(f.ds)),...c.stock]],["Dettes fournisseurs HT",[String(num(f.df)),...c.fourn.map(v=>-v)]],["Besoin en fonds de roulement",["",...c.bfr],"tot"]]);
 const pfT=T(["En FCFA","Année 1","Année 2","Année 3"],[["Immobilisations",[c.invTot,0,0]],["Variation du besoin en fonds de roulement",c.dbfr],["Remboursement d'emprunts",c.remb],["Total des besoins",c.besoins,"sub"],["Apport personnel",[apport,0,0]],["Emprunts",[emp,0,0]],["Subventions",[subv,0,0]],["Capacité d'autofinancement",c.caf],["Total des ressources",c.ress,"sub"],["Variation de trésorerie",c.solde],["Excédent de trésorerie (cumul)",c.treso,"tot"]]);
 const dotL=r=>Y.map(y=>num(r.d)>0&&y<num(r.d)?num(r.m)/num(r.d):0);
 const inc=f.inv.filter(r=>invAcc(r).startsWith("21")),corp=f.inv.filter(r=>!invAcc(r).startsWith("21")&&num(r.d)>0);
 const amoT=T(["En FCFA","Année 1","Année 2","Année 3"],[["<b>Amortissements incorporels</b>",Y.map(y=>inc.reduce((a,r)=>a+dotL(r)[y],0)),"sub"],...inc.map(r=>["&nbsp;&nbsp;"+esc(r.l),dotL(r)]),["<b>Amortissements corporels</b>",Y.map(y=>corp.reduce((a,r)=>a+dotL(r)[y],0)),"sub"],...corp.map(r=>["&nbsp;&nbsp;"+esc(r.l),dotL(r)]),["Total amortissements",c.dot,"tot"]]);
 /* trésorerie mensuelle de l'année 1 (ventes et charges lissées sur 12 mois) */
 const M=[...Array(12).keys()],m1=(v,i)=>i==0?v:0,d12=v=>v/12;
 const ench=M.map(i=>m1(apport+emp+subv,i)+d12(c.ca[0]));
 const dec=M.map(i=>m1(c.invTot,i)+d12(c.ach[0]+c.ext[0]+c.tax[0]+c.pers[0]+c.int[0]+c.remb[0]));
 let cu=0;const sol=M.map(i=>ench[i]-dec[i]),cum=sol.map(v=>cu+=v);
 const trM=(a,b)=>T(["En FCFA",...M.slice(a,b).map(i=>"Mois "+(i+1))],[["Apport personnel",M.slice(a,b).map(i=>m1(apport,i))],["Emprunts",M.slice(a,b).map(i=>m1(emp,i))],["Subventions",M.slice(a,b).map(i=>m1(subv,i))],["Chiffre d'affaires",M.slice(a,b).map(()=>d12(c.ca[0]))],["Total des encaissements",ench.slice(a,b),"sub"],["Immobilisations",M.slice(a,b).map(i=>m1(c.invTot,i))],["Achats",M.slice(a,b).map(()=>d12(c.ach[0]))],["Charges externes",M.slice(a,b).map(()=>d12(c.ext[0]))],["Impôts et taxes",M.slice(a,b).map(()=>d12(c.tax[0]))],["Salaires et charges sociales",M.slice(a,b).map(()=>d12(c.pers[0]))],["Échéances d'emprunt",M.slice(a,b).map(()=>d12(c.int[0]+c.remb[0]))],["Total des décaissements",dec.slice(a,b),"sub"],["Solde du mois",sol.slice(a,b)],["Solde de trésorerie (cumul)",cum.slice(a,b),"tot"]]);
 const finNote='<p class="note">Montants en FCFA hors taxes, calculés à partir des hypothèses du plan financier. La répartition des sources par rubrique est faite au prorata du plan de financement. Le budget mensuel lisse les ventes et les charges sur douze mois, sans saisonnalité.</p>';
 const kpi='<ul>'+checks(c,f).map(k=>'<li><b>'+k[1]+'</b> : '+k[2]+'</li>').join("")+'</ul>';
 const risks=[["Risques liés à l'environnement général","r_env","s_env"],["Risques liés au marché","r_mar","s_mar"],["Risques liés aux outils opérationnels (matériel, informatique)","r_out","s_out"],["Risques liés aux personnes","r_pers","s_pers"],["Risques liés aux tiers","r_tiers","s_tiers"],["Autres risques","r_autre","s_autre"]];
 const riskT='<div class="scroll"><table><thead><tr><th>Nature du risque</th><th>Description des risques</th><th>Stratégie de traitement</th></tr></thead><tbody>'+risks.map(r=>'<tr><td class="ref">'+r[0]+'</td><td>'+(e(r[1])||(r[1]=="r_autre"?e("risques"):"")||"–")+'</td><td>'+(e(r[2])||"–")+'</td></tr>').join("")+'</tbody></table></div>';
 const titre=e("titreSP")||esc(s.nom||P.name);
 let h='<div class="cover"><div class="k">PLAN D\'AFFAIRES · FSRP-SN · '+guichetDoc(cout)+'</div><h1>'+titre+'</h1>'+(s.nom&&V("titreSP")?'<p>'+esc(s.nom)+'</p>':"")+(s.promoteur?'<p>'+esc(s.promoteur)+'</p>':"")+(lieu?'<p>'+lieu+'</p>':"")+(s.contact?'<p>'+esc(s.contact)+'</p>':"")+'<p style="margin-top:18px;color:#C9A84C">'+date+'</p></div>';
 const ficheRows=[["Titre du sous-projet",titre],["Chaîne de valeur / filière",e("chaine")],["Nom et prénom du promoteur",esc(s.promoteur||"")],["Téléphone / adresse e-mail",esc(s.contact||"")],["Localisation géographique",lieu],["Coordonnées géographiques",e("gps")],["Catégorie de promoteur",e("categorie")],["Genre du porteur du sous-projet",e("genre")],["Âge du porteur du sous-projet",e("age")],["Documents administratifs fournis",e("docsAdmin")],["Fiche de progrès agroécologique jointe",e("agroeco")],["Attestation de détention foncière jointe",e("foncier")],["Aspects innovants du sous-projet",esc(first("innovation","valeur"))],["Description du sous-projet (objet, solution apportée, innovation)",esc(first("activitesSP","activite"))],["Effets sur l'économie (emploi, taxes, marché)",esc(first("impactSocEco"))],["Indicateurs financiers (VAN, TRI…)",esc(vanTri)],["Indicateurs économiques (productivité, rentabilité, compétitivité)",esc(ecoTxt)],["Durabilité (viabilité)",e("durabilite")],["Risques et impacts environnementaux et sociaux, mesures de gestion",esc(first("impactEnv","r_env"))],["Coût total",F(cout)],["Apport du promoteur",F(apport)],["Subvention",F(subv)],["Crédit",F(emp)]];
 if(small){
  h+='<h2>Sommaire</h2><p class="toc0">Fiche de présentation du sous-projet</p><ol class="toc"><li>Étude de marché</li><li>Étude technique</li><li>Étude financière</li><li>Récapitulatif du plan d\'affaires</li></ol>';
  h+='<h2>Fiche de présentation du sous-projet</h2>'+fiche(ficheRows)+'<h4>Inventaire des investissements existants</h4>'+existTable+'<h4>Investissements à acquérir</h4>'+acqTable+H("Remarques particulières","remarques")+'<h4>Décision du comité de sélection</h4><p class="todo">Réservé au comité de sélection.</p>';
  h+='<h2>1. Étude de marché</h2><p>Objectif : bien situer le produit sur son marché, face aux concurrents et aux besoins de la clientèle potentielle.</p>'+
   '<h4>Les produits ou services et les besoins</h4>'+P_([V("produits"),V("probleme"),V("prix"),V("valeur")].filter(Boolean).join("\n\n"))+
   '<h4>Le marché ou la demande</h4>'+P_([V("cible"),V("hypVentes"),V("demandeCar")].filter(Boolean).join("\n\n"))+(V("risques")?'<p><b>Risques économiques et parades.</b> '+esc(V("risques"))+'</p>':"")+
   '<h4>Forces, faiblesses, opportunités et menaces (FFOM)</h4>'+ffom+
   '<h4>Situation des concurrents</h4>'+P_(V("concurrence"));
  h+='<h2>2. Étude technique</h2><h4>Matériel et équipements : inventaire et budget</h4>'+invTable+P0(first("equipements","moyensNouveaux"))+
   '<h4>Lieu d\'implantation</h4>'+P_([lieu.replace(/<[^>]+>/g,""),V("local")].filter(Boolean).join("\n\n"))+
   '<h4>Moyens humains et de fonctionnement</h4>'+persTable+extTable;
  const CE=Y.map(y=>c.pers[y]+c.tax[y]+c.ext[y]+c.int[y]);
  h+='<h2>3. Étude financière</h2><h4>Chiffre d\'affaires prévisionnel</h4><ul><li>Chiffre d\'affaires par jour : '+F(c.ca[0]/360)+'</li><li>Chiffre d\'affaires par mois : '+F(c.ca[0]/12)+'</li><li>Chiffre d\'affaires annuel : '+F(c.ca[0])+'</li></ul>'+
   '<h4>Montant total des charges</h4><ul><li>Achats : '+F(c.ach[0])+'</li><li>Charges d\'exploitation (personnel, impôts et taxes, loyer, énergie, téléphone, assurances, frais financiers, autres charges) : '+F(CE[0])+'</li></ul>'+
   '<h4>Résultat annuel du sous-projet</h4><ul><li>Marge d\'exploitation = chiffre d\'affaires − achats − charges : '+F(c.ca[0]-c.ach[0]-CE[0])+'</li><li>Amortissements : '+F(c.dot[0])+'</li><li>Résultat d\'exploitation : '+F(c.ca[0]-c.ach[0]-CE[0]-c.dot[0])+'</li><li>Résultat net : '+F(c.rn[0])+'</li><li>Autofinancement (résultat net + amortissements'+(c.rep_[0]>0.5?' − quote-part de subvention':'')+') : '+F(c.caf[0])+'</li></ul>'+
   '<h4>Schéma de financement</h4>'+T(["En FCFA","Montant"],[["Montant de l'investissement",[c.invTot]],["Besoin en fonds de roulement",[Math.max(0,c.bfr[0])]],["Total des besoins",[cout],"sub"],["Fonds propres (apport)",[apport]],["Fonds recherchés (subvention et crédit)",[subv+emp]],["Total des ressources",[apport+subv+emp],"tot"]]);
  const vm=f.caNat=="701",am=f.achNat=="601"||(!f.achNat&&vm),tr=Y.map(y=>f.ext.filter(r=>grpExt(extAcc(r))=="RG").reduce((a,r)=>a+num(r.m)*inf(y),0));
  const RE=Y.map(y=>c.ca[y]-c.ach[y]-CE[y]-c.dot[y]);
  h+='<h2>4. Récapitulatif du plan d\'affaires</h2>'+T(["En FCFA","Année 1","Année 2","Année 3"],[["Ventes de marchandises",vm?c.ca:[0,0,0]],["Ventes de produits, travaux, services",vm?[0,0,0]:c.ca],["1. Chiffre d'affaires (CA)",c.ca,"sub"],["Achats de marchandises",am?c.ach.map(v=>-v):[0,0,0]],["Achats de matières premières et autres achats",am?[0,0,0]:c.ach.map(v=>-v)],["Charges de personnel",c.pers.map(v=>-v)],["Transports",tr.map(v=>-v)],["Services extérieurs et autres charges",Y.map(y=>-(c.ext[y]-tr[y]))],["Frais financiers",c.int.map(v=>-v)],["Impôts et taxes",c.tax.map(v=>-v)],["2. Charges d'exploitation (CE)",Y.map(y=>-(c.ach[y]+CE[y])),"sub"],["Dotations aux amortissements et aux provisions",c.dot.map(v=>-v)],["3. Résultat d'exploitation (RE)",RE,"sub"]].concat(c.rep_.some(v=>v>0.5)?[["Quote-part de subvention virée au résultat",c.rep_]]:[]).concat([["Impôt sur le résultat",c.is.map(v=>-v)],["4. Résultat net (RN)",c.rn,"sub"],["Dotations aux amortissements et aux provisions",c.dot]]).concat(c.rep_.some(v=>v>0.5)?[["Quote-part de subvention (neutralisée)",c.rep_.map(v=>-v)]]:[]).concat([["5. Capacité d'autofinancement globale",c.caf,"sub"],["Remboursement en capital",c.remb.map(v=>-v)],["Dividende ou prélèvement",[0,0,0]],["Autofinancement net",Y.map(y=>c.caf[y]-c.remb[y]),"tot"]]))+finNote;
  h+='<h4>Rentabilité de l\'investissement</h4>'+rentaHTML(c,false)+'<h4>Indicateurs clés</h4>'+kpi;
 }else{
  h+='<h2>Sommaire</h2><ol class="toc"><li>Résumé exécutif</li><li>Présentation de l\'entreprise ou du projet</li><li>Description du projet</li><li>Étude de marché</li><li>Étude technique (moyens de production et organisation)</li><li>Étude des risques et hypothèses</li><li>Plan financier</li></ol>';
  h+='<h2>1. Résumé exécutif</h2>'+(V("resume")?P_(V("resume")):"")+H("Présentation de la PME","activite","produits")+
   '<h4>Présentation des porteurs de projet</h4>'+P_([s.promoteur,s.contact,V("dirigeant"),V("experience")].filter(Boolean).join("\n"))+
   '<h4>Potentiel en termes de taille et de profit</h4>'+P_(c.ca[0]?"Le chiffre d'affaires prévu passe de "+fm(c.ca[0])+" FCFA en année 1 à "+fm(c.ca[2])+" FCFA en année 3. Le résultat net atteint "+fm(c.rn[2])+" FCFA la troisième année, pour une capacité d'autofinancement de "+fm(c.caf[2])+" FCFA. "+vanTri+".":"")+
   '<h4>Besoin financier</h4>'+T(["En FCFA","Montant"],[["Coût total du sous-projet",[cout],"sub"],["Subvention sollicitée auprès du FSRP-SN",[subv]],["Apport du promoteur",[apport]],["Crédit recherché",[emp]]].concat(gap>0.5?[["Reste à financer",[gap],"tot"]]:[]))+(V("demande")?P_(V("demande")):"");
  h+='<h2>2. Présentation de l\'entreprise ou du projet</h2>'+fiche([["Titre du sous-projet",titre],["Localisation",lieu],["Coordonnées géographiques",e("gps")],["Statut juridique",esc(s.forme||"")],["Catégorie de promoteur",e("categorie")],["Profil",e("profil")],["Raison sociale du promoteur",esc(s.nom||"")],["Date de création",e("dateCreation")],["Expérience",e("experience")],["Représentant légal (nom et fonction)",e("representant")||esc(s.promoteur||"")],["Responsable du sous-projet (nom et fonction)",e("responsable")],["Adresse",e("adresse")],["Téléphone / e-mail",esc(s.contact||"")],["Activités principales",esc(first("activite","produits"))],["Chaîne de valeur prioritaire",e("chaine")],["Zone de production",e("zoneProd")],["Formation et encadrement envisagés",e("formationEnv")],["Montant total du sous-projet",F(cout)],["Montant sollicité (subvention FSRP-SN)",F(subv)],["Contribution (apport)",F(apport)],["Crédit recherché",F(emp)],["Date de démarrage",[e("dateDemarrage"),V("dateFin")?"fin prévue : "+e("dateFin"):""].filter(Boolean).join(" · ")]])+
   '<h4>Résumé du sous-projet</h4>'+P_([V("activitesSP"),V("resultats")].filter(Boolean).join("\n\n"));
  h+='<h2>3. Description du projet</h2>'+H("Contexte et justification","contexte")+H("Pertinence","pertinence")+H("Objectifs","objectifsSP","objectifs")+H("Résultats attendus","resultats")+H("Activités","activitesSP")+H("Mécanisme de mise en œuvre","mecanisme","process")+H("Impact environnemental","impactEnv")+
   '<h4>Moyens de production</h4>'+P_([V("moyensActuels")&&"Moyens actuels : "+V("moyensActuels"),V("moyensNouveaux")&&"Moyens nouveaux prévus : "+V("moyensNouveaux")].filter(Boolean).join("\n\n")||V("equipements"))+
   H("Acteurs et partenariat","partenaires")+H("Produits fabriqués ou transformés","produitsTransf")+H("Innovation","innovation","valeur")+
   '<h4>Impact économique, social et environnemental</h4>'+P_([V("impactSocEco"),V("genreInclusion")&&"Genre et inclusion : "+V("genreInclusion")].filter(Boolean).join("\n\n"))+
   '<h4>Calendrier prévisionnel des investissements</h4><p>Début prévu : '+(e("dateDemarrage")||"à préciser")+'. Fin prévue : '+(e("dateFin")||"à préciser")+'. Le détail figure au tableau 1 (partie 5).</p>'+
   H("Mécanismes de suivi-évaluation","suiviEval")+H("Suivi et durabilité","durabilite")+H("Capacité opérationnelle","capacite","equipeCle")+
   '<h4>Budget</h4><p>Le budget détaillé figure au plan financier (partie 7). Programme d\'investissements :</p>'+invTable+'<h4>Cadre de suivi des résultats</h4><p>Voir le tableau 2 (partie 5).</p>';
  h+='<h2>4. Étude de marché</h2><h4>4.1 Analyse du marché</h4>'+
   '<h4>Hypothèses et méthodes de l\'étude de marché</h4>'+P_(first("methode","validation"))+'<h4>Approche générale du marché</h4>'+P_([V("approche"),V("secteur")].filter(Boolean).join("\n\n"))+
   '<h4>Caractéristiques de la demande</h4>'+P_([V("demandeCar"),V("cible")].filter(Boolean).join("\n\n"))+'<h4>Caractéristiques de l\'offre</h4>'+P_(V("concurrence"))+
   '<h4>Caractéristiques de l\'environnement</h4>'+P_([V("environnement"),V("opportunites")&&"Opportunités : "+V("opportunites"),V("menaces")&&"Menaces : "+V("menaces")].filter(Boolean).join("\n\n"))+
   '<h4>Partenariats</h4>'+P_(V("partenaires"))+'<h4>Création d\'emplois</h4>'+P_([V("emplois"),persTot?"Le plan financier prévoit "+persTot+" emploi"+(persTot>1?"s":"")+" permanent"+(persTot>1?"s":"")+".":""].filter(Boolean).join("\n\n"))+(f.pers.length?persTable:"")+
   '<h4>Chiffre d\'affaires</h4>'+(V("partMarche")?'<p>Part de marché visée : '+e("partMarche")+'.</p>':"")+caTable+P0(V("hypVentes"));
  h+='<h4>4.2 Stratégie marketing, communication et politique commerciale</h4><h4>Choix des segments de clientèle</h4>'+P_(first("segments","cible"))+
   '<h4>Marketing-mix (produit, prix, place, promotion)</h4>'+(V("identite")?P_(V("identite")):"")+TT(["Segment de clientèle","Produit proposé","Positionnement en termes de prix","Lieu de distribution","Style et mode de communication"],V("mix"),"Tableau du marketing-mix à compléter.")+P0([V("prix"),V("canaux"),V("communication")].filter(Boolean).join("\n\n"))+
   '<h4>Plan marketing et actions commerciales</h4>'+TT(["Type d'action","Période","Coût (FCFA)"],V("planMkt"),"Plan d'actions à compléter.")+P0(first("moyensMkt","force"));
  h+='<h2>5. Étude technique (moyens de production et organisation)</h2>'+H("Les locaux","local")+'<h4>Le matériel</h4>'+P0(V("equipements"))+invTable+
   '<h4>Les moyens humains</h4>'+persTable+P0([V("equipeCle"),V("recrutement")].filter(Boolean).join("\n\n"))+H("Les fournisseurs et sous-traitants","fournisseurs","appro")+(V("process")?'<h4>Processus de production</h4>'+P_(V("process")):"")+(V("qualite")?'<h4>Qualité, normes et autorisations</h4>'+P_(V("qualite")):"")+
   '<h4>Tableau 1 : calendrier prévisionnel de mise en œuvre</h4>'+TT(["Activité","Début","Fin","Responsable"],V("calendrier"))+
   '<h4>Tableau 2 : cadre de suivi</h4>'+TT(["Résultat attendu","Indicateur","Situation de départ","Cible","Source de vérification"],V("cadreSuivi"));
  h+='<h2>6. Étude des risques et hypothèses</h2><p>Synthèse des risques qui pèsent sur l\'entreprise et des moyens d\'en limiter l\'impact.</p>'+riskT;
  h+='<h2>7. Plan financier</h2><h4>Coût et plan de financement du projet</h4>'+coutTable+'<h4>Besoin en fonds de roulement</h4>'+bfrT+'<h4>Plan de financement à trois ans</h4>'+pfT+'<h4>Détail des amortissements</h4>'+amoT+
   '<h4>Compte de résultat prévisionnel sur 3 ans</h4>'+T(["En FCFA","Année 1","Année 2","Année 3"],crRows)+'<h4>Capacité d\'autofinancement</h4>'+caf6T+autoT+'<h4>Seuil de rentabilité économique</h4>'+seuilT+
   '<h4>Budget prévisionnel de trésorerie, première année (mois 1 à 6)</h4>'+trM(0,6)+'<h4>Budget prévisionnel de trésorerie, première année (mois 7 à 12)</h4>'+trM(6,12)+finNote+
   '<h4>Rentabilité de l\'investissement</h4>'+rentaHTML(c,false)+'<h4>Indicateurs clés</h4>'+kpi+'<h4>Annexe : états prévisionnels au format SYSCOHADA révisé</h4>'+crSysco(c)+bilanTable(c);
 }
 h+='<div class="foot">Plan d\'affaires établi selon le canevas du FSRP-SN, avec la plateforme Business Plan en ligne de Cogesto Consulting · www.cogestoconsulting.com · Les prévisions financières sont des estimations établies à partir des hypothèses du promoteur.</div>';
 return h;
}
function dl(name,data,type){return exportFile(name,new Blob([data],{type}))}
const fname=()=>(P.s.nom||P.name||"business-plan").replace(/œ/g,"oe").replace(/Œ/g,"Oe").replace(/[ŋŊ]/g,"n").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/gi,"-").replace(/^-|-$/g,"").toLowerCase()||"business-plan";
function wordHTMLBlob(){
 const css="body{font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#1b1f33;line-height:1.5}.cover{background:#162055;color:#fff;padding:36pt;border-bottom:5pt solid #C9A84C}.cover h1{font-family:Georgia,serif;color:#fff;font-size:26pt;font-weight:normal}.cover p{color:#ffffff}.k{color:#C9A84C;font-size:9pt}h2{font-family:Georgia,serif;color:#162055;font-size:16pt;font-weight:normal;border-bottom:1.5pt solid #C9A84C;page-break-after:avoid}h4{color:#162055;font-size:11pt;margin:10pt 0 2pt}table{border-collapse:collapse;width:100%;font-size:9.5pt}th{background:#162055;color:#fff;padding:4pt 6pt;text-align:left}td{border-bottom:.5pt solid #ccc;padding:4pt 6pt}td.num,th.num{text-align:right}tr.tot td{font-weight:bold;border-top:1.5pt solid #162055}tr.sub td{font-weight:bold}td.neg{color:#b3261e}td.ref{font-weight:bold;color:#162055}td.cpt{color:#5d6280}.foot{font-size:8pt;color:#5d6280;border-top:.5pt solid #ccc;margin-top:20pt}";
 const html='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>'+esc(P.s.nom||P.name)+'</title><style>'+css+'</style></head><body>'+printHTML().replace(/\n/g,"<br>")+'</body></html>';
 return new Blob(["﻿"+html],{type:"application/msword"});
}
const jsonExport=()=>{dl(fname()+".json",JSON.stringify({name:P.name,s:P.s,fin:P.fin},null,1),"application/json");toast("Sauvegarde téléchargée.")};

/* ---------- Exports Word (.docx) et Excel (.xlsx) ---------- */
/* Bibliothèques chargées à la demande. Pour les héberger sur le site, remplacer ces adresses par /js/… */
const LIBS={
 excel:["/espace-client-app/business-plan/vendor/exceljs.min.js","https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js","https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js"],
 docx:["/espace-client-app/business-plan/vendor/docx.iife.min.js","https://cdn.jsdelivr.net/npm/docx@9.15.4/dist/index.iife.min.js","https://unpkg.com/docx@9.15.4/dist/index.iife.js"],
 pptx:["/espace-client-app/business-plan/vendor/pptxgen.bundle.js","https://cdn.jsdelivr.net/npm/pptxgenjs@4.0.1/dist/pptxgen.bundle.js"],
 pdf:["/espace-client-app/business-plan/vendor/jspdf.umd.min.js","https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js"],
 pdfdoc:["/espace-client-app/business-plan/document-pdf.js?v=2"],
 zip:["/espace-client-app/business-plan/vendor/jszip.min.js","https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"],
 pdfjs:["/espace-client-app/business-plan/vendor/pdf.min.js","https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"],
 mammoth:["/espace-client-app/business-plan/vendor/mammoth.browser.min.js","https://cdn.jsdelivr.net/npm/mammoth@1.13.0/mammoth.browser.min.js"]};
const libP={};
function loadLib(k,glob){
 if(window[glob])return Promise.resolve(window[glob]);
 if(libP[k])return libP[k];
 return libP[k]=(async()=>{
  for(const u of LIBS[k]){try{await new Promise((ok,ko)=>{const s=document.createElement("script");s.src=u;s.async=true;s.onload=ok;s.onerror=ko;document.head.appendChild(s)});if(window[glob])return window[glob]}catch(e){}}
  libP[k]=null;throw new Error("lib");
 })();
}
function dlBlob(name,blob){return exportFile(name,blob)}
async function busy(btn,fn){if(btn){btn.disabled=true;btn.dataset.l=btn.textContent;btn.textContent="Préparation…"}const plan=P;
 try{await fn((name,blob)=>{
   if(P!==plan)throw new Error("Le dossier a changé. Relancez l’export.");
   return dlBlob(name,blob);
 })}finally{if(btn){btn.disabled=false;btn.textContent=btn.dataset.l}}}

/* ----- Excel ----- */
async function buildXlsx(){
 let X;try{X=await loadLib("excel","ExcelJS")}catch(e){return null}
 const f=docFin(),c=compute(f),s=P.s,nom=s.nom||P.name;
 const wb=new X.Workbook();wb.creator="Cogesto Consulting, Business Plan en ligne";wb.lastModifiedBy=wb.creator;wb.created=new Date();wb.modified=wb.created;wb.description=bpPayload();
 const NAVY="FF162055",GOLD="FFC9A84C",SOFT="FFF4F5F9",BLUE="FF0000FF",FMT='#,##0;[Red]-#,##0;"–"',PCT='0.0%';
 const thin={style:"thin",color:{argb:"FFDFE2EC"}};
 const L=n=>String.fromCharCode(64+n);
 function sheet(name,title,widths){
  const ws=wb.addWorksheet(name,{views:[{showGridLines:false}],pageSetup:{paperSize:9,orientation:"landscape",fitToPage:true,fitToWidth:1,fitToHeight:0,margins:{left:.5,right:.5,top:.6,bottom:.6,header:.3,footer:.3}}});
  ws.columns=widths.map(w=>({width:w}));
  ws.mergeCells(1,1,1,widths.length);const t=ws.getCell(1,1);t.value=title;t.font={name:"Georgia",size:15,color:{argb:"FFFFFFFF"}};t.fill={type:"pattern",pattern:"solid",fgColor:{argb:NAVY}};t.alignment={vertical:"middle",indent:1};ws.getRow(1).height=30;
  ws.mergeCells(2,1,2,widths.length);const u=ws.getCell(2,1);u.value=nom+" · Montants en FCFA · Cogesto Consulting";u.font={italic:true,size:10,color:{argb:"FF5D6280"}};u.border={bottom:{style:"medium",color:{argb:GOLD}}};
  ws.headerFooter.oddFooter="&L"+nom.replace(/&/g,"&&")+"&RCogesto Consulting · page &P / &N";
  ws._r=4;return ws;
 }
 function head(ws,cells){const r=ws.getRow(ws._r++);cells.forEach((v,i)=>{const k=r.getCell(i+1);k.value=v;k.font={bold:true,color:{argb:"FFFFFFFF"},size:10};k.fill={type:"pattern",pattern:"solid",fgColor:{argb:NAVY}};k.alignment={vertical:"middle",horizontal:i>=cells.numFrom?"right":"left",wrapText:true}});r.height=20;return r.number}
 function sec(ws,txt){ws._r++;const k=ws.getCell(ws._r++,1);k.value=txt;k.font={name:"Georgia",size:12,bold:true,color:{argb:NAVY}}}
 function row(ws,cells,o={}){
  const r=ws.getRow(ws._r++);
  cells.forEach((v,i)=>{const k=r.getCell(i+1);k.value=v;k.border={bottom:thin};
   if(i>=(o.n??99)){k.numFmt=o.fmt&&o.fmt[i]||FMT;k.alignment={horizontal:"right"}}
   if(o.input&&o.input.includes(i))k.font={color:{argb:BLUE}};
   if(o.style=="sub"){k.font={bold:true,color:{argb:NAVY}};k.fill={type:"pattern",pattern:"solid",fgColor:{argb:SOFT}}}
   if(o.style=="tot"){k.font={bold:true,color:{argb:NAVY}};k.border={top:{style:"medium",color:{argb:NAVY}},bottom:{style:"medium",color:{argb:NAVY}}}}
   if(o.ref&&i==0)k.font=Object.assign({},k.font,{bold:true,color:{argb:NAVY}});
  });return r.number;
 }
 const F=(formula,result)=>({formula,result:isFinite(result)?result:0});
 const Y3=["Année 1","Année 2","Année 3"];

 /* Hypothèses */
 const H=sheet("Hypothèses","Hypothèses du prévisionnel",[46,14,18,14,18]);const hy={};
 sec(H,"Programme d'investissements");head(H,Object.assign(["Investissement","Compte","Montant HT","Durée (ans)","Dotation annuelle"],{numFrom:2}));
 const i0=H._r;f.inv.forEach(r=>{const n=H._r;row(H,[r.l,invAcc(r),num(r.m),num(r.d),F("IF(D"+n+">0,C"+n+"/D"+n+",0)",num(r.d)?num(r.m)/num(r.d):0)],{n:2,input:[0,1,2,3],fmt:{3:"0"}})});
 hy.inv=row(H,["Total","",F(f.inv.length?"SUM(C"+i0+":C"+(H._r-1)+")":"0",c.invTot),"",F(f.inv.length?"SUM(E"+i0+":E"+(H._r-1)+")":"0",c.dot[0])],{n:2,style:"tot"});
 sec(H,"Financement initial");head(H,Object.assign(["Ressource","","Montant / valeur"],{numFrom:2}));
 hy.apport=row(H,["Apport personnel","",num(f.apport)],{n:2,input:[2]});hy.subv=row(H,[f.subvL||"Subvention","",num(f.subv)],{n:2,input:[2]});hy.emp=row(H,["Emprunt bancaire","",num(f.emp)],{n:2,input:[2]});
 hy.taux=row(H,["Taux d'intérêt annuel","",num(f.taux)/100],{n:2,input:[2],fmt:{2:PCT}});hy.duree=row(H,["Durée du prêt (ans)","",num(f.duree)],{n:2,input:[2],fmt:{2:"0"}});
 sec(H,"Exploitation");head(H,Object.assign(["Hypothèse","Compte","Valeur"],{numFrom:2}));
 row(H,["Chiffre d'affaires année 1",f.caNat||"702",num(f.ca1)],{n:2,input:[2]});row(H,["Croissance du CA en année 2","",num(f.g2)/100],{n:2,input:[2],fmt:{2:PCT}});row(H,["Croissance du CA en année 3","",num(f.g3)/100],{n:2,input:[2],fmt:{2:PCT}});
 row(H,["Achats consommés (% du CA)",f.achNat||"602",num(f.achats)/100],{n:2,input:[2],fmt:{2:PCT}});row(H,["Hausse annuelle des charges","",num(f.infl)/100],{n:2,input:[2],fmt:{2:PCT}});
 row(H,["Impôts et taxes hors IS (par an)","641",num(f.taxes)],{n:2,input:[2]});row(H,["Impôt sur les sociétés (% du résultat)","891",num(f.is)/100],{n:2,input:[2],fmt:{2:PCT}});row(H,["Minimum fiscal (% du CA)","895",num(f.imf)/100],{n:2,input:[2],fmt:{2:'0.00%'}});
 row(H,["Délai de paiement clients (jours)","411",num(f.dc)],{n:2,input:[2],fmt:{2:"0"}});row(H,["Stock moyen (jours d'achats)","3",num(f.ds)],{n:2,input:[2],fmt:{2:"0"}});row(H,["Délai de paiement fournisseurs (jours)","401",num(f.df)],{n:2,input:[2],fmt:{2:"0"}});
 sec(H,"Charges externes annuelles (année 1)");head(H,Object.assign(["Charge","Compte","Montant annuel"],{numFrom:2}));
 const e0=H._r;f.ext.forEach(r=>{const a=extAcc(r);row(H,[r.l,a,num(r.m)],{n:2,input:[0,1,2]})});row(H,["Total","",F(f.ext.length?"SUM(C"+e0+":C"+(H._r-1)+")":"0",f.ext.reduce((a,r)=>a+num(r.m),0))],{n:2,style:"tot"});
 sec(H,"Personnel");head(H,Object.assign(["Poste","Effectif","Salaire brut mensuel","","Coût annuel brut"],{numFrom:1}));
 const p0=H._r;f.pers.forEach(r=>{const n=H._r;row(H,[r.l,num(r.n),num(r.s),"",F("B"+n+"*C"+n+"*12",num(r.n)*num(r.s)*12)],{n:1,input:[0,1,2],fmt:{1:"0"}})});
 row(H,["Total salaires bruts","","","",F(f.pers.length?"SUM(E"+p0+":E"+(H._r-1)+")":"0",f.pers.reduce((a,r)=>a+num(r.n)*num(r.s)*12,0))],{n:1,style:"tot"});
 row(H,["Charges sociales patronales (% des salaires)","664",num(f.cs)/100],{n:2,input:[2],fmt:{2:PCT}});row(H,["Hausse annuelle des salaires","",num(f.aug)/100],{n:2,input:[2],fmt:{2:PCT}});
 H._r++;H.getCell(H._r,1).value="Les valeurs en bleu sont les hypothèses saisies dans la plateforme.";H.getCell(H._r,1).font={italic:true,size:9,color:{argb:"FF5D6280"}};

 /* Compte de résultat SYSCOHADA */
 const CR=sheet("Compte de résultat","Compte de résultat prévisionnel (SYSCOHADA révisé)",[8,52,14,17,17,17]);
 head(CR,Object.assign(["Réf.","Libellé","Comptes",...Y3],{numFrom:3}));
 const rows=syscoRows(c),pos={};
 const SUMS={XA:["TA","RA","RB"],XB:["TA","TB","TC"],XC:["XB","RA","RB","RC","RD","RE","RG","RH","RI","RJ"],XD:["XC","RK"],XE:["XD","RL"],XF:["RM"],XG:["XE","XF"],XH:["TO"],XI:["XG","XH","RS"]};
 rows.forEach(r=>{const n=CR._r;pos[r[0]]=n;
  const vals=[0,1,2].map(y=>{const col=L(4+y);if(SUMS[r[0]]){const refs=SUMS[r[0]].filter(k=>pos[k]);return F(refs.length?refs.map(k=>col+pos[k]).join("+"):"0",r[3][y])}return r[3][y]});
  row(CR,[r[0],r[1].replace(/&#39;/g,"'"),r[2],...vals],{n:3,style:r[4],ref:1})});
 CR.views=[{state:"frozen",ySplit:4,showGridLines:false}];

 /* Bilan */
 const BL=sheet("Bilan","Bilan prévisionnel (SYSCOHADA révisé)",[8,52,14,17,17,17]);
 const B=c.bil,col=fn=>B.map(fn);const bp={};
 const block=(title,lines,tots)=>{sec(BL,title);head(BL,Object.assign(["Réf.","Libellé","Comptes","Fin année 1","Fin année 2","Fin année 3"],{numFrom:3}));
  lines.forEach(l=>{const n=BL._r;bp[l[0]]=n;const v=[0,1,2].map(y=>tots[l[0]]?F(tots[l[0]].filter(k=>bp[k]).map(k=>L(4+y)+bp[k]).join("+")||"0",l[3][y]):l[3][y]);row(BL,[l[0],l[1],l[2],...v],{n:3,style:l[4],ref:1})})};
 const imm=BIL_INV.filter(b=>B.some(x=>Math.abs(x.imm[b[0]])>0.5));
 const BK=col(b=>b.BB+b.BI),AZ=col(b=>b.AZ),BZ=col((b,y)=>b.AZ+BK[y]+b.BS),CP=col(b=>b.CA+b.CH+b.CJ+b.CL),DF=col((b,y)=>CP[y]+b.DA),DZ=col((b,y)=>DF[y]+b.DJ+b.DR);
 block("Actif",[...imm.map(b=>[b[0],b[1],"2 (net)",col(x=>x.imm[b[0]])]),["AZ","TOTAL ACTIF IMMOBILISÉ","",AZ,"sub"],["BB","Stocks et encours","3",col(b=>b.BB)],["BI","Clients","411",col(b=>b.BI)],["BK","TOTAL ACTIF CIRCULANT","",BK,"sub"],["BS","Banques, chèques postaux, caisse","52, 57",col(b=>b.BS)],["BZ","TOTAL GÉNÉRAL ACTIF","",BZ,"tot"]],
  {AZ:imm.map(b=>b[0]),BK:["BB","BI"],BZ:["AZ","BK","BS"]});
 block("Passif",[["CA","Capital (ou compte de l'exploitant)","101, 103",col(b=>b.CA)],["CH","Report à nouveau","12",col(b=>b.CH)],["CJ","Résultat net de l'exercice","13",col(b=>b.CJ)],["CL","Subventions d'investissement","14",col(b=>b.CL)],["CP","TOTAL CAPITAUX PROPRES","",CP,"sub"],["DA","Emprunts et dettes financières diverses","16",col(b=>b.DA)],["DF","TOTAL RESSOURCES STABLES","",DF,"sub"],["DJ","Fournisseurs d'exploitation","401",col(b=>b.DJ)],["DR","Banques, crédits de trésorerie","565",col(b=>b.DR)],["DZ","TOTAL GÉNÉRAL PASSIF","",DZ,"tot"]],
  {CP:["CA","CH","CJ","CL"],DF:["CP","DA"],DZ:["DF","DJ","DR"]});
 BL._r++;row(BL,["","Contrôle : actif − passif","",...[0,1,2].map(y=>F(L(4+y)+bp.BZ+"-"+L(4+y)+bp.DZ,0))],{n:3});

 /* Plan de financement */
 const PF=sheet("Plan de financement","Plan de financement sur 3 ans",[52,17,17,17]);
 head(PF,Object.assign(["En FCFA",...Y3],{numFrom:1}));const pf={};
 const pr=(k,lab,v,st)=>{pf[k]=PF._r;row(PF,[lab,...v],{n:1,style:st})};
 pr("i","Investissements",[c.invTot,0,0]);pr("b","Variation du BFR",c.dbfr);pr("r","Remboursement d'emprunt (capital)",c.remb);
 pf.tb=PF._r;row(PF,["Total des besoins",...[0,1,2].map(y=>F("SUM("+L(2+y)+pf.i+":"+L(2+y)+pf.r+")",c.besoins[y]))],{n:1,style:"sub"});
 pr("a","Apport personnel",[num(f.apport),0,0]);pr("s",f.subvL||"Subvention",[num(f.subv),0,0]);pr("e","Emprunt bancaire",[num(f.emp),0,0]);pr("c","Capacité d'autofinancement",c.caf);
 pf.tr=PF._r;row(PF,["Total des ressources",...[0,1,2].map(y=>F("SUM("+L(2+y)+pf.a+":"+L(2+y)+pf.c+")",c.ress[y]))],{n:1,style:"sub"});
 pf.so=PF._r;row(PF,["Solde de l'année",...[0,1,2].map(y=>F(L(2+y)+pf.tr+"-"+L(2+y)+pf.tb,c.solde[y]))],{n:1});
 row(PF,["Trésorerie de fin d'année",...[0,1,2].map(y=>F(y?L(1+y)+PF._r+"+"+L(2+y)+pf.so:"B"+pf.so,c.treso[y]))],{n:1,style:"tot"});
 PF._r++;sec(PF,"Seuil de rentabilité");head(PF,Object.assign(["En FCFA",...Y3],{numFrom:1}));
 row(PF,["Charges fixes",...[0,1,2].map(y=>c.ext[y]+c.pers[y]+c.tax[y]+c.dot[y]+c.int[y])],{n:1});row(PF,["Taux de marge sur coûts variables",...c.tm],{n:1,fmt:{1:PCT,2:PCT,3:PCT}});
 row(PF,["Point mort (chiffre d'affaires minimum)",...[0,1,2].map(y=>F("IF("+L(2+y)+(PF._r-1)+">0,"+L(2+y)+(PF._r-2)+"/"+L(2+y)+(PF._r-1)+",0)",isFinite(c.pm[y])?c.pm[y]:0))],{n:1,style:"tot"});

 /* Rentabilité */
 const RT=sheet("Rentabilité","Rentabilité de l'investissement",[52,17,17,17,17]);
 const r0=RT._r;row(RT,["Taux d'actualisation",num(f.act)/100],{n:1,input:[1],fmt:{1:PCT}});RT._r++;
 head(RT,Object.assign(["Flux de trésorerie du projet","Année 0","Année 1","Année 2","Année 3"],{numFrom:1}));const fr=RT._r;
 row(RT,["Investissements",-c.invTot,0,0,0],{n:1});row(RT,["Excédent brut d'exploitation",0,...c.ebe],{n:1});row(RT,["Impôt sur le résultat d'exploitation",0,...c.isE.map(v=>-v)],{n:1});row(RT,["Variation du BFR",0,...c.dbfr.map(v=>-v)],{n:1});row(RT,["Valeur résiduelle",0,0,0,c.vr],{n:1});
 const fn=RT._r;row(RT,["Flux net du projet",...[0,1,2,3].map(t=>F("SUM("+L(2+t)+fr+":"+L(2+t)+(fn-1)+")",c.fluxP[t]))],{n:1,style:"sub"});
 RT._r++;head(RT,Object.assign(["Flux pour le promoteur","Année 0","Année 1","Année 2","Année 3"],{numFrom:1}));
 const ff=RT._r;row(RT,["Flux des fonds propres",...c.fluxFP],{n:1,style:"sub"});
 RT._r++;sec(RT,"Indicateurs");
 row(RT,["TRI du projet",F("IFERROR(IRR(B"+fn+":E"+fn+"),\"n.c.\")",c.tri)],{n:1,fmt:{1:PCT},style:"tot"});
 row(RT,["VAN au taux d'actualisation",F("B"+fn+"+NPV(B"+r0+",C"+fn+":E"+fn+")",c.van)],{n:1,style:"tot"});
 row(RT,["TRI des fonds propres",F("IFERROR(IRR(B"+ff+":E"+ff+"),\"n.c.\")",c.triFP)],{n:1,fmt:{1:PCT},style:"tot"});
 row(RT,["Délai de récupération (années, hors valeur résiduelle)",c.payback!==null?c.payback:"au-delà de 3 ans"],{n:1,fmt:{1:"0.0"}});

 /* Comptes de gestion */
 const CG=sheet("Comptes de gestion","Détail par compte de gestion (classes 6, 7 et 8)",[12,58,17,17,17]);
 head(CG,Object.assign(["Compte","Intitulé",...Y3],{numFrom:2}));
 Object.keys(c.acc).filter(x=>c.acc[x].v.some(v=>Math.abs(v)>0.5)).sort().forEach(k=>row(CG,[k,c.acc[k].lib,...c.acc[k].v],{n:2,ref:1}));

 /* Lecture du banquier */
 const LB=sheet("Lecture du banquier","Lecture du banquier",[12,60,70]);
 head(LB,Object.assign(["Statut","Critère","Commentaire"],{numFrom:9}));
 checks(c,f).forEach(k=>{const n=row(LB,[{ok:"Conforme",warn:"À surveiller",bad:"À corriger"}[k[0]],k[1],k[2]],{});const cell=LB.getCell(n,1);cell.font={bold:true,color:{argb:{ok:"FF1F7A4D",warn:"FFB7791F",bad:"FFB3261E"}[k[0]]}};LB.getRow(n).alignment={wrapText:true,vertical:"top"}});

 const buf=await wb.xlsx.writeBuffer();
 return new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
}
async function excelExport(btn){await busy(btn,async(dlBlob)=>{
 if(window.FSRP_XLSX){try{const r=await window.FSRP_XLSX(guided()?Object.assign({},P,{fin:docFin()}):P,compute(docFin()));await dlBlob(fname()+"-modele-FSRP.xlsx",r.blob);toast(r.filieres.length?"Classeur FSRP prêt : "+r.filieres.join(", ")+". Vérifiez l'onglet Parametres.":"Classeur FSRP prêt. Choisissez vos filières dans l'onglet Parametres.");return}catch(e){console.error(e)}}
 const b=await buildXlsx();if(b){dlBlob(fname()+".xlsx",b);toast("Classeur Excel téléchargé.")}else{dlBlob(fname()+".xls",xlsHTMLBlob());toast("Export Excel simplifié (bibliothèque indisponible).")}})}
function wordExport(){dlBlob(fname()+".doc",wordHTMLBlob());toast("Document Word téléchargé.")}
function xlsHTMLBlob(){
 const c=compute(docFin());
 const html='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body><h3>Compte de résultat</h3>'+crSysco(c)+'<h3>Bilan</h3>'+bilanTable(c)+'<h3>Plan de financement</h3>'+pfTable(c)+'<h3>Rentabilité</h3>'+rentaHTML(c,false)+'</body></html>';
 return new Blob(["﻿"+html],{type:"application/vnd.ms-excel"});
}

/* ----- Word ----- */
async function buildDocx(){
 let D;try{D=await loadLib("docx","docx")}catch(e){return null}
 const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,AlignmentType,BorderStyle,ShadingType,HeadingLevel,Footer,PageNumber,LevelFormat,PageBreak,TableLayoutType}=D;
 const NAVY="162055",GOLD="C9A84C",MUTE="5D6280",RED="B3261E";
 const box=document.createElement("div");box.innerHTML=printHTML();
 const out=[];const W=9638; /* largeur utile A4, marges 2 cm, en twips */
 const none={style:BorderStyle.NONE,size:0,color:"FFFFFF"};
 const runs=(el,base={})=>{const r=[];el.childNodes.forEach(n=>{if(n.nodeType==3){const parts=n.textContent.split("\n");parts.forEach((t,i)=>{if(i)r.push(new TextRun({break:1}));if(t)r.push(new TextRun(Object.assign({text:t},base)))})}else if(n.nodeType==1){const b=Object.assign({},base);if(/^(B|STRONG)$/.test(n.tagName))b.bold=true;if(/^(I|EM)$/.test(n.tagName))b.italics=true;r.push(...runs(n,b))}});return r};
 function table(t){
  const trs=[...t.querySelectorAll("tr")];const nc=Math.max(...trs.map(r=>r.children.length));
  const sysco=t.classList.contains("sysco");const firstTxt=[...trs[0].children].map(th=>!th.classList.contains("num"));
  const nTxt=firstTxt.filter(Boolean).length,nN=nc-nTxt,numW=Math.min(1500,Math.floor(W*(nN>=5?0.74:nN==4?0.6:0.42)/Math.max(1,nN))),fs=nc>5?14:17;
  let rest=W-numW*(nc-nTxt);const txtW=firstTxt.map((isT,i)=>{if(!isT)return numW;if(sysco&&(i==0))return 600;if(sysco&&i==2&&nTxt==3)return 1000;return 0});
  const flex=firstTxt.filter((isT,i)=>isT&&!txtW[i]).length;rest-=txtW.reduce((a,v,i)=>a+(firstTxt[i]?v:0),0);const widths=firstTxt.map((isT,i)=>isT?(txtW[i]||Math.floor(rest/Math.max(1,flex))):numW);
  return new Table({width:{size:W,type:WidthType.DXA},columnWidths:widths,layout:TableLayoutType.FIXED,rows:trs.map((tr,ri)=>{
   const isH=tr.parentElement.tagName=="THEAD",tot=tr.classList.contains("tot"),sub=tr.classList.contains("sub");
   return new TableRow({tableHeader:isH,cantSplit:true,children:[...tr.children].map((td,ci)=>{
    const numC=td.classList.contains("num"),neg=td.classList.contains("neg"),ref=td.classList.contains("ref");
    return new TableCell({width:{size:widths[ci]||numW,type:WidthType.DXA},margins:{top:40,bottom:40,left:80,right:80},
     shading:isH?{type:ShadingType.CLEAR,color:"auto",fill:NAVY}:sub?{type:ShadingType.CLEAR,color:"auto",fill:"F4F5F9"}:undefined,
     borders:{top:tot?{style:BorderStyle.SINGLE,size:12,color:NAVY}:none,bottom:{style:BorderStyle.SINGLE,size:4,color:"DFE2EC"},left:none,right:none},
     children:[new Paragraph({alignment:numC?AlignmentType.RIGHT:AlignmentType.LEFT,children:[new TextRun({text:td.textContent,size:isH?Math.min(16,fs):fs,bold:isH||tot||sub||ref,color:isH?"FFFFFF":neg?RED:(tot||sub||ref)?NAVY:"1B1F33"})]})]})})})})});
 }
 function walk(el){
  for(const n of el.children){
   const tg=n.tagName;
   if(n.classList.contains("cover")){
    const ps=[];n.childNodes.forEach(k=>{if(k.nodeType!=1)return;const isK=k.classList.contains("k"),isH=k.tagName=="H1";ps.push(new Paragraph({spacing:{after:isH?240:80,before:isH?240:0},children:[new TextRun({text:k.textContent,font:isH?"Georgia":"Calibri",size:isH?52:isK?18:22,bold:false,color:isK||k.style.color?GOLD:"FFFFFF",characterSpacing:isK?40:0})]}))});
    out.push(new Paragraph({spacing:{before:2400}}));
    out.push(new Table({width:{size:W,type:WidthType.DXA},columnWidths:[W],rows:[new TableRow({children:[new TableCell({width:{size:W,type:WidthType.DXA},shading:{type:ShadingType.CLEAR,color:"auto",fill:NAVY},margins:{top:700,bottom:700,left:600,right:600},borders:{top:none,left:none,right:none,bottom:{style:BorderStyle.SINGLE,size:36,color:GOLD}},children:ps})]})]}));
    out.push(new Paragraph({spacing:{before:400},children:[new TextRun({text:"Dossier élaboré avec la plateforme Business Plan en ligne de Cogesto Consulting",italics:true,size:18,color:MUTE})]}));
    out.push(new Paragraph({children:[new PageBreak()]}));
   }
   else if(tg=="H2")out.push(new Paragraph({heading:HeadingLevel.HEADING_1,pageBreakBefore:/^\d+\. /.test(n.textContent)&&!(n.previousElementSibling&&n.previousElementSibling.classList.contains("toc")),children:[new TextRun(n.textContent)]}));
   else if(tg=="H4")out.push(new Paragraph({heading:HeadingLevel.HEADING_2,children:[new TextRun(n.textContent)]}));
   else if(tg=="P")out.push(new Paragraph({spacing:{after:120},children:runs(n)}));
   else if(tg=="UL"||tg=="OL")n.querySelectorAll(":scope>li").forEach(li=>out.push(new Paragraph({numbering:{reference:tg=="OL"?"num":"bul",level:0},spacing:{after:60},children:runs(li)})));
   else if(tg=="TABLE"){out.push(table(n));out.push(new Paragraph({spacing:{after:120}}))}
   else if(n.classList.contains("foot"))out.push(new Paragraph({spacing:{before:400},border:{top:{style:BorderStyle.SINGLE,size:4,color:"DFE2EC",space:6}},children:[new TextRun({text:n.textContent,size:16,color:MUTE})]}));
   else walk(n);
  }
 }
 walk(box);
 const doc=new Document({creator:"Cogesto Consulting",lastModifiedBy:"Cogesto Consulting",description:bpPayload(),title:(P.s.nom||P.name)+" · Business plan",
  styles:{default:{document:{run:{font:"Calibri",size:21,color:"1B1F33"},paragraph:{spacing:{line:276}}}},
   paragraphStyles:[{id:"Heading1",name:"Heading 1",basedOn:"Normal",next:"Normal",quickFormat:true,run:{font:"Georgia",size:32,color:NAVY},paragraph:{spacing:{before:360,after:160},keepNext:true,border:{bottom:{style:BorderStyle.SINGLE,size:12,color:GOLD,space:4}}}},
    {id:"Heading2",name:"Heading 2",basedOn:"Normal",next:"Normal",quickFormat:true,run:{font:"Calibri",size:23,bold:true,color:NAVY},paragraph:{spacing:{before:240,after:80},keepNext:true}}]},
  numbering:{config:[{reference:"bul",levels:[{level:0,format:LevelFormat.BULLET,text:"•",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:540,hanging:270}}}}]},{reference:"num",levels:[{level:0,format:LevelFormat.DECIMAL,text:"%1.",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:540,hanging:360}}}}]}]},
  sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1134,bottom:1134,left:1134,right:1134}}},
   footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.RIGHT,children:[new TextRun({text:(P.s.nom||P.name)+" · Business plan · Cogesto Consulting · page ",size:16,color:MUTE}),new TextRun({children:[PageNumber.CURRENT],size:16,color:MUTE})]})]})},
   children:out}]});
 return await Packer.toBlob(doc);
}
async function docxExport(btn){await busy(btn,async(dlBlob)=>{const b=await buildDocx();if(b){dlBlob(fname()+".docx",b);toast("Document Word téléchargé.")}else{dlBlob(fname()+".doc",wordHTMLBlob());toast("Export Word simplifié (bibliothèque indisponible).")}})}

/* ----- Business plan en HTML autonome, avec exports Word et Excel intégrés ----- */
const b64=blob=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(",")[1]);r.onerror=ko;r.readAsDataURL(blob)});
async function htmlExport(btn){await busy(btn,async(dlBlob)=>{
 const nm=P.s.nom||P.name,fn=fname();
 let w=await buildDocx(),wx="docx",x=await buildXlsx(),xx="xlsx";
 if(!w){w=wordHTMLBlob();wx="doc"}if(!x){x=xlsHTMLBlob();xx="xls"}
 const files={word:{name:fn+"."+wx,type:w.type,data:await b64(w)},excel:{name:fn+"."+xx,type:x.type,data:await b64(x)}};
 const css=`:root{--navy:#162055;--gold:#C9A84C;--mute:#5d6280;--line:#dfe2ec}*{box-sizing:border-box}body{margin:0;background:#eef0f5;color:#1b1f33;font:15px/1.6 "Source Sans 3",system-ui,-apple-system,"Segoe UI",sans-serif}
.bar{position:sticky;top:0;z-index:5;background:var(--navy);border-bottom:3px solid var(--gold);color:#fff}.bar .in{max-width:900px;margin:auto;display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 16px}
.bar b{font-family:"Libre Baskerville",Georgia,serif;font-weight:400;font-size:17px;margin-right:auto}.bar b small{display:block;font-family:inherit;font-size:12px;color:var(--gold)}
.bar button{min-height:42px;padding:8px 16px;border-radius:6px;border:1px solid var(--gold);background:var(--gold);color:var(--navy);font:600 15px "Source Sans 3",system-ui,sans-serif;cursor:pointer}.bar button.o{background:transparent;color:#fff;border-color:#4a579c}
.bar button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.sheet{max-width:900px;margin:24px auto 60px;background:#fff;padding:clamp(18px,5vw,56px);box-shadow:0 6px 24px rgba(22,32,85,.08)}
.doc .cover{background:var(--navy);color:#fff;padding:48px 40px;border-bottom:6px solid var(--gold);margin:0 0 34px}.doc .cover .k{color:var(--gold);font-size:13px;letter-spacing:.06em}
.doc .cover h1{font-family:"Libre Baskerville",Georgia,serif;font-weight:400;font-size:clamp(26px,4vw,36px);line-height:1.15;margin:12px 0 16px;color:#fff}.doc .cover p{margin:2px 0;color:#d6daf0}
.doc h2{font-family:"Libre Baskerville",Georgia,serif;font-weight:400;color:var(--navy);font-size:22px;border-bottom:2px solid var(--gold);padding-bottom:6px;margin:38px 0 14px}
.doc .todo{color:#8a8fa8;font-style:italic}.doc h4{color:var(--navy);margin:18px 0 4px;font-size:15px}.doc p{margin:0 0 10px;white-space:pre-line}.doc .toc{columns:2;column-gap:30px}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:13.5px;margin:6px 0 14px}th,td{padding:7px 9px;border-bottom:1px solid var(--line);text-align:left}
th{background:var(--navy);color:#fff;font-weight:600;font-size:12.5px}td.num,th.num{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
tr.tot td{font-weight:700;color:var(--navy);border-top:2px solid var(--navy)}tr.sub td{font-weight:600;background:#f6f7fa}td.neg{color:#b3261e}td.ref{font-weight:700;color:var(--navy)}td.cpt{color:var(--mute);font-size:12.5px}
.foot{margin-top:40px;padding-top:12px;border-top:1px solid var(--line);font-size:12px;color:var(--mute)}
@media(max-width:600px){.bar{position:static}.bar button{flex:1}.doc .toc{columns:1}.doc .cover{padding:30px 22px}table{font-size:12.5px}}
@media print{body{background:#fff}.bar{display:none}.sheet{box-shadow:none;margin:0;max-width:none;padding:0}.doc .cover{-webkit-print-color-adjust:exact;print-color-adjust:exact;break-after:page}th{-webkit-print-color-adjust:exact;print-color-adjust:exact}.doc h2,.doc h4{break-after:avoid}table{break-inside:avoid}}`;
 const js=`{const F=${JSON.stringify(files).replace(/</g,"\u003c")};
function get(k){const f=F[k],bin=atob(f.data),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([u],{type:f.type}));a.download=f.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},800)}
document.getElementById("bW").onclick=()=>get("word");document.getElementById("bX").onclick=()=>get("excel");document.getElementById("bP").onclick=()=>window.print();}`;
 const page='<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(nm)+' · Business plan</title>'+
  '<link href="https://fonts.googleapis.com/css2?family=Libre+Baskerville&family=Source+Sans+3:wght@400;600;700&display=swap" rel="stylesheet"><style>'+css+'</style></head><body>'+
  '<header class="bar"><div class="in"><b>'+esc(nm)+'<small>Business plan · Cogesto Consulting</small></b><button id="bW" type="button">Exporter vers Word</button><button id="bX" type="button">Exporter vers Excel</button><button id="bP" class="o" type="button">Imprimer / PDF</button></div></header>'+
  '<main class="sheet"><article class="doc">'+printHTML()+'</article></main><script>'+js+'<\/script></body></html>';
 dlBlob(fn+".html",new Blob([page],{type:"text/html"}));toast("Business plan HTML téléchargé.");
})}

/* ---------- Événements ---------- */
function setPath(p,v){const k=p.split(".");let o=P.fin;for(let i=0;i<k.length-1;i++)o=o[k[i]];o[k[k.length-1]]=v}
document.addEventListener("input",e=>{
 const t=e.target;
 if(t.dataset.s){P.s[t.dataset.s]=t.value;if(t.dataset.s=="nom"&&t.value.trim()){P.name=t.value.trim();updateHead()}if(t.dataset.s=="format"){syncSecs();renderSteps();if(P.fin.guide){render();const q=$("#f_format");if(q)q.focus()}toast(isFSRP()?"Format FSRP-SN activé : une partie « Fiche FSRP-SN » et une partie « Marché, marketing, technique et risques » s'ajoutent.":"Format standard Cogesto.")}saveSoon()}
 else if(t.dataset.p){setPath(t.dataset.p,t.type=="number"?(t.value===""?"":num(t.value)):t.value);finResults();saveSoon()}
});
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.i!==undefined||b.dataset.go!==undefined){step=+(b.dataset.i??b.dataset.go);undoResume=null;renderSteps();render();window.scrollTo({top:$("#steps").getBoundingClientRect().top+scrollY-90,behavior:"smooth"});return}
 if(b.dataset.ft!==undefined){finTab=+b.dataset.ft;render();return}
 if(b.dataset.add){const k=b.dataset.add;P.fin[k].push(k=="inv"?{l:"",c:"241",m:0,d:5}:k=="ext"?{l:"",c:"638",m:0}:{l:"",n:1,s:0});save();render();const ins=document.querySelectorAll('[data-p^="'+k+'."][type=text]');ins.length&&ins[ins.length-1].focus();return}
 if(b.dataset.del){const [k,i]=b.dataset.del.split(".");P.fin[k].splice(+i,1);save();render();progress();return}
 if(b.id=="draft")return draft();
 if(b.id=="undo"){P.s.resume=undoResume;undoResume=null;save();render();return}
 if(b.id=="pdf")return window.SMART_PRINT?window.SMART_PRINT(()=>pdfExport(b)):window.print();
 if(b.id=="word")return docxExport(b);
 if(b.id=="html")return htmlExport(b);
 if(b.id=="xlsx"||b.id=="xlsx2")return excelExport(b);
 if(b.id=="saveJson2")return jsonExport();
 if(b.id=="pptx")return pptxExport(b);
 if(b.id=="pdfdl")return pdfExport(b);
});

/* =====================================================================
   Couche « plateforme » : serveur, comptes, espaces bénéficiaire et admin
   ===================================================================== */
let ME=null,STATUTS={},MAXUP=2097152,saveQ=Promise.resolve(true);
const fmtDate=d=>{if(!d)return"";const t=new Date(String(d).replace(" ","T")+"Z");return isNaN(t)?d:t.toLocaleDateString("fr-FR",{day:"2-digit",month:"short",year:"numeric"})+" à "+t.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})};
const hm=()=>new Date().toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"});
const badge=st=>'<span class="badge st-'+esc(st)+'">'+esc(STATUTS[st]||st)+'</span>';
const bar=v=>'<span class="mini"><i style="width:'+Math.max(0,Math.min(100,+v||0))+'%"></i></span><span class="small">'+(+v||0)+' %</span>';
function setSave(t,err){const e=$("#saveState");if(e){e.textContent=t;e.style.color=err?"#ffb4ab":""}}


const api=window.cogestoClient.api;
function exportFile(name,blob){
 const result=window.SAVE_FILE(name,blob);
 if(result&&!P.lecture)void api("plan_export",{id:P.id,format:name.split(".").pop().toLowerCase()})
   .catch(()=>toast("Document généré. Impossible d’enregistrer cet export dans Odoo."));
 return result;
}
const fileUrl=window.cogestoClient.file;
let pendingSave=false;
window.addEventListener("beforeunload",e=>{
 if(saveT||pendingSave){e.preventDefault();e.returnValue=""}
});

function go(h){if(location.hash.slice(1)===h)route();else location.hash=h}
async function leaveEditor(){return P&&saveT ? save() : saveQ}
function showNav(){
 $("#nav").classList.toggle("hidden",!ME);
 if(ME){$("#who").textContent=ME.nom+(ME.role=="admin"?" · Cogesto":"");$("#navAdmin").classList.toggle("hidden",ME.role!="admin")}
}
function showView(editor){$("#vEditor").classList.toggle("hidden",!editor);$("#vApp").classList.toggle("hidden",editor)}
async function route(){
 const h=location.hash.slice(1)||"";
 if(!await leaveEditor())return;

 if(h.startsWith("plan-"))return openPlan(+h.slice(5));
 P=null;showView(false);window.scrollTo(0,0);
 if(!/^admin-(plan|lire)-/.test(h))admPlan=null;
 if(/^admin(-|$)/.test(h)&&isAdm())return admRoute(h);
 admTurn++;
 if(h=="compte")return window.cogestoClient.account();
 return homeView();
}
window.addEventListener("hashchange",route);

/* ---------- Connexion et inscription ---------- */

async function homeView(){
 $("#vApp").innerHTML='<section class="page"><div class="pageHead"><div><span class="eyebrow">Espace entrepreneur</span><h1>Mes business plans</h1><p class="lead">Vos dossiers sont enregistrés dans votre espace client Cogesto : vous les retrouvez sur tous vos appareils.</p></div><div class="acts"><button class="btn gold" data-act="new">+ Nouveau business plan</button><label class="btn" for="impNew">Importer un BP (Word, PDF, Excel)</label><input type="file" id="impNew" class="hidden" accept=".xlsx,.xlsm,.docx,.pdf,.json"></div></div><p class="note">Vous avez déjà un business plan ? Importez-le en Word (.docx), PDF ou Excel (.xlsx, y compris le modèle FSRP v7). Les rubriques reconnues sont préremplies et vous contrôlez le résultat avant de valider.</p><div id="myList" class="cardList"><p class="small">Chargement…</p></div>'+
 '<h2 class="h2">Modèles préparés par Cogesto</h2><p class="lead">Des exemples pour vous aider à démarrer, les mêmes pour tous les clients. Une copie est créée dans votre espace et vous l’adaptez à votre projet. Votre dossier n’est jamais visible par les autres clients.</p><div id="tplList" class="cardList"></div></section>';
 $("#impNew").addEventListener("change",e=>{const f=e.target.files[0];e.target.value="";if(f)importFile(f,null)});
 try{
  const [m,t]=await Promise.all([api("plans",undefined,{scope:"mine"}),api("plans",undefined,{scope:"templates"})]);
  $("#myList").innerHTML=m.plans.length?m.plans.map(p=>'<article class="pcard"><div><h3><a href="#plan-'+p.id+'">'+esc(p.titre)+'</a></h3><p class="small">Modifié le '+fmtDate(p.updated_at)+(p.submitted_at?" · transmis le "+fmtDate(p.submitted_at):"")+'</p></div><div class="pmeta">'+badge(p.statut)+bar(p.avancement)+'</div><div class="acts"><a class="btn sm navy" href="#plan-'+p.id+'">Ouvrir</a>'+(["brouillon","a_corriger"].includes(p.statut)?'<button class="btn sm danger" data-act="del" data-base="'+esc(p.revision)+'" data-id="'+p.id+'">Supprimer</button>':"")+'</div></article>').join("")
   :'<div class="empty"><p><b>Aucun business plan pour l\'instant.</b></p><p>Commencez par un plan vierge, ou partez d\'un des modèles ci-dessous.</p></div>';
  $("#tplList").innerHTML=t.plans.length?t.plans.map(p=>'<article class="pcard tpl"><div><h3>'+esc(p.titre)+'</h3><span class="ownerTag">Modèle Cogesto</span></div><div class="acts"><button class="btn sm gold" data-act="fromTpl" data-id="'+p.id+'">Partir de ce modèle</button></div></article>').join(""):'<p class="small">Aucun modèle publié pour le moment.</p>';
 }catch(x){$("#myList").innerHTML='<p class="msg err">'+esc(x.message)+'</p>'}
}
async function createPlan(opts){
 try{const r=await api("plan_create",opts);toast("Business plan créé.");go("plan-"+r.id)}catch(x){toast(x.message)}
}

/* ---------- Ouverture d'un business plan ---------- */
async function openPlan(id){
 showView(true);$("#panel").innerHTML='<p class="small">Chargement du business plan…</p>';
 try{
  const r=await api("plan",undefined,{id});const p=r.plan;
  P={id:p.id,revision:p.revision,name:p.titre,s:p.data.s||{},fin:Object.assign(blankFin(),p.data.fin||{}),statut:p.statut,user_id:p.user_id,updated_at:p.updated_at,submitted_at:p.submitted_at,owner_nom:p.owner_nom,owner_email:p.owner_email,owner_org:p.owner_org,is_template:p.is_template};
  if(Array.isArray(P.s))P.s={};["inv","ext","pers"].forEach(k=>{if(!Array.isArray(P.fin[k]))P.fin[k]=[]});
  syncSecs();if(step>=SECTIONS.length)step=0;undoResume=null;updateHead();renderSteps();render();setSave("Enregistré.");window.scrollTo(0,0);
 }catch(x){$("#panel").innerHTML='<p class="msg err">'+esc(x.message)+'</p><p><a class="btn" href="#mes-plans">Retour à mes business plans</a></p>'}
}
function updateHead(){
 if(!P)return;
 $("#planTitle").textContent=P.name;
 const own=ME&&P.user_id==ME.id;
 $("#planInfo").innerHTML=badge(P.statut)+(own?"":' <span class="ownerTag">Bénéficiaire : '+esc(P.owner_nom||"")+(P.owner_org?" · "+esc(P.owner_org):"")+'</span>')+(P.is_template?' <span class="ownerTag">Modèle publié</span>':"");
}

async function save(){
 if(!P)return false;
 if(P.lecture)return true;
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
function suiviUI(){
 const own=P.user_id==ME.id,adm=ME.role=="admin",canSubmit=["brouillon","a_corriger","valide"].includes(P.statut);
 let h='<div class="grid2"><div class="card"><h3>État du dossier</h3><p>'+badge(P.statut)+(P.submitted_at?' <span class="small">Transmis le '+fmtDate(P.submitted_at)+'</span>':"")+'</p>'+
 '<div class="f"><label for="sTitre">Titre du business plan</label><input type="text" id="sTitre" value="'+esc(P.name)+'"></div><button class="btn sm" data-act="rename">Renommer</button>';
 if(own)h+=canSubmit?'<div class="f" style="margin-top:16px"><label for="sMsg">Message pour votre conseiller (facultatif)</label><textarea id="sMsg" rows="3" placeholder="Ce que vous attendez de Cogesto, les points sur lesquels vous avez un doute…"></textarea></div><button class="btn gold" data-act="submit">Transmettre à Cogesto Consulting</button><p class="note">Votre conseiller reçoit le dossier dans son espace. Votre conseiller consultera la version transmise.</p>':'<p class="note">Le dossier est entre les mains de Cogesto Consulting. Votre conseiller consulte la dernière version transmise.</p>';
 h+='</div><div class="card"><h3>Échanges avec Cogesto</h3><div id="cmts" class="cmts"><p class="small">Chargement…</p></div><div class="f"><label for="cTxt">Votre message</label><textarea id="cTxt" rows="3"></textarea></div><button class="btn navy" data-act="comment">Envoyer</button></div></div>'+
 '<div class="grid2"><div class="card"><h3>Pièces jointes</h3><p class="note">Statuts, devis, factures pro forma, états financiers, présentation : PDF, Word, Excel, PowerPoint ou images, '+(Math.round(MAXUP/104857.6)/10).toString().replace(".",",")+' Mo maximum par fichier.</p><label class="btn gold sm" for="attF">Ajouter un fichier</label><input type="file" id="attF" class="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.png,.jpg,.jpeg,.odt,.ods,.odp"><div id="atts" style="margin-top:12px"><p class="small">Chargement…</p></div></div>'+
 '<div class="card"><h3>Importer dans ce business plan</h3><p class="note">Word, PDF ou Excel : les rubriques reconnues dans le fichier viennent compléter ou remplacer celles de ce business plan. Un écran de contrôle vous montre ce qui a été repris et ce qui reste vide avant toute modification. L\'état actuel reste dans l\'historique.</p><label class="btn sm" for="impCur">Choisir un fichier (Word, PDF, Excel)</label><input type="file" id="impCur" class="hidden" accept=".xlsx,.xlsm,.docx,.pdf,.json"></div></div>'+
 '<div class="card"><h3>Historique des versions</h3><div id="vers"><p class="small">Chargement…</p></div></div>';
 return h;
}
async function loadSuivi(){
 const pid=P.id;
 $("#attF").addEventListener("change",async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;if(f.size>MAXUP){toast("Fichier trop volumineux : "+(Math.round(f.size/104857.6)/10).toString().replace(".",",")+" Mo pour un maximum de "+(Math.round(MAXUP/104857.6)/10).toString().replace(".",",")+" Mo.");return}const fd=new FormData();fd.append("file",f);try{await api("attach",fd,{id:pid});toast("Fichier ajouté.");loadAtt()}catch(x){toast(x.message)}});
 $("#impCur").addEventListener("change",e=>{const f=e.target.files[0];e.target.value="";if(f)importFile(f,P)});
 loadCmts();loadAtt();loadVers();
}
async function loadCmts(){try{const d=await api("comments",undefined,{id:P.id});$("#cmts").innerHTML=d.comments.length?d.comments.map(c=>'<div class="cmt'+(c.role=="admin"?" adm":"")+(c.kind=="statut"?" sys":"")+'"><p>'+esc(c.message)+'</p><span class="small">'+esc(c.auteur||"")+(c.role=="admin"?" (Cogesto)":"")+' · '+fmtDate(c.created_at)+'</span></div>').join(""):'<p class="small">Aucun échange pour l\'instant.</p>';const e=$("#cmts");e.scrollTop=e.scrollHeight}catch(x){}}
async function loadAtt(){try{const d=await api("attachments",undefined,{id:P.id});$("#atts").innerHTML=d.attachments.length?'<ul class="plain">'+d.attachments.map(a=>'<li><a href="'+fileUrl(a.id)+'">'+esc(a.filename)+'</a>'+(canView(a.filename)?' <button class="btn sm navy" data-act="view" data-id="'+a.id+'" data-name="'+esc(a.filename)+'">Lire</button>':"")+'<a class="btn sm" href="'+fileUrl(a.id)+'">Télécharger</a> <span class="small">'+Math.max(1,Math.round(a.size/1024))+' Ko · '+esc(a.auteur||"")+' · '+fmtDate(a.created_at)+'</span> <button class="lnk danger" data-act="attDel" data-id="'+a.id+'">Supprimer</button></li>').join("")+'</ul>':'<p class="small">Aucune pièce jointe.</p>'}catch(x){}}
async function loadVers(){try{const d=await api("versions",undefined,{id:P.id});$("#vers").innerHTML=d.versions.length?'<div class="scroll"><table><thead><tr><th>Date</th><th>Auteur</th><th>Événement</th><th>Statut</th><th></th></tr></thead><tbody>'+d.versions.map(v=>'<tr><td>'+fmtDate(v.created_at)+'</td><td>'+esc(v.auteur||"")+'</td><td>'+esc(v.note||"")+'</td><td>'+badge(v.statut)+'</td><td><button class="btn sm" data-act="restore" data-id="'+v.id+'">Restaurer</button></td></tr>').join("")+'</tbody></table></div>':'<p class="small">Aucune version.</p>'}catch(x){}}

/* Confirmation en deux clics, sans boîte de dialogue du navigateur */
function armed(b){if(b.classList.contains("armed"))return true;document.querySelectorAll(".armed").forEach(x=>{x.classList.remove("armed");x.textContent=x.dataset.l0||x.textContent});b.dataset.l0=b.textContent;b.classList.add("armed");b.textContent="Confirmer ?";setTimeout(()=>{if(b.isConnected&&b.classList.contains("armed")){b.classList.remove("armed");b.textContent=b.dataset.l0}},4000);return false}

document.addEventListener("click",async e=>{
 const b=e.target.closest("[data-nav],[data-act],#logout");if(!b)return;
 if(b.dataset.nav){e.preventDefault();return go(b.dataset.nav)}
 if(b.id=="logout"){if(await leaveEditor())await api("logout");return}
 const a=b.dataset.act,id=+b.dataset.id;
 try{
  if(a&&a.startsWith("adm"))return isAdm()&&await admAct(a,b);
  if(a=="new")return createPlan({titre:"Nouveau business plan"});
  if(a=="fromTpl")return createPlan({from:id});
  if(a=="del"){if(!armed(b))return;await api("plan_delete",{id,base:b.dataset.base});toast("Business plan supprimé.");return homeView()}
  if(a=="rename"){const t=$("#sTitre").value.trim();if(!t)return;P.name=t;if(!await save())return;updateHead();return toast("Titre modifié.")}
  if(a=="submit"){if(!await save())return;P.revision=(await api("plan_submit",{id:P.id,base:P.revision,message:$("#sMsg").value})).revision;P.statut="soumis";P.submitted_at=new Date().toISOString().slice(0,19).replace("T"," ");updateHead();render();return toast("Business plan transmis à Cogesto Consulting.")}
  if(a=="comment"){const m=$("#cTxt").value.trim();if(!m)return;await api("comment",{id:P.id,message:m});$("#cTxt").value="";return loadCmts()}
  if(a=="view")return viewDoc(id,b.dataset.name);
  if(a=="viewClose")return closeViewer();
  if(a=="attDel"){if(!armed(b))return;await api("attach_delete",{att:id,id:P.id});return loadAtt()}
  if(a=="restore"){if(!armed(b))return;if(!await save())return;await api("version_restore",{id:P.id,base:P.revision,version_id:id});toast("Version restaurée.");return openPlan(P.id)}

 }catch(x){toast(x.message)}
});
document.addEventListener("change",e=>{const t=e.target;if(t.id=="impDoc"){const f=t.files[0];t.value="";if(f&&P)importFile(f,P)}});

/* ---------- Imports : Excel, Word, JSON ---------- */
const normL=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const cellV=c=>{let v=c&&c.value;if(v&&typeof v=="object"){if("result" in v)v=v.result;else if(v.richText)v=v.richText.map(r=>r.text).join("");else if(v.text)v=v.text}return v};
const htmlText=el=>{const d=document.createElement("div");d.innerHTML=el.innerHTML.replace(/<br\s*\/?>/gi,"\n");return d.textContent.trim()};
/* ----- Données d'origine glissées dans les fichiers exportés (PDF, Word, Excel), pour un ré-import exact ----- */
const PAY_TAG="COGESTO-BP:v1:";
function b64u(str){const b=new TextEncoder().encode(str);let s="";for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s)}
function unb64u(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new TextDecoder().decode(u)}
function bpPayload(){return PAY_TAG+b64u(JSON.stringify({name:P.name,s:P.s,fin:P.fin,at:new Date().toISOString()}))}
window.BP_PAYLOAD=()=>P?bpPayload():"";
function findPayload(txt){const m=String(txt||"").match(/COGESTO-BP:v1:([A-Za-z0-9+\/=]+)/);if(!m)return null;try{const d=JSON.parse(unb64u(m[1]));return d&&d.s&&d.fin?d:null}catch(e){return null}}
async function zipOf(file){const Z=await loadLib("zip","JSZip");return Z.loadAsync(await file.arrayBuffer())}
async function coreProps(zip){const f=zip.file("docProps/core.xml");if(!f)return {};const x=await f.async("string");const g=t=>{const m=x.match(new RegExp("<[^>]*"+t+"[^>]*>([\\s\\S]*?)</[^>]*"+t+">"));return m?m[1].replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&amp;/g,"&"):""};
 return {desc:g("dc:description"),creator:g("dc:creator"),lastBy:g("cp:lastModifiedBy"),created:g("dcterms:created"),modified:g("dcterms:modified")}}

/* ----- Lecture d'un document quelconque : voir import.js ----- */
function fieldDef(k){for(const sec of ALL_SECTIONS)for(const x of (sec.f||[]))if(x[0]==k)return x;return null}
/* Listes d\u00E9roulantes : la r\u00E9ponse du document -> l'option de la plateforme, ou null */
const FIT={
 forme:[[/entreprise individuelle|^individuel/,"Entreprise individuelle"],[/\bsuarl\b/,"SUARL"],[/\bsarl\b/,"SARL"],[/\bsasu\b/,"SASU"],[/\bsas\b/,"SAS"],[/\bsa\b|societe anonyme/,"SA"],[/\bgie\b|groupement/,"GIE"],[/cooperative|scoop/,"Soci\u00E9t\u00E9 coop\u00E9rative"],[/pas encore|a creer/,"Pas encore cr\u00E9\u00E9e"]],
 chaine:[[/\briz\b/,"Riz"],[/\blait/,"Lait"],[/oeuf|avicul|poulet|volaille/,"\u0152ufs et aviculture"],[/viande|bovin|ovin|caprin|mouton|embouche|\bporc/,"Viandes"],[/oignon|pommes? de terre|banane|horticult|maraich|tomate|piment|mangue|\bchoux?\b|carotte|legume/,"Horticulture (oignon, pomme de terre, banane\u2026)"],[/\bmil\b|sorgho|\bmais\b|fonio|cereale/,"C\u00E9r\u00E9ales s\u00E8ches (mil, sorgho, ma\u00EFs)"],[/./,"Autre"]],
 zoneProd:[[/vallee/,"Vall\u00E9e du Fleuve S\u00E9n\u00E9gal"],[/niayes/,"Niayes"],[/ferlo|sylvopastoral/,"Zone sylvopastorale (Ferlo)"],[/nord bassin/,"Nord Bassin arachidier"],[/bassin arachidier/,"Bassin arachidier"],[/haute casamance|senegal oriental/,"Haute Casamance et S\u00E9n\u00E9gal oriental"],[/casamance/,"Basse et Moyenne Casamance"],[/./,"Autre zone"]],
 categorie:[[/\bgie\b/,"GIE"],[/cooperative/,"Coop\u00E9rative"],[/organisation de producteurs|groupement/,"Organisation de producteurs"],[/individuel/,"Entreprise individuelle"],[/\bpme\b|entreprise|societe|sarl/,"PME"],[/./,"Autre"]],
 profil:[[/groupe(ment)? de femmes/,"Groupe de femmes"],[/femme/,"Femme"],[/jeune/,"Jeune"],[/diplome/,"Dipl\u00F4m\u00E9(e)s"],[/groupe/,"Groupe"],[/individuel/,"Individuel"]],
 genre:[[/mixte|femmes? et hommes?|hommes? et femmes?/,"Mixte (groupement)"],[/femme/,"Femme"],[/homme/,"Homme"]],
 agroeco:[[/^non\b/,"Non"],[/^oui\b/,"Oui"]],foncier:[[/^non\b/,"Non"],[/^oui\b/,"Oui"]],
 stade:[[/idee/,"Id\u00E9e"],[/demarrage/,"D\u00E9marrage (moins de 2 ans)"],[/creation/,"En cr\u00E9ation"],[/developpement|extension/,"D\u00E9veloppement / extension"]]};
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
/* Fichier de la plateforme retouch\u00E9 dans Word : on refait le document d'origine et on compare ligne \u00E0 ligne.
   Une ligne chang\u00E9e remplace la ligne d'origine la plus proche ; une ligne ajout\u00E9e est propos\u00E9e \u00E0 part. */
function retouches(pay,brut){
 const eclate=L=>L.flatMap(x=>x.includes(" \u00B7 ")&&x.includes(" : ")?x.split(" \u00B7 "):[x]),lignes=eclate(brut);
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
   /* R\u00E9\u00E9crite de bout en bout : la ligne nouvelle qui suit le m\u00EAme intitul\u00E9 */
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
 if(r.scan)throw new Error("Ce PDF est une image : il a \u00E9t\u00E9 scann\u00E9 ou photographi\u00E9, et la plateforme ne peut pas en lire le texte. Importez plut\u00F4t le fichier Word d'origine, ou un PDF enregistr\u00E9 depuis Word.");
 return merge(null,rangeBlocs(r.blocs,target,"PDF"),false,"PDF",target);
}
function merge(pay,out,edited,src,target){
 if(pay){
  const r={s:Object.assign({},pay.s),fin:Object.assign(blankFin(),pay.fin),name:pay.name,notes:["Fichier produit par la plateforme : toutes les rubriques et les hypothèses financières d'origine ont été retrouvées."],exact:true,src:{}};
  Object.keys(r.s).forEach(k=>r.src[k]="origine");
  if(edited&&out&&out.lignes){
   const R=retouches(pay,out.lignes);r.s=Object.assign({},r.s,R.s);R.change.forEach(k=>r.src[k]="texte");
   r.notes.push(R.change.length?"Le "+src+" a \u00E9t\u00E9 retouch\u00E9 apr\u00E8s l'export : "+R.change.length+" rubrique(s) dont le texte a chang\u00E9 sont reprises du document (rep\u00E9r\u00E9es ci-dessous).":"Le "+src+" a \u00E9t\u00E9 ouvert apr\u00E8s l'export, mais aucun texte de rubrique ne semble avoir chang\u00E9.");
   if(R.perdu.length)r.notes.push("Texte effac\u00E9 ou r\u00E9\u00E9crit dans le document : la version d'origine est gard\u00E9e pour "+R.perdu.join(", ")+". Reportez la modification \u00E0 la main si besoin.");
   if(R.ajouts.length)r.reste=R.ajouts.map(x=>({titre:"Texte ajout\u00E9 dans Word",texte:x}));
  }
  return r;
 }
 const vides=out.n<1||!Object.keys(out.s).some(k=>k!="format"&&k!="nom")&&!out.fin;
 if(vides)throw new Error("Aucune rubrique de business plan n'a \u00E9t\u00E9 reconnue dans ce "+src+". V\u00E9rifiez que c'est le bon fichier. Pour \u00EAtre reconnues, les parties doivent porter un titre, par exemple \u00AB \u00C9tude de march\u00E9 \u00BB ou \u00AB Plan de financement \u00BB.");
 const fin=out.fin;
 if(out.form&&!target)Object.assign(out,{guide:"FSRP"});
 const r={s:out.s,fin,guide:out.guide,reste:out.reste,name:out.s.nom||out.s.titreSP||"",notes:["Les intitul\u00E9s du "+src+" ont \u00E9t\u00E9 rapproch\u00E9s des rubriques de la plateforme. Relisez le r\u00E9sultat avant de valider."].concat(out.notes),src:out.src};
 if(fin&&!target)r.notes.push("Les hypoth\u00E8ses que le "+src+" ne donne pas gardent les valeurs propos\u00E9es par la plateforme : compl\u00E9tez-les dans la partie Plan financier.");
 return r;
}

/* ----- Excel : classeur de la plateforme, modèle FSRP v7, ou ancien classeur « Hypothèses » ----- */
async function openXlsx(file){
 const X=await loadLib("excel","ExcelJS"),buf=await file.arrayBuffer();let wb=new X.Workbook();
 try{await wb.xlsx.load(buf);return wb}catch(e){
  /* Dessins et graphiques que la biblioth\u00E8que ne sait pas lire : on ouvre le classeur sans eux */
  const Z=await loadLib("zip","JSZip"),z=await Z.loadAsync(buf);
  for(const p of Object.keys(z.files)){if(/^xl\/worksheets\/[^/]+\.xml$/.test(p))z.file(p,(await z.file(p).async("string")).replace(/<(legacyDrawingHF|legacyDrawing|drawing|picture)\b[^>]*\/>/g,"").replace(/<tableParts[\s\S]*?<\/tableParts>/g,""));else if(/^xl\/(worksheets\/_rels|drawings|charts|tables|media)\//.test(p))z.remove(p)}
  wb=new X.Workbook();await wb.xlsx.load(await z.generateAsync({type:"arraybuffer"}));return wb}
}
async function readXlsx(file,target){
 const zip=await zipOf(file),cp=await coreProps(zip),pay=findPayload(cp.desc);
 let wb;try{wb=await openXlsx(file)}catch(e){if(!pay)throw e;return merge(pay,null,false,"classeur",target)}
 const pm=wb.getWorksheet("Parametres");
 if(pm){const r=readV7(wb,pm);if(pay){const edited=cp.lastBy&&cp.lastBy!=cp.creator||(Date.parse(cp.modified)-Date.parse(cp.created))>180000;
   const m=merge(pay,null,false,"classeur",target);if(edited){Object.keys(r.s).forEach(k=>{if(r.s[k]&&normL(r.s[k])!=normL(m.s[k]||"")){m.s[k]=r.s[k];m.src[k]="texte"}});if(r.fin){["taux","duree","is","act","infl","aug","cs"].forEach(k=>{if(r.fin[k]!==undefined)m.fin[k]=r.fin[k]});if(r.figures){["apport","subv","emp","ca1"].forEach(k=>{if(r.fin[k])m.fin[k]=r.fin[k]})}}m.notes.push("Le classeur a été modifié dans Excel après l'export : les paramètres changés sont repris du classeur.")}return m}
  return r}
 if(pay)return merge(pay,null,false,"classeur",target);
 const ws=wb.getWorksheet("Hypothèses");if(!ws)return merge(null,rangeBlocs(window.BP_IMPORT.blocsXlsx(wb,cellV),target,"classeur"),false,"classeur",target);
 const f=blankFin();f.inv=[];f.ext=[];f.pers=[];let sec="",k=0;const n=v=>{const x=typeof v=="number"?v:num(v);return isFinite(x)?x:0};
 ws.eachRow(row=>{
  const A=cellV(row.getCell(1)),B=cellV(row.getCell(2)),C=cellV(row.getCell(3)),D=cellV(row.getCell(4)),la=normL(A);
  if(!la)return;
  if(la.startsWith("programme d investissements")){sec="inv";return}if(la.startsWith("financement initial")){sec="fin";k=0;return}if(la=="exploitation"){sec="exp";return}if(la.startsWith("charges externes")){sec="ext";return}if(la=="personnel"){sec="pers";return}
  if(["investissement","ressource","hypothese","charge","poste"].includes(la)||la.startsWith("total")||la.startsWith("les valeurs en bleu"))return;
  if(sec=="inv")f.inv.push({l:String(A),c:ACC_INV[String(B)]?String(B):guessInv(A),m:n(C),d:n(D)});
  else if(sec=="fin"){const keys=["apport","subv","emp","taux","duree"];const key=keys[k++];if(!key)return;if(key=="subv")f.subvL=String(A);f[key]=key=="taux"?n(C)*100:n(C)}
  else if(sec=="exp"){const map=[["chiffre d affaires annee 1","ca1",1],["croissance du ca en annee 2","g2",100],["croissance du ca en annee 3","g3",100],["achats consommes","achats",100],["hausse annuelle des charges","infl",100],["impots et taxes hors is","taxes",1],["impot sur les societes","is",100],["minimum fiscal","imf",100],["delai de paiement clients","dc",1],["stock moyen","ds",1],["delai de paiement fournisseurs","df",1]];
   const m=map.find(x=>la.startsWith(x[0]));if(m)f[m[1]]=Math.round(n(C)*m[2]*1000)/1000;
   if(la.startsWith("chiffre d affaires annee 1")&&ACC_CA[String(B)])f.caNat=String(B);if(la.startsWith("achats consommes")&&ACC_ACH[String(B)])f.achNat=String(B)}
  else if(sec=="ext")f.ext.push({l:String(A),c:ACC_EXT[String(B)]?String(B):guessExt(A),m:n(C)});
  else if(sec=="pers"){if(la.startsWith("charges sociales"))f.cs=Math.round(n(C)*100000)/1000;else if(la.startsWith("hausse annuelle des salaires"))f.aug=Math.round(n(C)*100000)/1000;else f.pers.push({l:String(A),n:n(B),s:n(C)})}
 });
 const rt=wb.getWorksheet("Rentabilité");if(rt)rt.eachRow(r=>{if(normL(cellV(r.getCell(1)))=="taux d actualisation")f.act=Math.round(n(cellV(r.getCell(2)))*100000)/1000});
 if(!f.inv.length&&!num(f.ca1))throw new Error("Aucune hypothèse reconnue dans ce classeur.");
 return {s:null,fin:f,name:"",notes:["Hypothèses financières lues dans l'onglet « Hypothèses »."],src:{}};
}
function readV7(wb,pm){
 const g=(ws,a)=>{const v=cellV(ws.getCell(a));return v==null?"":v},t=a=>String(g(pm,a)).trim(),nv=a=>{const v=g(pm,a);return typeof v=="number"?v:num(v)};
 const s={},src={},notes=["Classeur « Outil BP FSRP » : l'onglet Parametres a été lu."];
 const set=(k,v)=>{v=String(v||"").trim();if(v&&!/^(a completer|aucune)$/.test(normL(v))){const fv=fitSelect(k,v);if(fv!==null){s[k]=fv;src[k]="texte"}}};
 set("nom",t("C5"));set("titreSP",t("C5"));set("promoteur",t("C6"));
 const fm7={"GIE":"GIE","Coopérative / SCOOPS":"Société coopérative","Entreprise individuelle":"Entreprise individuelle","SARL":"SARL","SAS":"SAS","SA":"SA"};if(fm7[t("C7")])set("forme",fm7[t("C7")]);
 set("lieu",[t("C8"),t("C9")].filter(Boolean).join(", "));set("region",t("C8"));set("contact",t("C16"));
 const fil=[];for(let r=20;r<=29;r++){const v=t("C"+r);if(v&&v!="(Aucune)")fil.push(v+(nv("D"+r)?" ("+fm(nv("D"+r))+" "+(t("E"+r)||"")+")":""))}
 if(fil.length)set("activite","Activités du projet : "+fil.join(", ")+".");
 const ch=fil.join(" ").toLowerCase();set("chaine",/riz/.test(ch)?"Riz":/lait/.test(ch)?"Lait":/bovin|ovin|caprin|porc/.test(ch)?"Viandes":/avicult|poulet/.test(ch)?"Œufs et aviculture":/mil|sorgho|ma[iï]s|fonio/.test(ch)?"Céréales sèches (mil, sorgho, maïs)":/oignon|pomme|banane|carotte|chou|piment|mangue/.test(ch)?"Horticulture (oignon, pomme de terre, banane…)":"");
 set("cible",t("C97"));set("canaux",t("C98"));set("concurrence",t("C99"));set("communication",t("C100"));set("origine",t("C101"));set("partenaires",t("C102"));
 const pctV=a=>{const v=nv(a);return Math.round(v*(Math.abs(v)<=1?100:1)*1000)/1000};
 const f={},ti=Math.max(1,Math.min(3,["TPE","PME","Grande entreprise"].indexOf(t("C10"))+1));
 f.infl=pctV("C35");f.aug=pctV("C37");f.cs=pctV("C62");f.is=pctV("C85");f.act=pctV("C86");f.taux=pctV("F79")||pctV("G79");f.duree=nv("F80")||nv("G80")||5;
 const cE=["C","E","G"][ti-1],cS=["D","F","H"][ti-1];f.pers=[];
 for(let r=42;r<=60;r++){const e=nv(cE+r),sa=nv(cS+r);if(e>0)f.pers.push({l:t("B"+r),n:e,s:sa})}
 const ouv=nv("I61");if(ouv>0)f.pers.push({l:"Ouvriers permanents",n:ouv,s:nv(cS+"61")});
 f.ext=[];[["F67","Frais administratifs, communication, électricité","638"],["F68","Location de terres et loyers","622"],["F69","Formation, appui-conseil, certification","632"]].forEach(x=>{const v=nv(x[0]);if(v>0)f.ext.push({l:x[1],c:x[2],m:v})});
 /* Montants calculés : fiables seulement si le classeur a été recalculé et enregistré dans Excel */
 const syn=wb.getWorksheet("Synthese"),fin=wb.getWorksheet("Financement"),inv=wb.getWorksheet("Investissements");
 const fresh=syn&&t("C5")&&String(g(syn,"A1")).includes(t("C5"));let figures=false;
 if(fresh&&fin&&inv){
  f.inv=[];const acc=["22","231","234","241","245","21"];for(let r=8;r<=13;r++){const m=num(g(inv,"D"+r));if(m>0)f.inv.push({l:String(g(inv,"A"+r)),c:acc[r-8],m:Math.round(m),d:num(g(inv,"E"+r))||5})}
  f.subv=Math.round(num(g(fin,"B10")));f.apport=Math.round(num(g(fin,"B11")));f.emp=Math.round(num(g(fin,"B12")));f.subvL="Subvention FSRP-SN (subvention à coûts partagés)";
  syn.eachRow(r=>{if(/^chiffre d affaires$/.test(normL(cellV(r.getCell(1))))&&!f.ca1)f.ca1=Math.round(num(cellV(r.getCell(2))))});
  figures=true;notes.push("Investissements, plan de financement et chiffre d'affaires de l'année 1 repris des calculs du classeur.");
 }else notes.push("Les montants calculés du classeur (investissements, financement, chiffre d'affaires) n'ont pas été repris : ouvrez le fichier dans Excel, enregistrez-le, puis importez-le à nouveau pour les récupérer.");
 s.format=s.format||FMT_FM;src.format="texte";
 const F=Object.fromEntries(Object.entries(f).filter(([,v])=>Array.isArray(v)?v.length:v!==0&&v!==""));
 return {s,fin:F,name:t("C5"),notes,src,figures,v7:true};
}

/* ----- Fen\u00EAtres de l'import, pos\u00E9es sur la page (les styles de l'espace client les suivent) ----- */
function importLayer(html){
 importClose();const d=document.createElement("div");d.className="ec-shell ec-layer";d.id="impLayer";d.innerHTML='<div class="ec-app ec-plan">'+html+'</div>';
 d._o=document.body.style.overflow;d._f=document.activeElement;document.body.appendChild(d);document.body.style.overflow="hidden";const h=d.querySelector("h2");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
 return d;
}
function importClose(){const d=document.getElementById("impLayer");if(!d)return;d.remove();document.body.style.overflow=d._o||"";if(d._f&&d._f.isConnected&&d._f.focus)d._f.focus({preventScroll:true})}
document.addEventListener("keydown",e=>{const b=document.getElementById("impOk");if(e.key=="Escape"&&document.getElementById("impLayer")&&!(b&&b.disabled))importClose()});
function importError(x,name,ext){
 let m=String(x&&x.message||"");const zip=["docx","xlsx","xlsm"].includes(ext),quoi=ext=="pdf"?"Ce PDF":ext=="json"?"Cette sauvegarde":ext=="docx"?"Ce document Word":"Ce classeur Excel";
 if(x&&x.name=="PasswordException"||x&&x.locked)m=quoi+" est prot\u00E9g\u00E9 par un mot de passe. Enregistrez-en une copie sans mot de passe, puis importez-la.";
 else if(x instanceof SyntaxError||zip&&/zip|central directory|end of data|corrupt|body element|docx file/i.test(m)||/Invalid PDF|PDF structure|XRef|MissingPDF/i.test(m)||x&&x.name=="InvalidPDFException")m=quoi+" ne s'ouvre pas : le fichier est ab\u00EEm\u00E9, incomplet, ou n'est pas du bon type. Ouvrez-le sur votre appareil, enregistrez-le \u00E0 nouveau, puis r\u00E9essayez.";
 else if(!/^(Ce |Cette |Aucun|Ancien|Format)/.test(m))m=quoi+" n'a pas pu \u00EAtre lu. V\u00E9rifiez votre connexion et r\u00E9essayez, ou importez le plan dans un autre format (Word, PDF ou Excel).";
 const d=importLayer('<div id="impRev" class="modal" role="alertdialog" aria-modal="true" aria-labelledby="impErrT" aria-describedby="impErrM"><div class="mbox"><h2 id="impErrT">Import impossible</h2><p class="small">Fichier : <b>'+esc(name)+'</b></p><p class="msg err" id="impErrM"></p><p class="small">Rien n\'a \u00E9t\u00E9 modifi\u00E9 dans vos business plans.</p><div class="nav" style="border:0;padding:0;margin-top:18px"><button class="btn gold" id="impErr">Fermer</button></div></div></div>');
 d.querySelector("#impErrM").textContent=m;d.querySelector("#impErr").onclick=importClose;
}

/* ----- Écran de contrôle avant validation ----- */
function finSummary(f){if(!f)return [];const L=[];
 if(f.inv&&f.inv.length)L.push(f.inv.length+" investissement(s), "+fm(f.inv.reduce((a,r)=>a+num(r.m),0))+" FCFA");
 if(num(f.ca1))L.push("Chiffre d'affaires année 1 : "+fm(f.ca1)+" FCFA");
 if(num(f.apport)||num(f.subv)||num(f.emp))L.push("Apport "+fm(f.apport)+" · subvention "+fm(f.subv)+" · crédit "+fm(f.emp)+" FCFA");
 if(num(f.achats)&&num(f.ca1)&&!f.guide&&!("vr" in f))L.push("Achats : "+pct(f.achats)+" du chiffre d'affaires");if(num(f.emp)&&("taux" in f||"duree" in f)&&!("vr" in f))L.push("Crédit"+(num(f.taux)?" à "+pct(f.taux):"")+(num(f.duree)?" sur "+f.duree+" an(s)":""));if(num(f.taxes))L.push("Impôts et taxes : "+fm(f.taxes)+" FCFA");
 if(f.pers&&f.pers.length)L.push(f.pers.length+" poste(s) de personnel");if(f.ext&&f.ext.length)L.push(f.ext.length+" charge(s) externe(s)");
 return L}
function reviewImport(res,target,fileName){
 const got=res.s||{};let fmt=got.format||(target&&target.s.format)||"";
 if(res.v7&&!res.exact&&fmt!=FMT_FM&&fmt!=FMT_FP&&ALL_SECTIONS.some(sec=>sec.fsrp&&sec.f.some(x=>got[x[0]]))){fmt=FMT_FM;got.format=FMT_FM;res.src.format="texte";res.notes.push("Le fichier contient des rubriques propres au canevas FSRP-SN : le business plan passera au format « FSRP · Guichet 2 : PME ». Décochez « Format du business plan » pour garder le format actuel ; vous pourrez aussi en changer dans la première partie.")}
 const fsrp=fmt==FMT_FM||fmt==FMT_FP;
 const secs=ALL_SECTIONS.filter(x=>x.f&&(!x.fsrp||fsrp));
 let rows="",empty=[],nb=0;
 secs.forEach(sec=>{let part="";sec.f.forEach(x=>{const k=x[0],v=got[k];
  if(v){nb++;const cur=target&&String(target.s[k]||"").trim();part+='<li><label class="chk"><input type="checkbox" data-k="'+k+'" checked> <span><b>'+esc(x[1])+'</b>'+(res.src[k]=="texte"&&res.exact?' <span class="tag">modifié dans le fichier</span>':"")+(cur&&cur!=v?' <span class="tag warn">remplace le texte actuel</span>':"")+'<br><span class="small">'+esc(fmtLabel(String(v)).slice(0,220))+(String(v).length>220?"…":"")+'</span></span></label></li>'}
  else if(!(target&&String(target.s[k]||"").trim()))empty.push(x[1])});
  if(part)rows+='<h4>'+esc(sec.t)+'</h4><ul class="plain">'+part+'</ul>'});
 const fs=finSummary(res.fin),reste=res.reste||[],noms=secs.map(sec=>'<optgroup label="'+esc(sec.t)+'">'+sec.f.filter(x=>x[2]=="area").map(x=>'<option value="'+x[0]+'">'+esc(x[1])+'</option>').join("")+'</optgroup>').join("");
 const libre=reste.length?'<h3>\u00C0 ranger vous-m\u00EAme ('+reste.length+')</h3><p class="small">Ces passages sont dans votre fichier, mais leur titre ne correspond \u00E0 aucune rubrique. Choisissez o\u00F9 les mettre. Ceux que vous laissez sur \u00AB Ne pas reprendre \u00BB ne seront pas import\u00E9s.</p><ul class="plain impReste">'+reste.map((x,i)=>'<li><p><b>'+esc(x.titre)+'</b><br><span class="small">'+esc(x.texte.slice(0,220))+(x.texte.length>220?"\u2026":"")+'</span></p><select data-reste="'+i+'" aria-label="Rubrique pour \u00AB '+esc(x.titre)+' \u00BB"><option value="">Ne pas reprendre</option>'+noms+'</select></li>').join("")+'</ul>':"";
 const h='<div id="impRev" class="modal" role="dialog" aria-modal="true" aria-labelledby="impRevT"><div class="mbox"><h2 id="impRevT">Contrôle de l\'import</h2><p class="small">Fichier : <b>'+esc(fileName)+'</b>'+(target?" · dans le business plan en cours":" · nouveau business plan")+'</p>'+
  '<div class="msg impNotes">'+res.notes.map(n=>'<p>'+esc(n)+'</p>').join("")+'</div>'+
  (target?"":'<div class="f"><label for="impTit">Titre du business plan</label><input type="text" id="impTit" value="'+esc(res.name||fileName.replace(/\.[^.]+$/,""))+'"></div>')+
  libre+'<h3>Rubriques reprises ('+nb+')</h3>'+(rows||'<p class="small">Aucune rubrique de texte.</p>')+
  '<h3>Hypothèses financières</h3>'+(fs.length?'<label class="chk"><input type="checkbox" id="impFin" checked> <span>'+(target?"Remplacer les hypothèses financières actuelles par celles du fichier":"Reprendre les hypothèses financières du fichier")+'<br><span class="small">'+fs.map(esc).join(" · ")+'</span></span></label>':'<p class="small">Aucune hypothèse financière lue dans ce fichier'+(target?" : celles du business plan restent en place.":".")+'</p>')+
  '<h3>Rubriques restées vides ('+empty.length+')</h3>'+(empty.length?'<p class="small">'+empty.map(esc).join(" · ")+'</p>':'<p class="small">Toutes les rubriques sont renseignées.</p>')+
  '<div class="nav" style="border:0;padding:0;margin-top:18px"><p class="msg err" id="impMsg" role="alert"></p><button class="btn" id="impNo">Annuler</button><button class="btn gold" id="impOk">Valider l\'import</button></div></div></div>';
 importLayer(h);const close=importClose;
 $("#impNo").onclick=close;
 $("#impOk").onclick=async()=>{
  const keep={};document.querySelectorAll("#impRev [data-k]").forEach(c=>{if(c.checked)keep[c.dataset.k]=got[c.dataset.k]});
  document.querySelectorAll("#impRev [data-reste]").forEach(c=>{const x=c.value&&reste[+c.dataset.reste];if(x)keep[c.value]=[keep[c.value]||(target&&!got[c.value]?String(target.s[c.value]||"").trim():""),x.texte].filter(Boolean).join("\n")});
  const useFin=res.fin&&$("#impFin")&&$("#impFin").checked;const tit=$("#impTit")?$("#impTit").value.trim():"";
  $("#impOk").disabled=true;$("#impOk").textContent="Import en cours…";
  try{
   if(!target){const fin=Object.assign(blankFin(),res.guide?{guide:res.guide}:{},useFin?res.fin:{});["inv","ext","pers"].forEach(k=>{if(!Array.isArray(fin[k]))fin[k]=[]});
    const r=await api("plan_create",{titre:tit||keep.nom||"Business plan import\u00E9",data:{s:keep,fin}});close();toast("Business plan import\u00E9.");return go("plan-"+r.id)}
   if(!await save())throw new Error("Le business plan en cours n'a pas pu \u00EAtre enregistr\u00E9 : l'import n'a rien modifi\u00E9. "+($("#saveState")?$("#saveState").textContent:""));
   /* L'\u00E9tat d'avant l'import entre d'abord dans l'historique ; rien ne change \u00E0 l'\u00E9cran tant que l'import n'est pas enregistr\u00E9 */
   const avant=await api("plan_save",{id:P.id,data:{s:P.s,fin:P.fin},titre:P.name,avancement:overall(),base:P.revision,note:"Avant l'import de "+fileName});P.revision=avant.revision;
   const old={s:P.s,fin:P.fin};P.s=Object.assign({},P.s,keep);if(useFin){const nf=Object.assign({},P.fin,res.fin);["inv","ext","pers"].forEach(k=>{if(!Array.isArray(nf[k]))nf[k]=P.fin[k]||[]});P.fin=nf}
   try{const r=await api("plan_save",{id:P.id,data:{s:P.s,fin:P.fin},titre:P.name,avancement:overall(),base:P.revision,note:"Import du fichier "+fileName});P.revision=r.revision}catch(x){Object.assign(P,old);throw x}
   close();syncSecs();renderSteps();render();toast("Import validé : "+Object.keys(keep).length+" rubrique(s)"+(useFin?" et les hypothèses financières":"")+".");
  }catch(x){$("#impMsg").textContent=x.message||"Import impossible.";$("#impOk").disabled=false;$("#impOk").textContent="Valider l'import"}
 };
}
async function importFile(file,target){
 const ext=(file.name.split(".").pop()||"").toLowerCase();
 try{
  toast("Lecture du fichier\u2026");let res;
  if(!file.size)throw new Error("Ce fichier est vide.");
  const tete=new Uint8Array(await file.slice(0,8).arrayBuffer());if(["docx","xlsx","xlsm"].includes(ext)&&tete[0]==0xD0&&tete[1]==0xCF)throw Object.assign(new Error(""),{locked:true});
  if(ext=="json"){const d=JSON.parse(await file.text());if(!d||typeof d.s!="object"||!d.s||typeof d.fin!="object"||!d.fin)throw new Error("Ce fichier n'est pas une sauvegarde de business plan.");res={s:d.s,fin:Object.assign(blankFin(),d.fin),name:d.name,notes:["Sauvegarde complète de la plateforme."],src:{},exact:true}}
  else if(ext=="xlsx"||ext=="xlsm")res=await readXlsx(file,target);
  else if(ext=="docx")res=await readDocx(file,target);
  else if(ext=="pdf")res=await readPdf(file,target);
  else if(ext=="doc"||ext=="xls")throw new Error("Ancien format Office : enregistrez d'abord le fichier en ."+(ext=="doc"?"docx":"xlsx")+" depuis Word ou Excel.");
  else throw new Error("Format non pris en charge : choisissez un fichier Word (.docx), PDF, Excel (.xlsx) ou une sauvegarde .json.");
  reviewImport(res,target||null,file.name);
 }catch(x){console.error(x);$("#toast").classList.remove("show");importError(x,file.name,ext)}
}

/* ---------- Export PowerPoint ---------- */
const cut=(t,n)=>{t=String(t||"").replace(/\s+\n/g,"\n").trim();if(t.length<=n)return t;const c=t.slice(0,n);const i=Math.max(c.lastIndexOf(". "),c.lastIndexOf(".\n"));return(i>n*0.5?c.slice(0,i+1):c.replace(/\s+\S*$/,""))+" …"};
async function pptxExport(btn){await busy(btn,async(dlBlob)=>{
 let G;try{G=await loadLib("pptx","PptxGenJS")}catch(e){toast("Export PowerPoint indisponible : la bibliothèque ne s'est pas chargée.");return}
 const s=guideSlides(),f=docFin(),c=compute(f),nm=s.nom||P.name,pp=new G(),vide=guided()?" ":"À compléter.",avec=(...v)=>!guided()||v.some(x=>String(x||"").trim());pp.layout="LAYOUT_WIDE";pp.author="Cogesto Consulting";pp.title=nm+" · Business plan";
 const NV="162055",GD="C9A84C",MU="5D6280",FT="Georgia",BD="Calibri";
 pp.defineSlideMaster({title:"COG",background:{color:"FFFFFF"},objects:[{rect:{x:0,y:0,w:13.33,h:0.12,fill:{color:NV}}},{rect:{x:0,y:7.05,w:13.33,h:0.45,fill:{color:NV}}},{text:{text:nm+" · Business plan · Cogesto Consulting · www.cogestoconsulting.com",options:{x:0.5,y:7.08,w:10,h:0.38,fontFace:BD,fontSize:10,color:"FFFFFF"}}}],slideNumber:{x:12.3,y:7.1,w:0.6,h:0.3,fontFace:BD,fontSize:10,color:GD}});
 const slide=(title)=>{const sl=pp.addSlide({masterName:"COG"});sl.addText(title,{x:0.5,y:0.35,w:12.3,h:0.75,fontFace:FT,fontSize:28,color:NV});sl.addShape(pp.ShapeType.rect,{x:0.5,y:1.12,w:1.2,h:0.06,fill:{color:GD},line:{color:GD}});return sl};
 const body=(sl,txt,o={})=>sl.addText(cut(txt,o.max||900)||vide,Object.assign({x:0.5,y:1.45,w:12.3,h:5.3,fontFace:BD,fontSize:16,color:"1B1F33",valign:"top",paraSpaceAfter:8},o));
 const two=(sl,t1,x1,t2,x2,max)=>{[[t1,x1,0.5],[t2,x2,6.9]].forEach(([t,x,X])=>{sl.addText(t,{x:X,y:1.45,w:5.9,h:0.45,fontFace:BD,fontSize:16,bold:true,color:NV});sl.addText(cut(x,max||520)||vide,{x:X,y:1.95,w:5.9,h:4.9,fontFace:BD,fontSize:14,color:"1B1F33",valign:"top",paraSpaceAfter:6})})};
 /* 1. Couverture */
 const c1=pp.addSlide();c1.background={color:NV};c1.addShape(pp.ShapeType.rect,{x:0,y:6.4,w:13.33,h:0.12,fill:{color:GD},line:{color:GD}});
 c1.addText("BUSINESS PLAN",{x:0.8,y:1.3,w:11,h:0.5,fontFace:BD,fontSize:14,color:GD,charSpacing:4});
 c1.addText(nm,{x:0.8,y:1.9,w:11.7,h:1.6,fontFace:FT,fontSize:40,color:"FFFFFF",valign:"top"});
 c1.addText([s.promoteur,s.lieu].filter(Boolean).join("\n")||" ",{x:0.8,y:3.7,w:11.7,h:1.2,fontFace:BD,fontSize:16,color:"D6DAF0",valign:"top"});
 c1.addText(new Date().toLocaleDateString("fr-FR",{month:"long",year:"numeric"})+" · Cogesto Consulting",{x:0.8,y:5.6,w:11.7,h:0.5,fontFace:BD,fontSize:14,color:GD});
 /* 2 à 6. Le projet */
 if(avec(s.resume,s.activite))body(slide("Le projet en bref"),s.resume||s.activite,{max:1100});
 if(avec(s.probleme,s.valeur))two(slide("Le besoin et notre réponse"),"Le besoin",s.probleme,"Notre réponse",s.valeur);
 if(avec(s.cible,s.concurrence))two(slide("Le marché"),"Les clients",s.cible,"La concurrence",s.concurrence);
 if(avec(s.canaux,s.communication,s.process,s.equipements))two(slide("Vendre et produire"),"Stratégie commerciale",[s.canaux,s.communication].filter(Boolean).join("\n\n"),"Organisation de la production",s.process||s.equipements);
 if(avec(s.dirigeant,s.origine,s.equipeCle,s.appui))two(slide("L'équipe"),"Le dirigeant",s.dirigeant||s.origine,"L'équipe et les appuis",[s.equipeCle,s.appui].filter(Boolean).join("\n\n"));
 /* 7. Chiffres clés */
 const k=slide("Les chiffres clés sur 3 ans");const K=[["CA année 1",fm(c.ca[0])+" FCFA"],["CA année 3",fm(c.ca[2])+" FCFA"],["Résultat net année 3",fm(c.rn[2])+" FCFA"],["TRI du projet",triTxt(c.tri)]];
 K.forEach((x,i)=>{const X=0.5+i*3.1;k.addShape(pp.ShapeType.rect,{x:X,y:1.45,w:2.9,h:1.15,fill:{color:"F4F5F9"},line:{color:"DFE2EC"}});k.addShape(pp.ShapeType.rect,{x:X,y:1.45,w:2.9,h:0.07,fill:{color:NV},line:{color:NV}});k.addText(x[0],{x:X+0.15,y:1.58,w:2.6,h:0.35,fontFace:BD,fontSize:12,color:MU});k.addText(x[1],{x:X+0.15,y:1.93,w:2.6,h:0.55,fontFace:FT,fontSize:18,color:NV,fit:"shrink"})});
 k.addChart(pp.ChartType.bar,[{name:"Chiffre d'affaires",labels:["Année 1","Année 2","Année 3"],values:c.ca.map(Math.round)},{name:"EBE",labels:["Année 1","Année 2","Année 3"],values:c.ebe.map(Math.round)},{name:"Résultat net",labels:["Année 1","Année 2","Année 3"],values:c.rn.map(Math.round)}],
  {x:0.5,y:2.85,w:12.3,h:4.05,barDir:"col",barGrouping:"clustered",chartColors:[NV,GD,"6F7BB8"],showLegend:true,legendPos:"b",legendFontFace:BD,legendFontSize:11,catAxisLabelFontFace:BD,valAxisLabelFontFace:BD,valAxisLabelFontSize:10,catAxisLabelFontSize:12,valAxisLabelFormatCode:"#,##0",valGridLine:{color:"E6E8EF",size:0.5},showValue:false});
 /* 8. Compte de résultat */
 const T=(rows,head)=>[[...head].map((h,i)=>({text:h,options:{bold:true,color:"FFFFFF",fill:{color:NV},align:i?"right":"left"}})),...rows.map(r=>[{text:r[0],options:{bold:!!r[2],color:r[2]?NV:"1B1F33"}},...r[1].map(v=>({text:fm(v),options:{align:"right",bold:!!r[2],color:v<-0.5?"B3261E":r[2]?NV:"1B1F33"}}))])];
 const cr=slide("Compte de résultat prévisionnel (SYSCOHADA)"),R=syscoRows(c),pick=["XA","XB","XC","RK","XD","RL","XE","RM","RS","XI"];
 cr.addTable(T(R.filter(r=>pick.includes(r[0])).map(r=>[r[0]+"  "+r[1].charAt(0)+r[1].slice(1).toLowerCase(),r[3],r[0].startsWith("X")]),["En FCFA","Année 1","Année 2","Année 3"]),{x:0.5,y:1.45,w:12.3,colW:[6,2.1,2.1,2.1],fontFace:BD,fontSize:13,border:{type:"solid",color:"DFE2EC",pt:0.5},rowH:0.42});
 /* 9. Financement */
 const pf=slide("Le plan de financement");
 pf.addTable(T([["Investissements",[c.invTot,0,0]],["Variation du BFR",c.dbfr],["Remboursement d'emprunt",c.remb],["Total des besoins",c.besoins,1],["Apport personnel",[num(f.apport),0,0]],[f.subvL||"Subvention",[num(f.subv),0,0]],["Emprunt bancaire",[num(f.emp),0,0]],["Capacité d'autofinancement",c.caf],["Total des ressources",c.ress,1],["Trésorerie de fin d'année",c.treso,1]],["En FCFA","Année 1","Année 2","Année 3"]),{x:0.5,y:1.45,w:12.3,colW:[6,2.1,2.1,2.1],fontFace:BD,fontSize:13,border:{type:"solid",color:"DFE2EC",pt:0.5},rowH:0.4});
 /* 10. Lecture du banquier */
 const lb=slide("La lecture du banquier");const col={ok:"1F7A4D",warn:"B7791F",bad:"B3261E"},sym={ok:"✓",warn:"!",bad:"×"};
 checks(c,f).slice(0,7).forEach((x,i)=>{const Y=1.45+i*0.76;lb.addShape(pp.ShapeType.ellipse,{x:0.5,y:Y+0.05,w:0.42,h:0.42,fill:{color:col[x[0]]},line:{color:col[x[0]]}});lb.addText(sym[x[0]],{x:0.5,y:Y+0.05,w:0.42,h:0.42,align:"center",valign:"middle",fontFace:BD,fontSize:14,bold:true,color:"FFFFFF"});lb.addText([{text:x[1],options:{bold:true,color:NV,breakLine:true}},{text:cut(x[2],150),options:{color:MU,fontSize:12}}],{x:1.1,y:Y-0.02,w:11.7,h:0.72,fontFace:BD,fontSize:14,valign:"top"})});
 /* 11. Demande */
 if(avec(s.demande))body(slide("Notre demande"),s.demande||"Montant sollicité, type de financement et utilisation des fonds : à compléter.",{max:1000,fontSize:18});
 const blob=await pp.write({outputType:"blob"});dlBlob(fname()+".pptx",blob);toast("Présentation PowerPoint téléchargée.");
})}

/* ---------- Lecture des pièces jointes dans la plateforme ---------- */
const extOf=n=>(String(n).split(".").pop()||"").toLowerCase();
const canView=n=>["pdf","png","jpg","jpeg","txt","csv","docx","xlsx","pptx"].includes(extOf(n));
function closeViewer(){const v=$("#viewer");if(v){if(v.dataset.src)URL.revokeObjectURL(v.dataset.src);v.remove()}document.body.style.overflow=""}
async function viewDoc(id,name){
 closeViewer();const ext=extOf(name);
 const v=document.createElement("div");v.id="viewer";v.setAttribute("role","dialog");v.setAttribute("aria-modal","true");v.setAttribute("aria-label","Lecture de "+name);
 v.innerHTML='<div class="vbox"><div class="vhead"><b></b><span class="acts"><a class="btn sm gold" href="'+fileUrl(id)+'">Télécharger</a><button class="btn sm" data-act="viewClose">Fermer</button></span></div><div class="vbody"><p class="small">Chargement du document…</p></div></div>';
 v.querySelector(".vhead b").textContent=name;(document.querySelector(".ec-app")||document.body).appendChild(v);document.body.style.overflow="hidden";
 v.addEventListener("click",e=>{if(e.target===v)closeViewer()});
 const body=v.querySelector(".vbody");
 try{
  if(["pdf","png","jpg","jpeg","txt","csv"].includes(ext)){
   const src=await attSrc(id,ext);
   if(ext=="pdf"){body.innerHTML='<iframe title="'+esc(name)+'" src="'+esc(src)+'"></iframe><p class="small">Si le PDF ne s\'affiche pas sur votre téléphone, utilisez « Télécharger ».</p>';return}
   if(ext=="png"||ext=="jpg"||ext=="jpeg"){body.innerHTML='<img alt="'+esc(name)+'" src="'+esc(src)+'">';return}
   const t=await (await attBlob(id)).text();
   if(ext=="csv"){const rows=t.split(/\r?\n/).filter(Boolean).slice(0,500).map(l=>l.split(/;|,|\t/));body.innerHTML='<div class="scroll"><table>'+rows.map((r,i)=>'<tr>'+r.map(c=>(i?"<td>":"<th>")+esc(c.replace(/^"|"$/g,""))+(i?"</td>":"</th>")).join("")+'</tr>').join("")+'</table></div>'}
   else{const pre=document.createElement("pre");pre.className="vtxt";pre.textContent=t;body.innerHTML="";body.appendChild(pre)}
   return;
  }
  const buf=await (await attBlob(id)).arrayBuffer();
  if(ext=="docx"){const M=await loadLib("mammoth","mammoth");const out=await M.convertToHtml({arrayBuffer:buf});
   const d=document.createElement("div");d.innerHTML=out.value;d.querySelectorAll("script,iframe,object,embed,link,style").forEach(x=>x.remove());
   d.querySelectorAll("*").forEach(el=>[...el.attributes].forEach(at=>{if(/^on/i.test(at.name)||(at.name=="href"&&!/^https?:/i.test(at.value)))el.removeAttribute(at.name)}));
   d.querySelectorAll("a").forEach(a=>{a.target="_blank";a.rel="noopener"});
   body.innerHTML='<article class="vdoc"></article>';body.firstChild.append(...d.childNodes);return}
  if(ext=="xlsx"){const X=await loadLib("excel","ExcelJS");const wb=new X.Workbook();await wb.xlsx.load(buf);
   const sheets=wb.worksheets;let h='<div class="tabs vtabs">'+sheets.map((w,i)=>'<button type="button" class="'+(i?"":"on")+'" data-sh="'+i+'">'+esc(w.name)+'</button>').join("")+'</div>';
   h+=sheets.map((w,i)=>{let t='<div class="scroll vsheet'+(i?" hidden":"")+'" data-sheet="'+i+'"><table>';let n=0;w.eachRow({includeEmpty:false},row=>{if(n++>800)return;t+='<tr>';const cnt=Math.min(row.cellCount||0,40);for(let c=1;c<=cnt;c++){const cl=row.getCell(c);let x=(cl.isMerged&&cl.master&&cl.master.address!==cl.address)?null:cellV(cl);if(x instanceof Date)x=x.toLocaleDateString("fr-FR");const isN=typeof x=="number";t+='<td'+(isN?' class="num"':"")+'>'+esc(x==null?"":isN?(Math.abs(x)<1&&x!==0?(Math.round(x*1000)/10).toString().replace(".",",")+" %":fm(x)):x)+'</td>'}t+='</tr>'});return t+'</table></div>'}).join("");
   body.innerHTML=h;body.querySelectorAll("[data-sh]").forEach(b=>b.addEventListener("click",()=>{body.querySelectorAll("[data-sh]").forEach(x=>x.classList.toggle("on",x===b));body.querySelectorAll("[data-sheet]").forEach(x=>x.classList.toggle("hidden",x.dataset.sheet!=b.dataset.sh))}));return}
  if(ext=="pptx"){const files=await unzipText(buf,/^ppt\/slides\/slide\d+\.xml$/);const keys=Object.keys(files).sort((a,b)=>+a.match(/\d+/)[0]-+b.match(/\d+/)[0]);
   if(!keys.length)throw new Error("Aucune diapositive lisible.");
   body.innerHTML='<p class="small">Aperçu du texte des diapositives. Pour la mise en page complète, téléchargez le fichier.</p>'+keys.map((k,i)=>{const x=new DOMParser().parseFromString(files[k],"application/xml");const paras=[...x.getElementsByTagNameNS("*","p")].map(p=>[...p.getElementsByTagNameNS("*","t")].map(t=>t.textContent).join("")).filter(Boolean);
    return '<section class="vslide"><span class="small">Diapositive '+(i+1)+'</span>'+(paras.length?'<h4>'+esc(paras[0])+'</h4>'+paras.slice(1).map(p=>'<p>'+esc(p)+'</p>').join(""):'<p class="small">(diapositive sans texte)</p>')+'</section>'}).join("");return}
 }catch(x){body.innerHTML='<p class="msg err">Lecture impossible : '+esc(x.message||"format non reconnu")+'. Utilisez « Télécharger » pour ouvrir le fichier avec Word, Excel ou PowerPoint.</p>'}
}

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

/* Lecteur ZIP minimal (pour l'aperçu des fichiers PowerPoint) */
async function unzipText(buf,re){
 const dv=new DataView(buf),u8=new Uint8Array(buf);let e=buf.byteLength-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error("fichier compressé illisible");
 let p=dv.getUint32(e+16,true);const n=dv.getUint16(e+10,true),out={},dec=new TextDecoder();
 for(let k=0;k<n;k++){if(dv.getUint32(p,true)!==0x02014b50)break;const meth=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
  const name=dec.decode(u8.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;if(!re.test(name))continue;
  const lo=off+30+dv.getUint16(off+26,true)+dv.getUint16(off+28,true),data=u8.subarray(lo,lo+csz);
  if(meth===0)out[name]=dec.decode(data);else if(meth===8){const ds=new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));out[name]=await new Response(ds).text()}}
 return out;
}
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&$("#viewer"))closeViewer()});

/* ---------- Export PDF en fichier ---------- */
async function pdfExport(btn){await busy(btn,async(dlBlob)=>{
 try{
  const [L,make]=await Promise.all([loadLib("pdf","jspdf"),loadLib("pdfdoc","BP_PDF")]);
  const box=document.createElement("div");box.innerHTML=printHTML();
  const nom=String(P.s.nom||P.name||"Business plan").trim();
  const blob=await make(box,{jsPDF:L.jsPDF,nom,props:{title:/^business plan/i.test(nom)?nom:nom+" \u00B7 Business plan",author:"Cogesto Consulting",creator:"Cogesto Consulting",keywords:bpPayload()}});
  dlBlob(fname()+".pdf",blob);toast("PDF t\u00E9l\u00E9charg\u00E9.");
 }catch(e){console.error(e);toast(/dossier a chang\u00E9/.test(e&&e.message)?e.message:"Le PDF n'a pas pu \u00EAtre pr\u00E9par\u00E9. V\u00E9rifiez votre connexion, puis r\u00E9essayez.")}
})}

/* ---------- Démarrage ---------- */
async function boot(){
 try{const d=await api("me");ME=d.user;STATUTS=d.statuts||{};if(d.max_upload)MAXUP=d.max_upload}
 catch(x){showView(false);$("#vApp").innerHTML='<section class="page narrow"><h1>Plateforme indisponible</h1><p class="msg err">'+esc(x.message)+'</p><p>Vérifiez votre connexion, puis réessayez.</p></section>';return}
 showNav();if(!location.hash)location.hash=ME?(ME.role=="admin"?"admin":"mes-plans"):"connexion";else route();
}

boot();
}
