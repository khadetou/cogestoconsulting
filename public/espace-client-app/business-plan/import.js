/* Lecture d'un business plan rédigé ailleurs (Word, PDF, Excel) pour « Importer un BP ».
   app.js lit le fichier et l'écran de contrôle montre le résultat ; ici, on range le contenu.
     1. le document devient une suite de blocs : titres, paragraphes et tableaux ;
     2. chaque titre ou intitulé reconnu ouvre une rubrique de la plateforme ;
     3. les tableaux chiffrés alimentent le plan financier ;
     4. ce qui n'a pas trouvé sa place est rendu à part (« reste »), jamais perdu ni collé ailleurs.
   Aucune donnée ne quitte le navigateur. */
(function () {
  const norm = t => String(t || "").replace(/œ/gi, "oe").replace(/æ/gi, "ae").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const clean = t => String(t == null ? "" : t).replace(/[\u00a0\u202f\u2009\u2007]/g, " ").replace(/[\u00ad\u200b]/g, "").replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").trim();
  const BOX = /[☐☑☒✓✔✗✘\uf0a8\uf0fe\uf0fd]/;
  const ON = /[☑☒✓✔✗✘\uf0fe\uf0fd]/;

  /* ---------- Numérotation : « 3.1 », « IV. », « Étape 2. », « A) » ---------- */
  const NUMS = [
    /^(?:annexe|[ée]tape|point|partie|section|chapitre|volet|titre|tableau)\s+(?:[ivxlc]+|\d+)\s*[.:)\-–—]*\s*/i,
    /^(?:[IVXLC]+|\d{1,2}|[A-H])(?:[.\-]\d{1,2})*\s*[.)\-–—:]+\s*/,
    /^\d{1,2}(?:\.\d{1,2})+\s+/,
    /^(?:[IVX]{1,5}|\d{1,2})\s+(?=[A-ZÀ-Ý])/
  ];
  function stripNum(raw) {
    let t = clean(raw).replace(/^[•▪◦●■➢➤*\-–—\uf0b7\uf0a7\uf0d8]+\s*/, "");
    for (let n = 0; n < 3; n++) { const b = t; for (const r of NUMS) { const x = t.replace(r, ""); if (x.length > 2) t = x } if (t === b) break }
    return t;
  }
  function depth(raw) {
    const t = clean(raw); let m;
    if (/^(?:[ée]tape|partie|chapitre|volet)\s/i.test(t) || /^[IVXLC]+\s*[.)\-–—:]\s/.test(t)) return 1;
    if ((m = t.match(/^(?:[IVXLC]+|\d{1,2}|[A-H])((?:[.\-]\d{1,2})*)\s*[.)\-–—:]*\s/)) && /\d/.test(t.slice(0, 5))) return 1 + (m[1].match(/\d+/g) || []).length;
    return 0;
  }

  /* ---------- Montants ---------- */
  function money(t) {
    let s = clean(t).replace(/(\d)[ '’](?=\d{3}(?!\d))/g, "$1");
    const m = s.match(/-?\d+(?:[.,]\d+)*/); if (!m) return 0;
    let v = m[0]; const after = norm(s.slice(m.index + v.length));
    if (/^-?\d{1,3}(\.\d{3})+$/.test(v) || /^-?\d{1,3}(,\d{3})+$/.test(v)) v = v.replace(/[.,]/g, "");
    v = parseFloat(v.replace(",", ".")); if (!isFinite(v)) return 0;
    if (/^(milliards?|mds?)\b/.test(after)) v *= 1e9; else if (/^(millions?|m)\b/.test(after)) v *= 1e6; else if (/^(mille|milliers|k)\b/.test(after)) v *= 1e3;
    return Math.round(v * 100) / 100;
  }
  const isMoney = t => /^\W*\d[\d\s.,'’]*(\s*(f|fcfa|cfa|xof|francs?|millions?|milliards?|m|e|ht|ttc|estime|par an|par mois|an|mois)\W*)*$/i.test(clean(t).normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
  const fr = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

  /* ---------- Intitulés -> rubriques ----------
     L'ordre compte : la première règle vérifiée l'emporte. « # » : partie sans texte propre. */
  const HEADS = [
    [/^(sommaire|table des matieres)/, "#toc"],
    [/^(annexes?|pieces (a joindre|jointes)|documents joints)$/, "#annexe"],
    [/avant de commencer|est ce le bon modele/, "#aide"],
    [/potentiel (en termes? )?de taille/, "hypVentes"],
    [/resume executif|executive summary|^resume|^synthese( du projet| generale)?$|fiche de synthese|^conclusion/, "resume"],
    [/besoins? financiers?$|votre demande|(montant|objet) (demande|de la demande)|demande (de financement|de subvention|de credit)|^demande$|financement (demande|sollicite)/, "demande"],
    [/besoins? en fonds de roulement|plan de financement|schema de financement|cout et financement|^financements?$|(plan|volet|partie|etude|analyse|previsions?|projections?|dossier|donnees|tableaux?) financi|compte de resultat|compte d exploitation|tresorerie|^bilan|rentabilite|seuil|amortissement|^(le )?budget|resultat annuel|montant total des charges|^credits?$|indicateurs financiers|plan d affaires sur|soldes et capacite|tableaux calcules|cout (total )?du projet/, "#fin"],
    [/investissements? existants|inventaire/, "existants"],
    [/calendrier|chronogramme|planning/, "calendrier"],
    [/investissement/, "#inv"],
    [/(depenses|charges|frais) (de fonctionnement|d exploitation|annuel|fixes|previsionnel|generaux)|^(les )?(depenses|charges)$/, "#exp"],
    [/chiffre d affaires|(hypotheses|previsions?|volumes?|objectifs) de ventes?|ventes previ|ventes prevues/, "hypVentes"],
    [/swot|ffom|forces.*faiblesses/, "#swot"],
    [/opportunites et (les )?menaces/, "#swot"],
    [/^(les |mes |nos )?(forces|points forts|atouts)( |$)(?!de vente)/, "forces"],
    [/^(les |mes |nos )?(faiblesses|points faibles)/, "faiblesses"],
    [/^(les |mes |nos )?opportunites/, "opportunites"],
    [/^(les |mes |nos )?menaces/, "menaces"],
    [/(impacts?|risques?|effets?|gestion) .*environnementa(l|ux)|environnement(al)? et social|protection de l environnement/, "impactEnv", /economique/],
    [/impact|effets? sur l economie|retombees|indicateurs economiques/, "impactSocEco"],
    [/risque/, "risques"],
    [/pourquoi les clients/, "concurrence"],
    [/bons et (les )?mauvais mois|saisonnalite/, "prix"],
    [/avantages? (concurrentiel|competitif)|(notre|votre|ma) difference|proposition de valeur|rend votre produit different|valeur ajoutee du projet|differenciation/, "valeur"],
    [/concurren|caracteristiques de l offre/, "concurrence"],
    [/marketing mix.*(nom|logo|slogan)|identite visuelle|^(logo|slogan)|pourquoi ces choix/, "identite"],
    [/marketing mix|mix marketing/, "mix"],
    [/segment/, "segments"],
    [/moyens et partenaires (pour|des) /, "moyensMkt"],
    [/service apres vente|fidelisation/, "fidelisation"],
    [/force de vente|equipe commerciale|organisation de la vente/, "force"],
    [/plan marketing|actions? commercial|strategie (marketing|commercial)|politique commercial|plan commercial|^(le )?marketing$/, "planMkt"],
    [/distribution|comment .*(vendre|vendons)|canaux|circuits?|points? de vente|commercialisation/, "canaux"],
    [/politique de prix|prix de vente|^(les |nos )?(prix|tarifs?|tarification)|a quel prix|fixation (du|des) prix/, "prix"],
    [/communication|publicite|promotion/, "communication"],
    [/evolution de la demande|caracteristiques de la demande|^(l analyse de |analyse de )?(la )?demande$/, "demandeCar"],
    [/marche ou (de )?la demande/, "cible"],
    [/\bclient|marche (vise|cible)|public cible/, "cible"],
    [/part de marche/, "partMarche"],
    [/approche generale du marche/, "approche"],
    [/hypotheses et methodes?/, "methode"],
    [/validation|enquetes?|etude de terrain/, "validation"],
    [/caracteristiques de l environnement|environnement des affaires|cadre reglementaire|reglementation|pestel/, "environnement"],
    [/secteur|(etude|analyse|taille|tendances?|presentation) (de |du )(marche|la filiere)|^(le )?marche$|^(la )?filiere$/, "secteur"],
    [/\bmissions?\b|\bvision\b/, "mission"],
    [/objectifs?/, "objectifsSP"],
    [/resultats attendus/, "resultats"],
    [/histori|genese|origine|motivation|naissance du projet/, "origine"],
    [/contexte|justification|problematique/, "contexte"],
    [/a quel besoin|(le|les) besoins? (auquel|identifie|des clients|du marche)|^(le |les )?(probleme|besoin)s?( a resoudre| identifies?)?$|constat/, "probleme"],
    [/pertinence/, "pertinence"],
    [/^solutions?$|(notre|votre|la) solution/, "produits"],
    [/de quoi .*besoin/, "#inv"],
    [/^previsions$|^nos chiffres$|^chiffres cles$/, "#fin"],
    [/perspectives|^et apres$|evolution prevue|developpement futur/, "objectifsSP"],
    [/mecanismes? de suivi|suivi (et )?evaluation/, "suiviEval"],
    [/cadre de suivi|cadre logique|suivi des resultats/, "cadreSuivi"],
    [/mise en oeuvre/, "mecanisme"],
    [/durabilite|viabilite|perennite/, "durabilite"],
    [/capacites? (operationnelle|de gestion)/, "capacite"],
    [/femmes|genre et inclusion|inclusion|personnes vulnerables/, "genreInclusion"],
    [/creation d emplois?|^emplois/, "emplois"],
    [/innova/, "innovation"],
    [/moyens de production (nouveaux|futurs|a acquerir)|nouveaux moyens/, "moyensNouveaux"],
    [/moyens de production/, "moyensActuels"],
    [/produits? (fabrique|transforme)/, "produitsTransf"],
    [/propriete intellectuelle|marque deposee|brevet/, "marque"],
    [/fiscal/, "fiscal"],
    [/obligations? sociales?|protection sociale|social et salarial/, "social"],
    [/formalites|immatriculation/, "formalites"],
    [/(cadre|volet|aspects?|etude|forme|statut) juridique|statut et capital|^statuts?$/, "statut"],
    [/documents administratifs/, "docsAdmin"],
    [/qualite|\bnormes\b|autorisations?|certification|hygiene/, "qualite"],
    [/recrutement|embauche/, "recrutement"],
    [/horaires/, "equipeCle"],
    [/encadrement|accompagnement|appui|conseillers/, "appui"],
    [/moyens humains|ressources humaines|\bequipes?\b|personnel|organisation|organigramme|gouvernance/, "equipeCle"],
    [/dirigeant|gerant|promoteur|promotrice|porteur|porteuse|entrepreneur|fondat/, "dirigeant"],
    [/matieres? premieres?|approvisionnement|intrants|\bstocks\b/, "appro"],
    [/fournisseur|sous traitant/, "fournisseurs"],
    [/partenair|partenariat/, "partenaires"],
    [/loca(l|ux)( |$)|terrain|batiment|implantation|infrastructure|emplacement/, "local"],
    [/equipement|materiel|machines|outillage|\boutils/, "equipements"],
    [/etude technique|volet technique|partie technique|plan operationnel|processus|procede|(etapes|cycle|systeme|capacite|technique) de production|^(la )?production$|mode operatoire/, "process"],
    [/^activites( prevues)?$|description du sous projet/, "activitesSP"],
    [/produit|service|^(l |notre )?offre/, "produits"],
    [/(presentation|description|identification) (de |du |d |des )|activite|^(le |notre )?projet$|^presentation$|qui sommes nous|^a propos/, "activite"],
    [/remarque|je veux ajouter|questions difficultes/, "remarques"]
  ];
  let LABELS = {};
  function classify(raw) {
    const n = norm(stripNum(raw)); if (!n) return null; if (LABELS[n]) return LABELS[n];
    for (const [re, k, not] of HEADS) if (re.test(n) && !(not && not.test(n))) return k;
    return null;
  }
  /* Titres sûrs même sans mise en forme (ligne courte, seule) */
  const PLAIN = /^(resume( executif| du projet)?|contexte( et justification)?|justification|pertinence|objectifs?( du projet| global et specifiques)?|resultats attendus|activites prevues|innovation|forces|faiblesses|opportunites|menaces|concurrence|les concurrents|produits( et services)?|marche cible|clients cibles|secteur d activite|risques|partenaires|partenariats|communication|distribution|canaux de distribution|locaux|equipements|approvisionnement|mission( et vision)?|durabilite|suivi evaluation|capacite operationnelle|impact environnemental|etude de marche|etude technique|plan marketing|marketing mix|plan de financement|processus de production|moyens humains|ressources humaines|remarques( particulieres)?)$/;

  /* ---------- Fiche d'identité : intitulé d'une case ou « Intitulé : valeur » ---------- */
  const IDS = [
    [/^nom de l entreprise et date de creation/, "nom+dateCreation"],
    [/^region et departement/, "region+departement"],
    [/^commune et village/, "commune+village"],
    [/^(raison sociale|nom (de l |de la |du |de votre )?(entreprise|projet|structure|societe|cooperative|gie)|denomination|entreprise|societe|structure)( du promoteur| sociale| commerciale)?$/, "nom"],
    [/^(titre|intitule) (du|de votre) (sous )?projet/, "titreSP"],
    [/^(chaines? de valeurs?|filieres?)/, "chaine"],
    [/^nom et prenoms? du representant|^representant legal/, "representant"],
    [/^fonction du representant/, "representant,"],
    [/^responsable du (sous )?projet|^nom et prenoms? du responsable/, "responsable"],
    [/^fonction du responsable/, "responsable,"],
    [/^(nom et prenoms? du )?(promoteur|promotrice|porteur|porteuse|gerant|gerante|dirigeant|fondateur|fondatrice)s?( du projet| de projet| du sous projet)?$|^presente? par|^nom et prenoms?$|^prenoms? et nom$/, "promoteur"],
    [/^(telephones?|tel|mobile|contacts?|e ?mail|courriel|adresse (e ?)?mail|whatsapp)( |$)/, "contact"],
    [/^(localisation|lieu|siege( social)?|ville)( |$)(?!d implantation)/, "lieu"],
    [/^regions?$/, "region"], [/^departements?$/, "departement"], [/^communes?$/, "commune"], [/^villages?$/, "village"],
    [/^(coordonnees geographiques|position gps|gps)/, "gps"],
    [/^categorie de promoteur/, "categorie"], [/^genre/, "genre"], [/^age/, "age"], [/^profil( |$)/, "profil"],
    [/^(forme|statut) juridique/, "forme"], [/^date de creation/, "dateCreation"],
    [/^(registre de commerce|rccm|ninea)/, "docsAdmin:"],
    [/^experience/, "experience"], [/^documents administratifs/, "docsAdmin"],
    [/^fiche (de )?progres agroecologique/, "agroeco"], [/^attestation (de )?detention fonci/, "foncier"],
    [/^adresse$/, "adresse"], [/^activites? principales?/, "activite:"], [/^zone de production/, "zoneProd"],
    [/^formation et encadrement/, "formationEnv"],
    [/^date de (demarrage|debut)/, "dateDemarrage"], [/^(date de )?fin( prevue)?( du projet)?$/, "dateFin"],
    [/^stade/, "stade"]
  ];
  const idOf = l => { const n = norm(l); for (const [re, k] of IDS) if (re.test(n)) return k; return null };

  /* Cases des formulaires FSRP-SN de Cogesto dont l'intitulé est une question */
  const ASKS = [
    [/^quel produit ou service/, "produits"], [/^presentation de l entreprise/, "activite"], [/^presentation du porteur/, "dirigeant"],
    [/^(resume du sous projet)/, "resume"], [/^aspects innovants/, "innovation"], [/^quels sont les plus gros risques/, "risques"],
    [/^moyens et partenaires/, "moyensMkt"], [/^questions difficultes/, "remarques"], [/^indicateurs economiques/, "impactSocEco"], [/^activites/, "activitesSP"], [/^besoin financier/, "demande"],
    [/^partenariats/, "partenaires"], [/^mecanismes? de suivi/, "suiviEval"], [/^suivi et durabilite/, "durabilite"]
  ];
  const askOf = l => { const n = norm(stripNum(l)); for (const [re, k] of ASKS) if (re.test(n)) return k; return classify(l) };

  const FIN = [
    [/^(apports?|contributions?|fonds propres|autofinancement du promoteur|capital apporte)( |$)/, "apport"],
    [/^(?!.*repris).*(subvention|montant sollicite)/, "subv"],
    [/^(credits?|prets?|emprunts?|financement bancaire|dette bancaire)( |$)|fonds recherches credit/, "emp"],
    [/^taux( d interet)?( annuel| du (credit|pret))?$/, "taux"], [/^duree (du (credit|pret|remboursement)|de (remboursement|l emprunt))/, "duree"],
    [/^(cout|montant|budget|financement) (total|global)( |$)|^cout du (sous )?projet/, "cout"],
    [/^chiffre d affaires?( |$)(?!.*(l annee derniere|passe|actuel|par (jour|mois)))|^par an$/, "ca1"]
  ];
  const finOf = l => { const n = norm(stripNum(l)); for (const [re, k] of FIN) if (re.test(n)) return k; return null };

  /* Lignes d'aide imprimées dans les formulaires Cogesto : ce ne sont pas des réponses */
  const AIDE = ["business plan a remplir", "sous projet de petite taille guichet", "sous projet de moyenne et grande taille", "ce document vous aide a presenter", "ecrivez dans les cases jaunes", "ne remplissez pas les cases grises", "les textes en italique sont", "si un chiffre n est pas sur", "donnez les montants en fcfa", "vous pouvez compter en sacs", "ce modele est pour vous si", "le cout total doit etre egal", "reprenez ici tous les achats", "comptez vous aussi si vous vous payez", "laissez vides les lignes qui", "remplissez seulement ce qui concerne", "ce que vous pensez vendre la premiere", "indiquez vos previsions pour chaque", "je declare que les informations", "remplissez cette partie en dernier", "le montant total doit etre egal", "remplissez le calendrier detaille", "pour les travaux et le materiel remplissez", "remplissez le cadre de suivi", "vos ventes prevues la premiere annee par", "mettez une croix dans les", "listez chaque article separement", "baseline la situation aujourd hui", "remplissez seulement les cases jaunes", "vos depenses de la premiere annee elles", "l annee 1 reprend le tableau", "ne remplissez rien ici", "indiquez l argent qui entre", "rempli par l equipe d experts", "reserve au comite", "l equipe d experts verifie"];
  const isAide = t => { const n = norm(t); return AIDE.some(a => n.startsWith(a)) };
  const VIDE = /^(a completer|a preciser|a saisir|neant|n a|rempli par l equipe d experts|reserve au comite.*|je ne sais pas)?$/;

  /* ---------- Cases à cocher ---------- */
  function ticks(t) {
    if (!BOX.test(t)) return null;
    return clean(t).split(/(?=[☐☑☒✓✔✗✘\uf0a8\uf0fe\uf0fd])/).map(clean).filter(x => ON.test(x[0] || "") || /\s[xX]$/.test(x)).map(x => clean(x.replace(BOX, "").replace(/\s[xX]$/, ""))).filter(Boolean);
  }

  /* Colonnes attendues par le document final pour les rubriques en tableau */
  const SEMI = {existants: 1, calendrier: 1, cadreSuivi: 1, mix: 1, planMkt: 1};
  /* Format standard : rubrique où ranger ce que seul le canevas FSRP demande. Absent : à placer par le client. */
  const STD = {contexte: "origine", pertinence: "origine", objectifsSP: "objectifs", resultats: "objectifs", activitesSP: "activite", mecanisme: "process", moyensActuels: "process", moyensNouveaux: "equipements", existants: "equipements", produitsTransf: "produits", innovation: "valeur", experience: "dirigeant", formationEnv: "appui", docsAdmin: "formalites", adresse: "lieu", region: "lieu", departement: "lieu", commune: "lieu", village: "lieu", representant: "promoteur", dateCreation: "statut", methode: "validation", approche: "secteur", demandeCar: "secteur", environnement: "secteur", emplois: "recrutement", partMarche: "hypVentes", segments: "cible", identite: "communication", mix: "canaux", planMkt: "force", moyensMkt: "force", fournisseurs: "appro", r_env: "risques", r_mar: "risques", r_out: "risques", r_pers: "risques", r_tiers: "risques", r_autre: "risques", age: "dirigeant", remarques: ""};
  const UNE = {nom: 1, promoteur: 1, lieu: 1, forme: 1, stade: 1, format: 1, titreSP: 1, chaine: 1, zoneProd: 1, region: 1, departement: 1, commune: 1, village: 1, gps: 1, categorie: 1, profil: 1, genre: 1, age: 1, dateCreation: 1, representant: 1, responsable: 1, adresse: 1, dateDemarrage: 1, dateFin: 1, zone: 1, agroeco: 1, foncier: 1};

  /* ================= Rangement des blocs =================
     opts.fit(k, valeur) : valeur admise par une liste déroulante, ou null
     opts.fsrp : le business plan qui reçoit l'import est déjà au format FSRP */
  const lire = money;
  function ranger(blocks, opts) {
    /* Tableaux « en milliers » ou « en millions » de FCFA : tout montant lu dans le tableau est remis à l'échelle */
    let ech = 1; const nombre = lire, money = t => { const v = lire(t); return /milli|mille|\bm\b/.test(norm(t)) ? v : v * ech };
    const echelle = t => { const z = norm(t); return /en millions|millions de f/.test(z) ? 1e6 : /en milliers|milliers de f|\bkfcfa\b|\bk ?f ?cfa\b/.test(z) ? 1e3 : 1 };
    const all = blocks.map(b => b.t === "tbl" ? b.rows.map(r => r.join(" ")).join(" ") : b.text).join("\n"), an = " " + norm(all) + " ";
    const form = /business plan a remplir modele (tpe|pme)/.exec(an);
    const fsrp = !!form || !!opts.fsrp || (an.match(/ (fsrp|sous projet) /g) || []).length >= 3;
    let petite = form ? form[1] === "tpe" : / (sous projet de petite taille|guichet 1) /.test(an);
    LABELS = {}; Object.entries(opts.labels || {}).forEach(([l, k]) => { LABELS[norm(l)] = k });
    const s = {}, reste = [], notes = [], F = {inv: [], ext: [], pers: []}, src = {};
    let matieres = 0, cout = 0, calc = false, yearExt = [], annees = null, n = 0, durees = false;

    const push = (k, v) => { if (s[k] && !SEMI[k] && v.length > 12) { const vu = new Set(s[k].split("\n").map(norm)); if (v.split("\n").every(l => vu.has(norm(l)))) return } s[k] = s[k] ? s[k] + "\n" + v : v; n++ };
    const place = (k, v, titre) => {
      if (!fsrp && k in STD) { const d = STD[k]; if (!d) return laisser(titre, v); if (UNE[d]) { if (!s[d]) push(d, v); else if (!norm(s[d]).includes(norm(v))) s[d] += ", " + v; return } if (UNE[k]) v = clean(titre).replace(/\s*:$/, "") + " : " + v; k = d }
      if (UNE[k]) { if (!s[k]) push(k, v); return }
      push(k, v);
    };
    const seuls = {impactEnv: 1, impactSocEco: 1, genreInclusion: 1, durabilite: 1, suiviEval: 1, calendrier: 1, cadreSuivi: 1, capacite: 1, titreSP: 1, zoneProd: 1, gps: 1, chaine: 1, categorie: 1, genre: 1, profil: 1, responsable: 1, dateDemarrage: 1, dateFin: 1, agroeco: 1, foncier: 1};
    function laisser(titre, v) { titre = clean(stripNum(titre || "")).replace(/\s*:$/, "") || "Sans titre"; const l = reste[reste.length - 1]; if (l && l.titre === titre) l.texte += "\n" + v; else reste.push({titre, texte: v}) }
    function mettre(k, v, titre) {
      v = clean(v); if (!v || VIDE.test(norm(v)) && !/\d/.test(v)) return;
      if (!k || k[0] === "#") return laisser(titre, v);
      if (!fsrp && seuls[k]) return k === "titreSP" ? place("nom", v) : laisser(titre, v);
      place(k, v, titre);
    }
    const choix = (k, v) => { const x = opts.fit(k, v); return x };

    function identite(k, label, val) {
      const t = ticks(val); let v = clean(val);
      if (v.includes(" · ")) { const P = v.split(" · "), vu = P.map((x, i) => { const m = x.match(/^([^:]{2,60}?)\s*:\s*(.+)$/), j = m && idOf(m[1]); if (!j) return i ? x : (k === "lieu" && m ? "" : x); identite(j, m[1], m[2]); return "" }).filter(Boolean); if (vu.length < P.length) { v = vu.join(" · "); if (!v) return true } }
      if (t) { if (!t.length) return true; v = t.join(", ") }
      if (!v || VIDE.test(norm(v))) return true;
      if (k.includes("+")) {
        const [a, b] = k.split("+");
        if (b === "dateCreation") { const m = v.match(/[,;(–-]?\s*((?:cr[ée]+e?\s+)?(?:le\s+|en\s+)?(?:\d{1,2}(?:er)?[\s/.-](?:[a-zéûô]+|\d{1,2})[\s/.-]\d{4}|(?:19|20)\d\d))\)?\s*$/i); if (m) { mettre(b, m[1].replace(/^(cr[ée]+e?\s+)?(le|en)\s+/i, ""), "Date de création"); v = v.slice(0, m.index) } return mettre(a, v, label), true }
        const p = v.split(/\s*[,;/\n]\s*|\s+[–-]\s+/).filter(Boolean); mettre(a, p[0], a); if (p[1]) mettre(b, p.slice(1).join(", ").replace(/^village( de| d')?\s*/i, ""), b); return true;
      }
      if (k.endsWith(",")) { k = k.slice(0, -1); if (s[k]) s[k] += ", " + v.charAt(0).toLowerCase() + v.slice(1); return true }
      if (k.endsWith(":")) { k = k.slice(0, -1); return mettre(k, clean(label).replace(/\s*:$/, "") + " : " + v, label), true }
      if (k === "contact") { if (!s.contact) mettre(k, v, label); else if (!s.contact.includes(v) && s.contact.length < 120) s.contact += " · " + v; return true }
      const c = choix(k, t && t.length > 1 ? t : v);
      if (c === null) { laisser(label, v); return true }
      mettre(k, c, label); return true;
    }
    function finance(k, val) {
      if (k === "taux" || k === "duree") { const v = nombre(val); if (v > 0 && v < 40 && !F[k]) { F[k] = v; n++ } return true }
      if (!/\d/.test(val)) return false; const v = money(val); if (!v && k !== "emp") return true;
      if (k === "cout") cout = cout || v; else if (!F[k]) F[k] = v; n++; return true;
    }

    /* ----- Tableaux ----- */
    const T1 = c => clean(String(c || "").split("\n")[0]).replace(/\s*:$/, "");
    const vide = c => { const t = ticks(c); return t ? !t.length : !clean(c) };
    const total = c => /^(sous )?(total|totaux|ensemble)( |$)/.test(norm(c));
    const autre = c => { const m = clean(c).match(/^autres?(?: \w+)?(?: \d)? ?:\s*(.*)$/i); return m ? m[1] || "Autre" : clean(c) };
    const valeur = c => { const t = ticks(c); return t ? t.join(", ") : clean(c).replace(/\n+/g, ", ") };
    function lignes(rows, head) {
      return rows.filter(r => !total(r[0]) && (r.length < 2 || r.slice(1).some(c => !vide(c)) || !form && r[0].length > 40) && r.some(c => !vide(c))).map(r => {
        const first = autre(T1(r[0])), rest = r.slice(1).map((c, i) => vide(c) ? "" : (head && head[i + 1] ? T1(head[i + 1]).replace(/\s*\(.*\)$/, "") + " : " : "") + valeur(c)).filter(Boolean);
        if (r.length === 2) return first && first !== "Autre" ? first + (/[?]$/.test(first) ? " " : " : ") + valeur(r[1]) : valeur(r[1]);
        return (first ? first + (rest.length ? ". " : "") : "") + rest.join(" ; ");
      });
    }
    const rangee = r => r.map(valeur).join(" ; ").replace(/(\s;\s*)+$/, "");
    function ajoutInv(L) {
      if (!L.length) return; const sum = a => a.reduce((x, r) => x + r.m, 0), k = r => Math.round(r.m);
      const doublon = F.inv.length && (Math.abs(sum(F.inv) - sum(L)) < 1 || L.some(r => F.inv.some(x => k(x) === k(r) && norm(x.l).split(" ")[0] === norm(r.l).split(" ")[0])));
      if (doublon) { if (L.length >= F.inv.length || L.some(r => r.d)) F.inv = L } else F.inv = F.inv.concat(L);
      n++;
    }
    function tableau(rows, cur) {
      rows = rows.map(r => r.map(clean)).filter(r => r.some(c => c));
      if (form) rows = rows.filter(r => !/^exemple\s*:/i.test(r[0]) && !(/^moins de pertes$/i.test(r[0]) && norm(r[1]) === "pertes de recolte" && r[3] === "10" && r[4] === "6"));
      if (!rows.length) return;
      let w = Math.max(...rows.map(r => r.length)); rows.forEach(r => { while (r.length < w) r.push("") });
      /* Colonnes vides, repères et numéros de compte */
      const garde = [...Array(w).keys()].filter(i => rows.some(r => r[i]) && !(w > 2 && /^(ref|n|no|num|numero|code|comptes?|notes?)$/.test(norm(rows[0][i]).replace(/ /g, "")) && rows.length > 1)); if (garde.length && garde.length < w && (!form || w > 2 && !rows[0][0])) { rows = rows.map(r => garde.map(i => r[i])); w = garde.length }
      const key = cur.key, titre = cur.titre; ech = echelle(rows[0].join(" ")); if (ech === 1) ech = echelle(titre); if (ech === 1) ech = echelle(avant);

      /* Déclaration et signature : à refaire par le client lui-même */
      if (form && rows.some(r => /^(signature|date et lieu)/.test(norm(r[0])))) return;
      /* Une seule colonne : un intitulé puis la réponse, ou un simple encadré */
      if (w === 1) {
        const L = rows[0][0].split("\n"); if (/^(a renvoyer a|avant le)/.test(norm(L[0]))) return;
        if (rows.length > 1) { const k = askOf(L[0]); const v = rows.slice(1).map(r => r[0]).join("\n"); if (k && k[0] !== "#") return mettre(k, v, L[0]); return mettre(form ? null : key, v, L[0]) }
        if (form && askOf(L[0])) return;
        return rows[0][0].split("\n").forEach(l => texte({t: "p", text: l}));
      }
      const H = rows[0].map(norm), body = rows.slice(1), has = re => H.findIndex(h => re.test(h));
      if (form && w === 2 && rows.length === 1 && /comite|indicateurs/.test(H[0])) return;
      if (/^a renvoyer a/.test(H[0])) return;

      /* Forces, faiblesses, opportunités, menaces */
      const SW = [[/^(forces|points forts|atouts)( |$)/, "forces"], [/^(faiblesses|points faibles)( |$)/, "faiblesses"], [/^opportunites( |$)/, "opportunites"], [/^menaces( |$)/, "menaces"]];
      const sw = c => { const x = SW.find(z => z[0].test(norm(T1(c)))); return x && x[1] };
      const quoi = new Set(); rows.forEach(r => r.forEach(c => { const k = c.length < 200 || c.includes("\n") ? sw(c) : null; if (k) quoi.add(k) }));
      const nomme = has(/^(nom|concurrent|entreprise)/) >= 0;
      if (quoi.size >= 2 && !nomme) {
        rows.forEach((r, i) => r.forEach((c, j) => {
          const k = sw(c); if (!k) return; const rest = c.split("\n").slice(1).join("\n");
          if (r.filter(x => x).every(x => sw(x)) && r.filter(x => x).length > 1) { if (clean(rest)) return mettre(k, rest); const b = rows[i + 1] && rows[i + 1][j]; if (b && !sw(b)) mettre(k, b) }
          else { const v = r.slice(j + 1).find(x => x && !sw(x)); if (v) mettre(k, v); else if (clean(rest)) mettre(k, rest) }
        })); return;
      }

      /* Pièces jointes : seulement celles que le client a cochées */
      if (/^document$/.test(H[0]) && has(/joins/) > 0) { const L = body.filter(r => ON.test(r[has(/joins/)]) || /^(x|oui)$/i.test(r[has(/joins/)])).map(r => r[0]); if (L.length) mettre("docsAdmin", "Pièces jointes : " + L.join(", ") + ".", "Pièces à joindre"); return }

      /* Tableaux sur plusieurs années */
      const Y = H.map((h, i) => /^(annee|an|exercice) ?(n ?)?\d?$|^20\d\d$|^n( \d)?$/.test(h) ? i : -1).filter(i => i > 0);
      const mois = H.filter(h => /^mois \d+$/.test(h)).length >= 6;
      if (mois) { if (body.some(r => r.slice(1).some(c => /\d/.test(c)))) calc = true; return }
      if (Y.length >= 2 && !/^activite$/.test(H[0])) {
        const ca = {}, deja = yearExt.map(x => norm(x.l).replace(/s\b/g, "") + x.m); let vu = false;
        body.forEach(r => {
          const l = norm(stripNum(r[0])), v = Y.map(i => money(r[i])), f = finOf(r[0]); if (!v.some(Boolean) && !Y.some(i => clean(r[i]))) return;
          if (/^part de marche/.test(l)) return mettre("partMarche", Y.map((i, q) => clean(r[i]) ? "Année " + (q + 1) + " : " + clean(r[i]) : "").filter(Boolean).join(" ; "), "Part de marché");
          vu = true; if (/^(apport|subv|emp)$/.test(f || "") && v[0] > 0) { if (!F[f]) { F[f] = v[0]; n++ } return }
          if (/resultat|total|marge|valeur ajoutee|excedent/.test(l)) return; if (v[0] < 0 && !/^achats|variation/.test(l)) v[0] = -v[0];
          if (/^(chiffre d affaires?|total (des )?(ventes|produits)|ca|ventes totales|montant fcfa)( ca| ht| total)?$/.test(l)) ca.t = v;
          else if (/^(ventes?|chiffre d affaires ht|prestations)/.test(l)) ca.p = (ca.p || []).concat([v]);
          else if (/^(achats? (consommes?|de marchandises|de matieres.*)|achats?|matieres premieres)$/.test(l)) ca.a = (ca.a || 0) + Math.abs(v[0]);
          else if (/^(charges de personnel|salaires?( et charges)?( employes)?|masse salariale|remuneration du personnel)$/.test(l)) ca.m = v[0];
          else if (/^impots et taxes$/.test(l)) ca.x = v[0];
          else if (/assurance|telephone|internet|carburant|transport|deplacement|electricite|^eau|loyer|location|entretien|publicite|communication|comptable|avocat|fournitures|nettoyage|abonnement|frais bancaires|veterinaire|^autre charge/.test(l) && !/charges? financi|interet/.test(l) && v[0] && !deja.includes(l.replace(/s\b/g, "") + v[0])) yearExt.push({l: autre(r[0]), m: v[0]});
        });
        const t = ca.t && ca.t[0] ? ca.t : ca.p && ca.p[0].map((_, q) => ca.p.reduce((a, x) => a + (x[q] || 0), 0));
        if (t && t[0] && !annees) { annees = t; n++ }
        if (ca.a && !matieres && !yearExt.matieres) yearExt.matieres = ca.a;
        if (ca.x && !F.taxes) F.taxes = ca.x; if (ca.m) yearExt.masse = ca.m;
        if (vu) calc = true; return;
      }

      /* Coût et plan de financement en colonnes */
      const cA = has(/apport/), cP = has(/pret|credit|emprunt/), cS = has(/subvention/);
      if (cA > 0 && (cP > 0 || cS > 0)) {
        const tot = body.find(r => total(r[0])), sum = c => c < 0 ? 0 : tot && money(tot[c]) || body.filter(r => !total(r[0]) && !/pourcentage/.test(norm(r[0]))).reduce((a, r) => a + money(r[c]), 0);
        [["apport", cA], ["emp", cP], ["subv", cS]].forEach(([k, c]) => { const v = sum(c); if (v) { F[k] = v; n++ } });
        const cM = has(/montant|cout/); if (cM > 0) { cout = cout || tot && money(tot[cM]) || 0; body.forEach(r => { if (/^(frais preliminaires|terrains?)/.test(norm(r[0])) && money(r[cM])) F.inv.push({l: T1(r[0]).replace(/\s*\(.*/, ""), m: money(r[cM])}) }) }
        return;
      }
      /* Crédits : banque, taux, durée */
      if (has(/^taux/) > 0 && has(/^duree/) > 0 && has(/^taux/) < w) {
        const L = body.filter(r => r.slice(1).some(c => c)); const p = L.find(r => /prevu/.test(norm(r[0]))) || (L.length === 1 && !/en cours/.test(norm(L[0][0])) ? L[0] : null);
        if (p) { const t = nombre(p[has(/^taux/)]), d = p[has(/^duree/)]; if (t > 0 && t < 40) F.taux = t; if (/\d/.test(d)) F.duree = Math.max(1, Math.round(nombre(d) / (/mois/i.test(d) ? 12 : 1) * 10) / 10); if (!F.emp && has(/montant/) > 0) F.emp = money(p[has(/montant/)]) }
        return mettre("demande", lignes(L, rows[0]).map(l => "Crédit " + l.charAt(0).toLowerCase() + l.slice(1)).join("\n"), "Crédits");
      }
      const cAm = has(/montant|cout|total|valeur/);
      /* Besoins | Montant | Ressources | Montant */
      if (w === 4 && /besoin|emploi/.test(H[0]) && /ressource|financement/.test(H[2])) { body.forEach(r => [[0, 1], [2, 3]].forEach(([a, b]) => { const k = finOf(r[a]); if (k) finance(k, r[b]); else if (total(r[a])) cout = cout || money(r[b]) })); return }

      /* Source | Montant | % */
      if (w > 2 && cAm > 0 && rows.filter(r => /^(apport|subv|emp)$/.test(finOf(r[0]) || "")).length >= 2) { rows.forEach(r => { const k = finOf(r[0]); if (k) finance(k, r[cAm]); else if (total(r[0])) cout = cout || money(r[cAm]) }); return }

      /* Personnel */
      const cSal = has(/salaire|remuneration/);
      if (cSal > 0) {
        const cM = has(/mois par an|nombre de mois/), cN = H.findIndex((h, i) => i !== cM && /nombre|effectif|^nbre|^nb/.test(h)), an12 = /annuel|par an/.test(H[cSal]);
        const L = body.filter(r => r[0] && !total(r[0]) && r.slice(1).some(c => c));
        L.forEach(r => { let sa = money(r[cSal]); if (!sa) return; if (an12) sa /= 12; const m = cM > 0 ? nombre(r[cM]) : 0; let l = T1(r[0]); if (m > 0 && m < 12) { sa = sa * m / 12; l += " (" + m + " mois par an, salaire ramené sur 12 mois)" } const nb = cN > 0 ? nombre(r[cN]) || 1 : 1; sa = Math.round(sa); if (!F.pers.some(x => norm(x.l) === norm(l) && x.n === nb && x.s === sa)) F.pers.push({l, n: nb, s: sa}); n++ });
        return mettre("equipeCle", lignes(L, rows[0]).join("\n"), titre || "Personnel");
      }
      /* Dépenses de fonctionnement */
      const cTot = has(/total par an|annuel|par an$|^total/), cMo = has(/par mois|mensuel/);
      if (/^autre depense du projet/.test(H[0])) { const L = lignes(body, rows[0]); return L.length ? mettre("demande", "Autres dépenses du projet :\n" + L.join("\n"), "Budget") : null }
      const exp = /^(depenses?|charges?|frais)( |$)|poste de (depense|charge)/.test(H[0]) || key === "#exp" && cAm > 0;
      if (exp && (cAm > 0 || cTot > 0 || cMo > 0)) {
        if (/^charges de la premiere annee/.test(H[0])) { calc = calc || body.some(r => r[1]); return }
        const cNb = has(/nombre de mois/), cMm = H.findIndex(h => /montant par mois|montant mensuel|cout mensuel|par mois/.test(h) && !/quantite/.test(h));
        body.forEach(r => {
          if (total(r[0])) return; let m = cTot > 0 ? money(r[cTot]) : 0;
          if (!m && cMm > 0) m = money(r[cMm]) * (cNb > 0 && nombre(r[cNb]) || 12);
          if (!m && cTot < 0 && cMm < 0) m = money(r[cAm]) * (/mensuel|par mois/.test(norm(titre)) ? 12 : 1);
          if (!m) return; const l = autre(T1(r[0])), z = norm(l); n++;
          if (/matiere|semence|aliment|marchandise|^achats/.test(z)) { matieres += m; const q = r.slice(1, 4).filter(Boolean).length >= 2; if (q || fsrp) mettre("appro", lignes([r], rows[0]).join("\n"), "Matières premières") }
          else if (/^impots? et taxes/.test(z)) F.taxes = m; else if (/salaire|personnel/.test(z)) { if (!F.pers.length) F.pers.push({l, n: 1, s: Math.round(m / 12)}) } else F.ext.push({l, m});
        }); return;
      }
      /* Ventes prévues */
      const cQ = has(/quantite|volume|nombre/), cPu = has(/prix/), fait = c => c > 0;
      const vente = (/^(produits?|services?|articles?)( |$)/.test(H[0]) || key === "hypVentes") && (has(/vendu|vente|chiffre|recette/) > 0 || key === "hypVentes" || key === "#fin") && fait(cPu);
      if (vente && (fait(cQ) || cAm > 0)) {
        const L = body.filter(r => r[0] && !total(r[0]) && r.slice(1).some(c => c)); const cT = H.findIndex((h, i) => i && i !== cPu && /total|montant|chiffre/.test(h)); let ca = 0;
        L.forEach(r => { let v = cT > 0 ? money(r[cT]) : 0; if (!v && cQ > 0) v = nombre(r[cQ]) * money(r[cPu]); if (cT > 0 && /mois|mensuel/.test(H[cT])) v *= 12; ca += v });
        if (ca) F.caV = (F.caV || 0) + ca; return mettre("hypVentes", lignes(L, rows[0]).join("\n"), titre || "Ventes prévues");
      }
      /* Biens déjà possédés */
      if (/possede deja/.test(norm(rows[0][0])) || key === "existants") { const L = body.filter(r => !total(r[0]) && r.slice(1).some(c => c)); return L.length ? mettre("existants", L.map(rangee).join("\n"), titre) : null }
      if (key === "moyensActuels" || /^batiment materiel/.test(H[0])) return mettre("moyensActuels", lignes(body, rows[0]).join("\n"), titre);
      /* Investissements */
      const dit = /investissement|equipement|materiel|article|designation|description|travaux|immobilisation|nature|libelle|besoins?$|element/.test(H[0]);
      if (dit && cAm > 0 && (key === "#inv" || key === "equipements" || key === "local" || key === "moyensNouveaux" || key === "#fin" || key === "demande" || /investissement|equipement|materiel|travaux/.test(H[0] + " " + norm(titre)))) {
        const cT = H.findIndex((h, i) => i && /montant|total/.test(h)), c = cT > 0 ? cT : cAm, cD = has(/duree/);
        const L = body.filter(r => r[0] && !total(r[0]) && !finOf(r[0]) && r.slice(1).some(x => x)), I = [];
        L.forEach(r => { let m = money(r[c]); if (!m && cQ > 0 && cPu > 0) m = nombre(r[cQ]) * money(r[cPu]); if (m && !/fonds de roulement|tresorerie/.test(norm(r[0]))) I.push({l: T1(r[0]), m, d: cD > 0 ? nombre(r[cD]) : 0}) });
        if (I.length) { const avant = F.inv; ajoutInv(I); if (F.inv !== avant || !s.equipements) { const l = lignes(L, rows[0]).join("\n"); if (!(s.equipements || "").includes(l)) { if (cD > 0 && s._eq) s.equipements = clean((s.equipements || "").replace(s._eq, "")); mettre("equipements", l, titre); s._eq = l } } return }
        body.forEach(r => { const k = finOf(r[0]); if (k) finance(k, r[c]) }); if (!L.length) return;
      }

      /* Tableaux propres au canevas FSRP */
      if (/^nature d[eu]s? risques?$/.test(H[0]) && w >= 3) {
        const R = [[/environnement/, "env"], [/marche/, "mar"], [/outil/, "out"], [/personne/, "pers"], [/tiers/, "tiers"], [/autre/, "autre"]];
        body.forEach(r => { const x = R.find(z => z[0].test(norm(r[0]))), q = x && x[1]; if (!r[1] && !r[2]) return; if (q && fsrp) { if (r[1]) mettre("r_" + q, r[1], T1(r[0])); if (r[2]) mettre("s_" + q, r[2], T1(r[0])) } else mettre("risques", T1(r[0]) + " : " + [r[1], r[2]].filter(Boolean).join(". Mesure : "), "Risques") }); return;
      }
      const tri = H.map((h, i) => /^an \d t\d$|^(t|trimestre) ?\d$/.test(h) ? i : -1).filter(i => i > 0);
      if (tri.length >= 3) { const L = body.map(r => { const c = tri.filter(i => clean(r[i]) && !/^☐$/.test(r[i])); const nm = i => clean(rows[0][i]).replace(/T(\d)/, "trimestre $1").replace(/^An (\d)/, "année $1,"); return c.length ? autre(T1(r[0])) + " ; " + nm(c[0]) + " ; " + nm(c[c.length - 1]) + " ; " : "" }).filter(Boolean); return L.length ? mettre("calendrier", L.map(clean).join("\n"), titre || "Calendrier") : null }
      if (H.slice(-12).join("") === "jfmamjjasond") { const M = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"], o = w - 12; const L = body.filter(r => r[0]).map(r => T1(r[0]) + " ; " + M.filter((_, i) => clean(r[o + i])).join(", ") + " ; " + (o > 1 ? r[1] : "")); return L.length ? mettre("planMkt", L.join("\n"), titre) : null }
      if (/^resultats? attendus?$/.test(H[0]) && has(/indicateur/) > 0 && has(/prevu/) > 0) {
        const g = re => has(re), u = g(/^unite/), b = g(/baseline|depart|aujourd/), p = H.map((h, i) => /prevu|cible/.test(h) ? i : -1).filter(i => i > 0), pr = g(/source|preuve/);
        const L = body.filter(r => r[0]).map(r => [r[0], r[g(/indicateur/)] + (u > 0 && r[u] ? " (" + r[u] + ")" : ""), b > 0 ? r[b] : "", p.map(i => r[i]).filter(Boolean).join(" puis "), pr > 0 ? r[pr] : ""].join(" ; ").replace(/(\s;\s*)+$/, "")); return L.length ? mettre("cadreSuivi", L.join("\n"), titre) : null;
      }
      /* Autres tableaux à en-tête reconnu */
      const ENT = [[/^(type de )?clients?( |$)/, "cible"], [/^(nom ou type de )?concurrents?( |$)/, "concurrence"], [/^fournisseurs?( |$)/, "fournisseurs"], [/^(structure ou personne|partenaires?)( |$)/, "partenaires"], [/^segments?( |$)/, "mix"], [/^local ou terrain|^locaux/, "local"], [/^emplois$/, "emplois"], [/^actions?$/, "planMkt"], [/^risques?( |$)/, key === "impactEnv" ? "impactEnv" : "risques"], [/^activites?$/, has(/debut|fin|date|periode/) > 0 ? "calendrier" : key]];
      const e = ENT.find(z => z[0].test(H[0])); const info = /^information$/.test(H[0]) && has(/avec le projet/) > 0;
      if (info || e && w > 1 && body.length) {
        const k = info ? "produitsTransf" : e[1]; if (SEMI[k]) { const L = body.filter(r => r.slice(1).some(c => c)).map(r => rangee([r[0].replace(/^segment \d ?: ?/i, "")].concat(r.slice(1)))); return L.length ? mettre(k, L.join("\n"), titre) : null }
        return mettre(k, lignes(body, w > 2 ? rows[0] : null).join("\n"), titre || rows[0][0]);
      }

      /* Deux colonnes : intitulé | valeur */
      if (w === 2) {
        const sujet = /^(sujet|rubrique)$/.test(H[0]), R = sujet ? body : rows, ident = R.filter(r => idOf(T1(r[0]))).length;
        const montants = /^montant/.test(H[1]) || R.filter(r => finOf(T1(r[0])) && isMoney(r[1])).length > 0;
        const L = [];
        R.forEach(r => {
          const l = T1(r[0]); if (!l) { if (r[1] && !isAide(r[1]) && !/^montant/.test(norm(r[1]))) L.push(r); return } if (vide(r[1]) || isAide(r[1]) || /^montant( fcfa| en fcfa)?$/.test(norm(r[1]))) return;
          const nl = norm(l);
          if (/^mes clients me paient/.test(nl)) { F.dc = nombre(r[1]); n++; return } if (/^je paie mes fournisseurs/.test(nl)) { F.df = nombre(r[1]); n++; return }
          if (/^cout total de mon projet/.test(nl)) { cout = cout || money(r[1]); return mettre("activite", "Coût total du projet : " + r[1] + (/^[\d ]+$/.test(r[1]) ? " FCFA" : ""), l) }
          if (/^chiffre d affaires de mon entreprise/.test(nl)) return mettre("activite", "Ventes de l'année dernière : " + r[1] + (/^[\d ]+$/.test(r[1]) ? " FCFA" : ""), l);
          const id = ident >= 2 || !key || key === "resume" || key === "activite" ? idOf(l) : null; if (id) return identite(id, l, r[1]);
          const f = finOf(l); if (f && isMoney(r[1])) return finance(f, r[1]);
          if (ident >= 2) { const k = classify(l); if (k && k[0] !== "#") return mettre(k, valeur(r[1]), l) }
          if (sujet) { const k = /effets? (positif|negatif)/.test(nl) ? "impactEnv" : /^emplois|revenus/.test(nl) ? "impactSocEco" : classify(l); if (k && k[0] !== "#") return mettre(k, l + " : " + valeur(r[1]), l) }
          if (montants && isMoney(r[1])) { if (key === "#inv" || key === "equipements") { if (!total(l)) ajoutInv([{l, m: money(r[1])}]) } else calc = calc || !/^(total|montant de l investissement|argent necessaire|par )/.test(nl); return }
          L.push(r);
        });
        if (!L.length) return;
        if (key && key[0] !== "#") return mettre(key, lignes(L).join("\n"), titre);
        return L.forEach(r => { const k = classify(T1(r[0])); mettre(k && k[0] !== "#" ? k : null, k && k[0] !== "#" ? valeur(r[1]) : lignes([r])[0], T1(r[0]) || titre) });
      }
      /* États calculés d'une partie financière : la plateforme les refait */
      if (key === "#fin" && body.length && body.filter(r => r.slice(1).some(c => /\d/.test(c))).length >= body.length / 2) { calc = true; return }
      const L = lignes(body.length ? body : rows, body.length ? rows[0] : null).filter(Boolean); if (L.length) mettre(key, SEMI[key] ? body.map(rangee).join("\n") : L.join("\n"), titre || rows[0][0]);
    }

    /* ----- Texte ----- */
    const phrases = [];
    let cur = {key: null, titre: "", niv: 0}, entete = true, finNiv = 9;
    let rang = 0;
    function texte(b) {
      rang++;
      const t = clean(b.text); if (!t || isAide(t) || /^(\S ){6}/.test(t) || /^(page )?\d+( ?(\/|sur) ?\d+)?$/i.test(t)) return;
      const nue = stripNum(t).replace(/\s*:$/, ""), nb = norm(nue), court = t.length <= 110 && nb.split(" ").length <= 14 && !/[;,]$/.test(t) && (!/\.$/.test(t) || !!b.h && nb.split(" ").length <= 4);
      const lettres = t.replace(/[^A-Za-zÀ-ÿ]/g, ""), cap = lettres.length >= 5 && lettres === lettres.toUpperCase() && !/\d{3}/.test(t);
      const p = depth(t); let kv = t.match(/^([^:]{2,90}?)\s*:\s*(\S.*)$/);
      if (kv && b.h && classify(t) && !idOf(kv[1]) && !finOf(kv[1])) kv = null;
      const titreLa = court && !kv && b.t !== "li" && (b.h || b.gras || cap || p > 1 || p === 1 && /^([IVXLC]+\s*[.)–-]|[ée]tape|partie|chapitre|volet)/i.test(t)) || court && !kv && PLAIN.test(nb);
      if (titreLa && nb) {
        const niv = b.h || (p ? p : cap ? 1 : 2), k = classify(t);
        if (k === "#toc") { cur = {key: "#toc", titre: t, niv}; return }
        if (k) { entete = false; if (k === "#fin" && (cur.key !== "#fin" || niv < finNiv)) finNiv = niv; cur = {key: k, titre: nue, niv}; return }
        if (entete && !p && !(b.h && (s._titre || rang > 3))) { if (!s._titre && !/^business plan|^plan d affaires/.test(nb)) s._titre = nue; return }
        if (cur.key && cur.key[0] !== "#" && niv > cur.niv) return mettre(cur.key, /[?!]$/.test(nue) ? nue : nue + " :", cur.titre);
        if (cur.key === "#fin" && niv > finNiv) return;
        cur = {key: null, titre: nue, niv}; entete = false; return;
      }
      if (kv && entete && /^(business plan|plan d affaires?)( de| du)?$/.test(norm(kv[1]))) { if (!s._titre) s._titre = kv[2]; return }
      if (kv) {
        const f = finOf(kv[1]); if (f && (isMoney(kv[2]) || /^(taux|duree)$/.test(f)) && (!cur.key || cur.key[0] === "#" || cur.key === "demande")) { finance(f, kv[2]); return cur.key === "demande" ? mettre("demande", t, cur.titre) : null }
        if (entete || cur.id) { const id = idOf(kv[1]); if (id) return identite(id, kv[1], kv[2].replace(/\s*·.*$/, x => { x.split("·").slice(1).forEach(y => { const q = y.match(/^\s*([^:]+?)\s*:\s*(.+?)\s*$/), i = q && idOf(q[1]); if (i) identite(i, q[1], q[2]) }); return "" })) }
        if (cur.key && !cur.id && /^(nos |les |mes )?(principaux |principales )?(clients|concurrents|fournisseurs|partenaires|forces|faiblesses|opportunites|menaces|objectifs?|mission|vision|distribution|publicite)( principaux)?$/.test(norm(kv[1]))) { const k = classify(kv[1]); if (k && k[0] !== "#" && k !== cur.key) return mettre(k, kv[2], kv[1]) }
        if (/^(#inv|equipements)$/.test(cur.key) && isMoney(kv[2]) && !total(kv[1]) && !/fonds de roulement/.test(norm(kv[1])) && lire(kv[2]) >= 1000) { const m = kv[1].match(/^\d+\s+(.*)$/); ajoutInv([{l: m ? m[1].charAt(0).toUpperCase() + m[1].slice(1) + " (" + kv[1].match(/^\d+/)[0] + ")" : kv[1], m: money(kv[2])}]); return mettre("equipements", t, cur.titre) }
        if (cur.key === "#swot") { const k = classify(kv[1]); if (k && k[0] !== "#") return mettre(k, kv[2]) }
      }
      if (entete && /@\w|^(\+?221[ .-]?)?[37]\d([ .-]?\d{2,3}){3}/.test(t) && t.length < 90) { const c = t.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+|(\+?221[ .-]?)?[37]\d([ .-]?\d{2,3}){3}/g) || [t]; c.forEach(x => identite("contact", "Contact", clean(x))); const q = clean(c.reduce((a, x) => a.replace(x, ""), t).replace(/(\s*[·–|/-]\s*)+$/, "").replace(/^(\s*[·–|/-]\s*)+/, "")); if (q.length < 6) return; return mettre(null, q, "Début du document") }
      if (/^dossier elabore avec la plateforme/.test(nb) || entete && /^(\d{1,2}(er)? )?[a-z]+ (19|20)\d\d$/.test(nb)) return;
      if (entete) { if (/^(business plan|plan d affaires|confidentiel|date\b)/.test(nb)) return; if (!s._titre && court && !kv && b.t === "p" && nb.split(" ").length <= 8) { s._titre = nue; return } }
      if (cur.key === "#toc") return;
      if ((UNE[cur.key] || cur.key === "contact") && b.t === "p" && t.length < 200) return identite(cur.key, cur.titre, t);
      if (/^(#fin|#inv|demande|resume)$/.test(cur.key)) phrases.push(t);
      mettre(cur.key === "#fin" && /subvention|pret |emprunt|credit|demandons|sollicit|apport/.test(nb + " ") && b.t !== "li" ? "demande" : cur.key, (b.t === "li" ? "- " : "") + t, cur.titre || "Début du document");
    }

    /* Sommaire : ses lignes se retrouvent plus loin comme titres */
    const suite = {}; blocks.forEach((b, i) => { if (b.t !== "tbl") { const k = norm(stripNum(clean(b.text).replace(/[\s.…]*\d+$/, ""))); if (k) suite[k] = i } });
    let toc = false, avant = "";
    blocks.forEach((b, i) => {
      if (b.t === "tbl") { toc = false; tableau(b.rows, cur); ech = 1; avant = ""; return }
      avant = b.text;
      const x = clean(b.text); if (/\t\d+$/.test(b.text) || /(\.{4,}|…{2,}|_{4,})\s*\d*$/.test(x)) return;
      if (/^(sommaire|table des mati[èe]res)\s*:?$/i.test(x)) { toc = true; return }
      if (toc) { if (suite[norm(stripNum(x.replace(/[\s.…]*\d+$/, "")))] > i) return; toc = false }
      if (/^identite|^identification|fiche (de presentation|de synthese|signaletique)|presentation de (l |votre )?(entreprise|projet)/.test(norm(stripNum(x))) && x.length < 90) { texte(b); cur.id = true; return }
      texte(b);
    });

    /* ----- Bilan ----- */
    /* Montants donnés dans une phrase, si aucun tableau ni aucune ligne ne les a fournis */
    const SOMME = "(\\d[\\d .,\\u00a0\\u202f]*\\d|\\d)\\s*(millions?|milliards?)?\\s*(?:de )?(?:f\\b|fcfa|cfa|francs?)";
    phrases.forEach(t => t.split(/(?<=[a-zé)])[.;]\s+(?=[A-ZÀ-Ý])/).forEach(p => [["apport", "(?:apport(?:e|ons|er|era|s)?|fonds propres|autofinancement)"], ["subv", "subventions?"], ["emp", "(?:pr[êe]t|cr[ée]dit|emprunt)"]].forEach(([k, mot]) => {
      if (F[k]) return; const m = p.match(new RegExp(mot + "\\b[^\\d.;]{0,40}?" + SOMME, "i")) || k !== "apport" && p.match(new RegExp(SOMME + "[^\\d.;]{0,25}\\b" + mot, "i")) || k === "emp" && /rembours/i.test(p) && p.match(new RegExp("(?:demand|sollicit|emprunt)\\w*[^\\d.;]{0,30}?" + SOMME, "i")); if (!m) return;
      const v = lire(m[1] + " " + (m[2] || "")); if (v >= 10000) { F[k] = v; if (k === "emp" && !F.duree) { const d = p.match(/(?:sur|en)\s+(\d{1,2})\s+ans/i); if (d) F.duree = +d[1] } }
    })));
    delete s._eq; const titreDoc = s._titre; delete s._titre;
    if (fsrp && !s.promoteur && s.representant) s.promoteur = s.representant;
    if (titreDoc && !s.nom && !form) { s.nom = titreDoc.length <= 80 && titreDoc === titreDoc.toUpperCase() ? titreDoc.charAt(0) + titreDoc.slice(1).toLowerCase() : titreDoc.slice(0, 120) }
    const fin = {}; let ca = F.ca1 || F.caV || annees && annees[0] || 0;
    if (F.caV && !F.ca1) ca = F.caV; if (ca) fin.ca1 = Math.round(ca);
    if (annees && annees[0]) { const g = (a, b) => a && b ? Math.round((b / a - 1) * 1000) / 10 : null; if (!ca) fin.ca1 = annees[0]; [["g2", 0, 1], ["g3", 1, 2]].forEach(([k, a, b]) => { const v = g(annees[a], annees[b]); if (v !== null) fin[k] = v }) }
    if (!F.ext.length && yearExt.length) F.ext = yearExt.slice();
    if (!F.pers.length && yearExt.masse) { F.pers.push({l: "Personnel (ensemble des postes)", n: 1, s: Math.round(yearExt.masse / 12 / 1.2)}); notes.push("Le document donne seulement le total des salaires : il est repris sur une ligne, à détailler par poste (charges sociales de 20 % comprises dans ce total).") }
    matieres = matieres || yearExt.matieres || 0;
    if (matieres) { if (fin.ca1 && matieres <= fin.ca1) fin.achats = Math.round(matieres / fin.ca1 * 1000) / 10; else F.ext.push({l: "Matières premières et achats", m: matieres}) }
    ["apport", "subv", "emp", "taux", "duree", "dc", "df", "taxes"].forEach(k => { if (F[k]) fin[k] = F[k] });
    if (F.dc === 0) fin.dc = 0; if (F.df === 0) fin.df = 0;
    if (F.inv.length) { durees = F.inv.some(r => !r.d); fin.inv = F.inv.map(r => ({l: r.l, m: Math.round(r.m), d: r.d || 5})) }
    if (F.ext.length) fin.ext = F.ext.map(r => ({l: r.l, m: Math.round(r.m)})); if (F.pers.length) fin.pers = F.pers;
    if (Object.keys(fin).length) {
      if (durees) notes.push("Durée d'amortissement non indiquée pour certains investissements : 5 ans ont été mis par défaut.");
      const tot = (fin.apport || 0) + (fin.subv || 0) + (fin.emp || 0); if (cout && tot && Math.abs(tot - cout) > cout * .01) notes.push("À vérifier : l'apport, la subvention et le crédit font " + fr(tot) + " FCFA, alors que le document annonce un coût total de " + fr(cout) + " FCFA.");
    }
    /* Format FSRP sans modèle précisé : la règle du guichet 1 (coût de 5,7 millions FCFA ou moins, ventes de 100 millions ou moins) */
    const montant = cout || (fin.apport || 0) + (fin.subv || 0) + (fin.emp || 0); if (fsrp && !petite && !form && montant && montant <= 5.7e6 && (fin.ca1 || 0) <= 1e8 && !/ moyenne (et|ou) grande taille /.test(an)) petite = true;
    if (calc) notes.push("Les tableaux de résultats du document (compte de résultat, trésorerie, amortissements…) ne sont pas recopiés : la plateforme les recalcule à partir des hypothèses.");
    if (reste.length) notes.push(reste.length + (reste.length > 1 ? " passages n'ont pas trouvé leur rubrique : choisissez où les ranger, plus bas." : " passage n'a pas trouvé sa rubrique : choisissez où le ranger, plus bas."));
    Object.keys(s).forEach(k => { s[k] = clean(s[k]); if (!s[k]) { delete s[k]; return } src[k] = "texte" });
    return {s, fin: Object.keys(fin).length ? fin : null, reste, notes, n, fsrp, petite, form: form ? form[1] : "", titre: titreDoc || ""};
  }

  /* ================= Word : HTML de mammoth -> blocs ================= */
  function blocsHtml(box) {
    const out = [];
    const txt = el => { const d = el.cloneNode(true); d.querySelectorAll("input[type=checkbox]").forEach(x => x.replaceWith(x.hasAttribute("checked") ? "☒ " : "☐ ")); d.querySelectorAll("br").forEach(x => x.replaceWith("\n")); d.querySelectorAll("sup a[href^='#footnote'],sup a[href^='#endnote'],img").forEach(x => x.remove()); return d.textContent };
    const cell = td => { const L = []; const go = el => { for (const c of el.children) { if (/^(P|H[1-6]|LI)$/.test(c.tagName) && !c.querySelector("p,li,table")) L.push(txt(c)); else if (c.children.length) go(c); else L.push(txt(c)) } }; if (td.querySelector("p,h1,h2,h3,h4,h5,h6,li")) go(td); else L.push(txt(td)); return L.map(clean).filter(Boolean).join("\n") };
    const go = el => {
      for (const c of el.children) {
        const g = c.tagName;
        if (g === "TABLE") {
          const rows = [], span = [];
          [...c.querySelectorAll("tr")].filter(tr => tr.closest("table") === c).forEach(tr => { const r = []; let i = 0; const skip = () => { while (span[i] > 0) { span[i]--; r.push(""); i++ } }; for (const td of tr.children) { skip(); const cs = +td.getAttribute("colspan") || 1, rs = +td.getAttribute("rowspan") || 1; for (let q = 0; q < cs; q++) { r.push(q ? "" : cell(td)); if (rs > 1) span[i] = rs - 1; i++ } } skip(); rows.push(r) });
          out.push({t: "tbl", rows});
        }
        else if (g === "UL" || g === "OL") c.querySelectorAll("li").forEach(li => { const d = li.cloneNode(true); d.querySelectorAll("ul,ol").forEach(x => x.remove()); const t = txt(d); if (!clean(t)) return; const fort = d.querySelector("strong") && clean([...d.querySelectorAll("strong")].map(x => x.textContent).join("")) === clean(t); out.push(fort ? {t: "p", text: t, gras: true} : {t: "li", text: t}) });
        else if (/^H[1-6]$/.test(g)) { if (clean(txt(c))) out.push({t: "p", text: txt(c), h: +g[1]}) }
        else if (g === "P") { const gras = c.querySelector("strong") && clean([...c.querySelectorAll("strong")].filter(x => !x.parentElement.closest("strong")).map(x => x.textContent).join("")) === clean(c.textContent); txt(c).split("\n").forEach(l => { if (clean(l)) out.push({t: "p", text: l, gras: !!gras}) }) }
        else go(c);
      }
    };
    go(box); return out;
  }

  /* ================= PDF : texte positionné et filets -> blocs ================= */
  /* Un tableau que le PDF coupe en morceaux (sous-totaux encadrés, saut de page) redevient un seul tableau */
  function recoud(blocs) {
    const chiffre = x => /^[-–(]?\s*\d[\d\s.,]*\)?\s*(%|f ?cfa)?$/i.test(String(x).trim()), R = [];
    blocs.forEach((b, i) => {
      /* sommaire en colonnes, sans numéros de page ; la fiche, sans numéro, peut le précéder seule sur sa ligne */
      const titreSom = n => (blocs[n] || {}).t === "p" && /^(sommaire|table des matieres)$/.test(norm(blocs[n].text));
      if (b.t === "tbl" && (titreSom(i - 1) || titreSom(i - 2) && blocs[i - 1].t === "p" && /^fiche de presentation/.test(norm(blocs[i - 1].text)))) { const c = b.rows.flat().filter(Boolean); if (c.filter(x => /^(\d{1,2}|[IVX]+)\s*[.)]/.test(x)).length >= c.length * .6) return }
      const a = R[R.length - 1], na = a && a.t === "tbl" && a.rows[0].length;
      /* ligne du milieu restée hors cadre : un intitulé suivi d'un montant par colonne */
      if (na > 2 && b.t === "p" && !b.h && (blocs[i + 1] || {}).t === "tbl") { const m = b.text.match(/^(\D*[a-zà-ÿ)] )((?:-?\d{1,3}(?: \d{3})* ?)+)$/i), v = m && m[2].match(/-?\d{1,3}(?: \d{3})+|-?\d+/g); if (v && v.length === na - 1 && !a.rows[0].some(chiffre)) return a.rows.push([m[1].trim(), ...v]) }
      if (!(na > 2 && b.t === "tbl") || a.rows[0].some(chiffre)) return R.push(b);
      const nb = b.rows[0].length, suite = b.rows[0].some(chiffre), meme = norm(b.rows[0].join(" ")) === norm(a.rows[0].join(" "));
      if (nb < 2 || nb > na || !suite && !meme) return R.push(b);
      const lignes = b.rows.slice(meme ? 1 : 0).map(r => {
        if (nb === na) return r; let g = r.findIndex((x, i) => i && r.slice(i).every(y => !y || chiffre(y))); if (g < 1) return null;
        let tete = r.slice(0, g); const m = tete.length === 1 && String(tete[0]).match(/^(\d{2,4}|[A-Z]{2})\s+(\D.*)$/); if (m) tete = [m[1], m[2]];
        const bout = r.slice(g); return tete.length + bout.length > na ? null : [...tete, ...Array(na - tete.length - bout.length).fill(""), ...bout] });
      if (lignes.includes(null)) return R.push(b); a.rows.push(...lignes);
    });
    return R;
  }
  async function blocsPdf(doc, L) {
    const O = L.OPS, pages = [], tailles = {}; let car = 0, images = 0;
    for (let p = 1; p <= doc.numPages; p++) {
      const page = await doc.getPage(p), tc = await page.getTextContent(), vp = page.getViewport({scale: 1});
      const V = [], Hz = []; let ops = null; try { ops = await page.getOperatorList() } catch (e) { ops = null }
      if (ops) {
        let m = [1, 0, 0, 1, 0, 0], pile = [], path = [];
        const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
        const pt = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
        const seg = (a, b) => { if (Math.abs(a[0] - b[0]) < 1.5 && Math.abs(a[1] - b[1]) > 3) V.push([(a[0] + b[0]) / 2, Math.min(a[1], b[1]), Math.max(a[1], b[1])]); else if (Math.abs(a[1] - b[1]) < 1.5 && Math.abs(a[0] - b[0]) > 3) Hz.push([(a[1] + b[1]) / 2, Math.min(a[0], b[0]), Math.max(a[0], b[0])]) };
        const rect = (x, y, w, h) => { const a = pt(x, y), b = pt(x + w, y + h), x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]); if (x1 - x0 > vp.width * .97 && y1 - y0 > vp.height * .9) return; if (x1 - x0 < 3 && y1 - y0 > 3) path.push([[(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1]]); else if (y1 - y0 < 3 && x1 - x0 > 3) path.push([[x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2]]); else if (x1 - x0 > 12 && y1 - y0 > 7) path.push([[x0, y0], [x1, y0]], [[x0, y1], [x1, y1]], [[x0, y0], [x0, y1]], [[x1, y0], [x1, y1]]) };
        ops.fnArray.forEach((f, i) => {
          const a = ops.argsArray[i];
          if (f === O.save) pile.push(m); else if (f === O.restore) m = pile.pop() || m; else if (f === O.transform) m = mul(m, a);
          else if (f === O.paintFormXObjectBegin) { pile.push(m); if (a && a[0]) m = mul(m, a[0]) } else if (f === O.paintFormXObjectEnd) m = pile.pop() || m;
          else if (f === O.constructPath) { let j = 0, c = a[1], d = null, d0 = null; const bouts = []; for (const o of a[0]) { if (o === O.rectangle) { rect(c[j], c[j + 1], c[j + 2], c[j + 3]); j += 4 } else if (o === O.moveTo) { d = d0 = pt(c[j], c[j + 1]); j += 2 } else if (o === O.lineTo) { const e = pt(c[j], c[j + 1]); if (d) bouts.push([d, e]); d = e; j += 2 } else if (o === O.curveTo) { j += 6; d = null } else if (o === O.curveTo2 || o === O.curveTo3) { j += 4; d = null } else if (o === O.closePath && d && d0) { bouts.push([d, d0]); d = d0 } }
            /* un filet dessiné comme un rectangle très plat : deux longs côtés presque confondus */
            path.push(...bouts) }
          else if (f === O.endPath) path = [];
          else if ([O.stroke, O.closeStroke, O.fill, O.eoFill, O.fillStroke, O.eoFillStroke, O.closeFillStroke, O.closeEOFillStroke].includes(f)) { path.forEach(x => seg(x[0], x[1])); path = [] }
          else if (f === O.paintImageXObject || f === O.paintJpegXObject || f === O.paintInlineImageXObject) images++;
        });
      }
      const gras = {}, its = [];
      tc.items.forEach(it => {
        if (!it.str || !it.str.trim() || Math.abs(it.transform[1]) > Math.abs(it.transform[0])) return;
        if (!(it.fontName in gras)) { let nm = ""; try { nm = page.commonObjs.get(it.fontName).name || "" } catch (e) { nm = "" } gras[it.fontName] = {b: /bold|black|heavy|semibold|demi/i.test(nm), nm} }
        const sz = Math.hypot(it.transform[2], it.transform[3]) || it.height || 10, x = it.transform[4], y = it.transform[5]; car += it.str.trim().length;
        tailles[Math.round(sz)] = (tailles[Math.round(sz)] || 0) + it.str.length;
        let str = it.str; if (/wingding|symbol/i.test(gras[it.fontName].nm) && str.length === 1) str = "•";
        its.push({s: str, x, x1: x + (it.width || 0), y, sz, b: gras[it.fontName].b, f: it.fontName});
      });
      pages.push({V, Hz, its, w: vp.width, h: vp.height});
    }
    if (car < 25 * doc.numPages) return {blocs: [], scan: true, images};
    let corps = +Object.keys(tailles).sort((a, b) => tailles[b] - tailles[a])[0];

    const lignesDe = its => { /* fragments -> lignes, avec les espaces que le PDF ne contient pas toujours */
      const R = []; its.slice().sort((a, b) => b.y - a.y || a.x - b.x).forEach(i => { const r = R.find(r => Math.abs(r.y - i.y) < Math.max(2, Math.min(r.sz, i.sz) * .35)); if (r) { r.i.push(i); r.sz = Math.max(r.sz, i.sz) } else R.push({y: i.y, sz: i.sz, i: [i]}) });
      return R.sort((a, b) => b.y - a.y).map(r => { r.i.sort((a, b) => a.x - b.x); let last = null; const cs = [{t: "", x: r.i[0].x, x1: r.i[0].x}];
        r.i.forEach(i => { let c = cs[cs.length - 1]; if (last) { const g = i.x - last.x1; if (g > Math.max(14, r.sz * 1.6)) { c = {t: "", x: i.x, x1: i.x}; cs.push(c) } else if (g > r.sz * .12 && !/\s$/.test(c.t) && !/^\s/.test(i.s)) c.t += " " } c.t += i.s; c.x1 = i.x1; last = i });
        return {y: r.y, sz: r.sz, cs: cs.filter(c => c.t.trim()), x: r.i[0].x, x1: last.x1, b: r.i.every(i => i.b), f: r.i[0].f, i: r.i} });
    };
    /* Le mot suivant aurait-il tenu au bout de la ligne ? Si oui, le retour à la ligne est voulu. */
    const tient = (p, l, droite) => { const c = l.cs[0], m = c.t.trim().split(" ")[0].length + 1; return p.x1 + m * (c.x1 - c.x) / Math.max(1, c.t.trim().length) < droite - 2 };
    const recolle = (L, droite) => { let t = ""; L.forEach((l, i) => { const x = l.cs.map(c => c.t.trim()).join(" "); if (!i) { t = x; return } const p = L[i - 1]; const puce = /^([•▪◦●■➢\-–☐☒\uf0b7]|\d+[.)])\s/.test(x); const saut = puce || Math.abs(p.sz - l.sz) > .4 || p.f !== l.f && p.b !== l.b || tient(p, l, droite) && (!/^[a-zà-ÿ(]/.test(x) || /[.!?:;]$/.test(p.cs[p.cs.length - 1].t.trim())); t += (saut ? "\n" : " ") + x }); return t };

    /* Tableaux dont l'en-tête est une seule bande de couleur : les colonnes suivent l'alignement des titres, les lignes suivent les traits */
    const bandes = (P, its) => {
      const nombre = t => /^[-–(]?\s*\d[\d\s.,]*\)?\s*%?$/.test(t) && !/^20\d\d$/.test(t);
      const bouts = L => { const R = []; lignesDe(L).forEach(l => { let c = null; l.i.forEach(i => { if (c && i.x - c.x1 < i.sz * .55) { c.t += (i.x - c.x1 > i.sz * .12 && !/\s$/.test(c.t) ? " " : "") + i.s; c.x1 = i.x1 } else R.push(c = {t: i.s, x: i.x, x1: i.x1, y: i.y, sz: i.sz}) }) }); return R.filter(c => (c.t = c.t.trim())) };
      const colonnes = B => { const C = []; B.slice().sort((a, b) => a.x - b.x).forEach(b => { const c = C[C.length - 1]; if (c && b.x < c.x1 + 1) { c.p.push(b); c.x1 = Math.max(c.x1, b.x1) } else C.push({x: b.x, x1: b.x1, p: [b]}) }); C.forEach(c => c.t = c.p.sort((a, b) => b.y - a.y || a.x - b.x).map(b => b.t).join(" ")); return C };
      const dans = (l, r, b, t) => its.filter(i => i.x >= l - 3 && i.x1 <= r + 3 && i.y + i.sz * .3 > b && i.y + i.sz * .3 < t && !pris.has(i));
      const pris = new Set(), R = [], Y = [...new Set(P.Hz.map(h => Math.round(h[0] * 2) / 2))].sort((a, b) => b - a);
      Y.forEach((t, q) => { for (const b of Y.slice(q + 1)) { if (t - b < 9) continue; if (t - b > 60) return;
        const h = P.Hz.find(h => Math.abs(h[0] - t) < .6 && h[2] - h[1] > P.w * .4 && P.Hz.some(g => Math.abs(g[0] - b) < .6 && Math.abs(g[1] - h[1]) < 2 && Math.abs(g[2] - h[2]) < 2)); if (!h) continue;
        const [l, r] = [h[1], h[2]], cotes = P.V.filter(v => v[1] < t - 2 && v[2] > b + 2 && v[0] > l - 3 && v[0] < r + 3); if (!cotes.length || cotes.some(v => v[0] > l + 3 && v[0] < r - 3)) return;
        const tete = dans(l, r, b, t), C = colonnes(bouts(tete)); if (C.length < 2 || C.some(c => nombre(c.t) || BOX.test(c.t) || /:$/.test(c.t))) return;
        const swot = C.length === 2 && /^(forces?|opportunites?) /.test(norm(C.map(c => c.t).join(" ")));
        const lignes = [], use = tete.slice(), range = B => { const g = C.map(() => []); B.forEach(p => { let m = 0, d = 1e9; C.forEach((c, k) => { const e = Math.min(Math.abs(p.x - c.x), Math.abs(p.x1 - c.x1), Math.abs((p.x + p.x1 - c.x - c.x1) / 2)); if (e < d) { d = e; m = k } }); g[m].push(p) }); return g.map(L => L.sort((a, b) => Math.abs(a.y - b.y) < 2 ? a.x - b.x : b.y - a.y).map(p => p.t).join(" ")) };
        let haut = b; const traits = Y.filter(y => y < b - 4 && P.Hz.some(g => Math.abs(g[0] - y) < .6 && g[1] < l + 6 && g[2] > r - 6));
        for (const y of traits) { if (haut - y < 6) continue; if (haut - y > 90) break; const I = dans(l, r, y, haut); if (!I.length) { haut = y; continue } const g = range(bouts(I)); if (!swot && g.filter(Boolean).length < 2 || !swot && lignes.length && !g.some(nombre) && P.V.some(v => v[1] < haut - 2 && v[2] > y + 2)) break; lignes.push(g); use.push(...I); haut = y }
        if (!lignes.length) { let y0 = b; for (const lg of lignesDe(dans(l, r, 0, b))) { if (y0 - lg.y > lg.sz * 3.2) break; const g = range(bouts(lg.i)), n = g.filter(Boolean).length; if (n < 2 && (!lignes.length || !g[0] && !g[1] || lg.b || y0 - lg.y > lg.sz * 1.7)) break; if (n < 2) { const z = lignes[lignes.length - 1]; g.forEach((x, k) => { if (x) z[k] = (z[k] + " " + x).trim() }) } else lignes.push(g); use.push(...lg.i); y0 = lg.y; haut = lg.y } }
        if (!swot && !lignes.some(g => g.slice(1).some(nombre)) && !(C.length > 2 && lignes.length && lignes.every(g => g.filter(Boolean).length > 2)) || P.V.some(v => v[0] > l + 6 && v[0] < r - 6 && v[1] < b - 3 && v[2] > haut + 3)) return; use.forEach(i => pris.add(i)); R.push({y: t, bas: haut, tbl: [C.map(c => c.t), ...lignes], xs: C.map(c => c.x), pris: new Set(use)}); return } });
      return R;
    };

    /* En-têtes et pieds de page répétés */
    const bords = {}, prose = {}; pages.forEach(P => { P.l = lignesDe(P.its); P.l.forEach(l => { const q = l.cs.map(c => c.t).join(" ").length; if (l.cs.length === 1 && q >= 55 && !l.b) { const z = Math.round(l.sz); prose[z] = (prose[z] || 0) + q } }); const L = P.l; new Set([...L.slice(0, 2), ...L.slice(-2)].map(l => norm(l.cs.map(c => c.t).join(" ")).replace(/\d+/g, "#"))).forEach(k => bords[k] = (bords[k] || 0) + 1) });
    if (Object.keys(prose).length) corps = +Object.keys(prose).sort((a, b) => prose[b] - prose[a])[0];
    const min = Math.max(2, Math.ceil(pages.length * .5));
    const blocs = []; let ouvert = null, sommaire = false; const niveaux = Object.keys(tailles).map(Number).filter(x => x > corps).sort((a, b) => b - a);
    let prec = null;
    pages.forEach(P => {
      const n0 = P.l.length, hors = new Set(); P.l.forEach((l, i) => { const k = norm(l.cs.map(c => c.t).join(" ")).replace(/\d+/g, "#"); if ((i < 2 || i >= n0 - 2) && (k === "#" || k === "page #" || pages.length > 1 && bords[k] >= min && k)) hors.add(Math.round(l.y)) });
      let its = P.its.filter(i => ![...hors].some(y => Math.abs(y - i.y) < 2)); const flux = [];
      bandes(P, its).forEach(b => { its = its.filter(i => !b.pris.has(i)); flux.push(b) });
      /* Cellules : le plus petit cadre de filets autour de chaque fragment */
      const cells = {}, libres = [];
      its.forEach(i => { const cx = Math.min((i.x + i.x1) / 2, i.x + 20), cy = i.y + i.sz * .3; let l = -1, r = 1e9, b = -1, t = 1e9;
        P.V.forEach(v => { if (v[1] <= cy + 1 && v[2] >= cy - 1) { if (v[0] <= cx + 1 && v[0] > l) l = v[0]; if (v[0] > cx + 1 && v[0] < r) r = v[0] } });
        P.Hz.forEach(h => { if (h[1] <= cx + 1 && h[2] >= cx - 1) { if (h[0] <= cy + 1 && h[0] > b) b = h[0]; if (h[0] > cy + 1 && h[0] < t) t = h[0] } });
        if (l < 0 || r > 1e8 || b < 0 || t > 1e8) return libres.push(i); const k = [l, r, b, t].map(x => Math.round(x / 3)).join(); let c = cells[k];
        if (!c) { c = Object.values(cells).find(c => Math.abs(c.l - l) < 4 && Math.abs(c.r - r) < 4 && Math.abs(c.b - b) < 4 && Math.abs(c.t - t) < 4) || (cells[k] = {l, r, b, t, i: []}) } c.i.push(i) });
      const tabs = []; Object.values(cells).sort((a, b) => b.t - a.t || a.l - b.l).forEach(c => { const T = tabs.find(T => T.some(d => Math.abs(d.t - c.t) < 4 || Math.abs(d.b - c.t) < 2.5 || d.t > c.t && d.b < c.t - 2)); if (T) T.push(c); else tabs.push([c]) });
      tabs.forEach(T => {
        const xs = []; T.map(c => c.l).sort((a, b) => a - b).forEach(x => { if (!xs.length || x - xs[xs.length - 1] > 5) xs.push(x) });
        const ys = []; T.map(c => c.t).sort((a, b) => b - a).forEach(y => { if (!ys.length || ys[ys.length - 1] - y > 5) ys.push(y) });
        const rows = ys.map(() => xs.map(() => "")); T.forEach(c => { const x = xs.findIndex(v => Math.abs(v - c.l) <= 5), y = ys.findIndex(v => Math.abs(v - c.t) <= 5); rows[y][x] = clean((rows[y][x] ? rows[y][x] + "\n" : "") + recolle(lignesDe(c.i), c.r - 4)) });
        flux.push({y: Math.max(...T.map(c => c.t)), tbl: rows, xs, bas: Math.min(...T.map(c => c.b))});
      });
      let LL = lignesDe(libres);
      /* En-tête encadré, lignes du dessous séparées par de simples traits */
      flux.forEach(f => {
        if (f.tbl.length !== 1 || f.xs.length < 2) return; const T = tabs.find(T => Math.max(...T.map(c => c.t)) === f.y), bornes = f.xs.map(x => [x, Math.max(...T.filter(c => Math.abs(c.l - x) <= 5).map(c => c.r))]);
        let y = f.bas, prec = null; const pris = [];
        for (const l of LL) {
          if (l.y > f.bas) continue; const y0 = prec ? prec.y : y, ecart = y0 - l.y; if (ecart > l.sz * 2.9 && !(ecart < l.sz * 8 && P.Hz.some(h => h[0] < y0 && h[0] > l.y && h[2] > bornes[0][0] && h[1] < bornes[0][1]))) break;
          const place = cs => cs.map(c => bornes.findIndex(b => c.x >= b[0] - 3 && c.x1 <= b[1] + 6));
          let k = place(l.cs);
          /* Colonnes trop serrées pour être séparées par l'espace seul : chaque fragment va dans la sienne */
          if (k.includes(-1)) { const kk = place(l.i); if (!kk.includes(-1) && new Set(kk).size > 1) { const cs = [], q = []; l.i.forEach((c, n) => { if (q.length && q[q.length - 1] === kk[n]) { cs[cs.length - 1].t += " " + c.s.trim(); cs[cs.length - 1].x1 = c.x1 } else { cs.push({t: c.s.trim(), x: c.x, x1: c.x1}); q.push(kk[n]) } }); l.cs = cs; k = q } }
          if (k.includes(-1) || l.cs.length === 1 && (!prec || k[0] === 0 && (l.b || !P.Hz.some(h => h[0] < l.y && h[0] > l.y - l.sz * 5 && h[1] <= l.x + 2 && h[2] > l.x)))) break;
          const trait = !prec || P.Hz.some(h => h[0] < prec.y && h[0] > l.y + l.sz * .5 && h[1] <= l.x + 2 && h[2] > l.x), sans = !P.Hz.some(h => h[0] < f.y - 3 && h[0] < l.y && h[0] > l.y - 60 && h[1] < bornes[0][1] && h[2] > bornes[0][0]);
          if (trait || sans && l.cs.length > 1) f.tbl.push(bornes.map(() => "")); const r = f.tbl[f.tbl.length - 1]; l.cs.forEach((c, q) => { r[k[q]] = (r[k[q]] + " " + c.t.trim()).trim() });
          pris.push(l); prec = l;
        }
        if (prec) f.bas = prec.y; LL = LL.filter(l => !pris.includes(l));
      });
      const droite = Math.max(...LL.map(l => l.x1), 0);
      /* Tableaux sans filets : au moins deux lignes de suite en colonnes */
      for (let i = 0; i < LL.length;) {
        /* Lignes du sommaire : un titre et son numéro de page, pas un tableau */
        const seul = LL[i].cs.map(c => c.t.trim()).join(" ").trim();
        if (/^(sommaire|table des mati[èe]res)\s*:?$/i.test(seul)) sommaire = true; else if (sommaire) { const m = seul.match(/^(.*\D)\s*(\d{1,3})$/); if (m) { flux.push({y: LL[i].y, som: m[1].replace(/[\s.…]+$/, "") + "\t" + m[2]}); i++; continue } sommaire = false }
        let j = i; const dans = [];
        while (j < LL.length && (LL[j].cs.length > 1 || j > i && LL[j - 1].y - LL[j].y < LL[j].sz * 1.7 && LL[j].x1 - LL[j].x < (droite - LL[i].x) * .45 && j + 1 < LL.length && LL[j + 1].cs.length > 1) && (j === i || LL[j - 1].y - LL[j].y < LL[j].sz * 3.2)) dans.push(LL[j++]);
        const puces = dans.filter(l => /^[•▪◦●■\-–\uf0b7]$|^\d+[.)]$/.test(l.cs[0].t.trim())).length;
        if (dans.filter(l => l.cs.length > 1).length >= 2 && !puces) {
          const col = []; dans.flatMap(l => l.cs).sort((a, b) => a.x - b.x).forEach(c => { const g = col[col.length - 1]; if (g && c.x < g[1] - 1) g[1] = Math.max(g[1], c.x1); else col.push([c.x, c.x1]) });
          const rows = []; dans.forEach((l, q) => { const r = col.map(() => ""); l.cs.forEach(c => { const k = col.findIndex(g => c.x >= g[0] - 1 && c.x < g[1] + 1); r[k] = (r[k] + " " + c.t).trim() }); if (l.cs.length === 1 && q && rows.length) rows[rows.length - 1] = rows[rows.length - 1].map((c, k) => (c + " " + r[k]).trim()); else rows.push(r) });
          flux.push({y: dans[0].y, tbl: rows, bas: dans[dans.length - 1].y}); i = j; continue;
        }
        flux.push({y: LL[i].y, l: LL[i]}); i++;
      }
      flux.sort((a, b) => b.y - a.y);
      let premier = true;
      flux.forEach(f => {
        if (f.tbl) {
          const av = blocs[blocs.length - 1];
          if (premier && av && av.t === "tbl" && av.xs && f.xs && av.xs.length === f.xs.length && av.xs.every((x, q) => Math.abs(x - f.xs[q]) < 6) && !(av.xs.length === 1 && av.rows.length > 1 && f.tbl.length > 1)) {
            const rows = f.tbl.slice(); if (rows.length && av.rows.length && norm(rows[0].join(" ")) === norm(av.rows[0].join(" "))) rows.shift();
            if (rows.length && (av.xs.length === 1 ? av.rows.length > 1 : !rows[0][0]) && rows[0].some(Boolean)) { const z = av.rows[av.rows.length - 1]; rows.shift().forEach((c, q) => { if (c) z[q] = clean(z[q] + "\n" + c) }) } av.rows.push(...rows);
          } else blocs.push({t: "tbl", rows: f.tbl, xs: f.xs});
          prec = null; ouvert = null; premier = false; return;
        }
        premier = false;
        const l = f.l; if (f.som) { blocs.push({t: "p", text: f.som}); ouvert = null; prec = null; return }
        let t = l.cs.map(c => c.t.trim()).join(" ").replace(/\s+/g, " ").trim(); if (!t) return;
        const puce = /^[•▪◦●■➢➤\uf0b7\uf0a7\uf0d8o]\s+\S/.test(t) && !/^o\s+[a-z]{1,2}\s/.test(t) || /^[-–]\s+\S/.test(t); if (/^[•▪◦●■\uf0b7]$/.test(t)) { ouvert = null; prec = {puce: true, seul: true, y: l.y}; return }
        const gros = Math.round(l.sz) > corps, tete = (l.b || gros) && t.length <= 110;
        if (prec && prec.seul && Math.abs(prec.y - l.y) < 4) { const b = {t: "li", text: t}; blocs.push(b); ouvert = b; prec = l; return }
        const colle = ouvert && !puce && prec && !prec.seul && Math.abs(prec.sz - l.sz) < .6 && prec.b === l.b && (prec.y > l.y ? prec.y - l.y < l.sz * 1.75 : prec.p !== P) && (tete ? prec.y > l.y && prec.x1 > droite * .8 : !tient(prec, l, droite) && !/^(\d+(\.\d+)*[.)]|[IVX]+\.)\s/.test(t) || (/^[a-zà-ÿ(]/.test(t) || /^\d[\d\s]*[^\d\s.)]/.test(t) && prec.x1 > droite * .75) && !/[.!?:]$/.test(ouvert.text));
        if (colle) ouvert.text += " " + t;
        else { const b = puce ? {t: "li", text: t.replace(/^\S\s+/, "")} : {t: "p", text: t}; if (tete && !puce) { if (gros) b.h = 1 + Math.min(4, niveaux.indexOf(Math.round(l.sz))); else b.gras = true } blocs.push(b); ouvert = b }
        prec = l; l.p = P;
      });
    });
    return {blocs: recoud(blocs), scan: false};
  }

  /* ================= Excel quelconque -> blocs ================= */
  function blocsXlsx(wb, val) {
    const out = [];
    wb.eachSheet(ws => {
      if (ws.state && ws.state !== "visible") return; const nm = clean(ws.name); let bloc = [];
      if (!/^(feuil|sheet|feuille)\s*\d*$/i.test(nm)) out.push({t: "p", text: nm, h: 1});
      const fini = () => { if (!bloc.length) return; const c0 = Math.min(...bloc.map(r => r.findIndex(x => x))); let rows = bloc.map(r => r.slice(c0)); bloc = []; const large = r => r.filter(Boolean).length;
        while (rows.length && large(rows[0]) === 1 && rows.some(r => large(r) > 1)) out.push({t: "p", text: rows.shift().find(Boolean), gras: true});
        if (rows.every(r => large(r) < 2)) return rows.forEach(r => out.push({t: "p", text: r.find(Boolean) || "", gras: r.gras})); const w = Math.max(...rows.map(r => r.reduce((a, x, i) => x ? i + 1 : a, 0))); out.push({t: "tbl", rows: rows.map(r => { r = r.slice(0, w); while (r.length < w) r.push(""); return r })}) };
      let last = 0, nb = 0;
      ws.eachRow({includeEmpty: false}, (row, i) => { if (nb++ > 1500) return; if (i > last + 1) fini(); last = i; const r = []; for (let c = 1; c <= Math.min(row.cellCount || 0, 40); c++) { const cl = row.getCell(c); let v = cl.isMerged && cl.master && cl.master.address !== cl.address ? "" : val(cl); if (v instanceof Date) v = v.toLocaleDateString("fr-FR"); if (typeof v === "number") v = /%/.test(cl.numFmt || "") ? Math.round(v * 1000) / 10 + " %" : v % 1 === 0 && Math.abs(v) >= 10000 ? fr(v) : String(Math.round(v * 100) / 100).replace(".", ","); r.push(typeof v === "object" ? "" : clean(v)) } if (r.some(Boolean)) bloc.push(r); else fini() });
      fini();
    });
    return out;
  }

  window.BP_IMPORT = {ranger, blocsHtml, blocsPdf, blocsXlsx, classify, money, norm, clean, ticks};
})();
