/* Questions des formulaires FSRP-SN (TPE et PME), affichées à côté des cases de saisie.
   Elles aident le client à répondre : elles ne sont jamais enregistrées dans son business plan,
   ni imprimées dans le document. Elles s'affichent seulement pour les plans créés à partir des
   modèles « TPE » et « PME » d'Odoo (hypothèse « guide » du plan), dans le format FSRP choisi.
     q  : les questions, une par ligne
     ex : un exemple de réponse */
(function () {
  const how = [
    "Les questions sont affichées avec chaque case. Écrivez seulement vos réponses : les questions ne seront pas dans votre document.",
    "Remplissez les petites cases. Une grande case sans question est facultative.",
    "Si un chiffre n'est pas sûr, ajoutez la lettre E (estimé). Si vous ne savez pas, écrivez « Je ne sais pas ».",
    "Vous pouvez compter en sacs, caisses ou bassines : indiquez alors le poids d'une unité.",
    "L'équipe d'experts vérifie et termine les calculs."
  ];
  const taille = "Quel est le coût total de votre projet (achats, travaux et argent de démarrage) ? Combien votre entreprise a-t-elle vendu l'année dernière, avant de retirer les dépenses ?";

  const commun = {
    origine: {q: ["D'où vient votre projet ? (facultatif)"]},
    docsAdmin: {
      q: ["Quel est votre numéro de registre de commerce ? Votre NINEA ?",
        "Quelles pièces avez-vous déjà ? Pièce d'identité, statuts (GIE, coopérative, société), document foncier (titre, bail, délibération, attestation), devis, preuve de l'apport, accord de la banque si crédit, justificatif des ventes, CV et diplômes, photos du site, contrats ou promesses d'achat.",
        "Vous pouvez déposer les fichiers dans la partie Suivi du dossier."],
      ex: "NINEA 001234567. Pièces fournies : carte d'identité, statuts du GIE, 2 devis. À venir : bail."
    },
    produitsTransf: {
      q: ["Répondez seulement pour ce qui concerne votre activité, aujourd'hui puis avec le projet :",
        "Surface cultivée ou nombre d'animaux, et nombre de récoltes ou de cycles par an",
        "Quantité produite, pertes ou mortalité, quantité achetée à d'autres producteurs",
        "Quantité transformée ou stockée, et durée de stockage",
        "Quantité vendue, prix à la récolte, prix plus tard dans l'année, chiffre d'affaires par an"],
      ex: "Quantité produite par an : 10 tonnes aujourd'hui, 25 tonnes avec le projet."
    },
    hypVentes: {
      q: ["Que pensez-vous vendre la première année ? Écrivez une ligne par produit : produit, unité, quantité par an, prix par unité, total par an.",
        "Écrivez ensuite le total de l'année dans la partie Plan financier."],
      ex: "Oignon, sac de 25 kg : 400 sacs par an à 6 000 FCFA, soit 2 400 000 FCFA."
    },
    equipements: {
      q: ["Quels achats et quels travaux sont prévus ? Écrivez une ligne par article : quantité, prix unitaire, total, durée d'utilisation, devis (oui ou non).",
        "Écrivez ensuite chaque total dans la partie Plan financier."],
      ex: "Bascule de 300 kg : 1 à 150 000 FCFA, durée 5 ans, devis joint."
    },
    appro: {
      q: ["Que dépensez-vous pour produire ? Matières premières, aliments, semences, engrais, emballages, sacs : quantité par mois, prix unitaire, montant par mois, nombre de mois.",
        "Les autres dépenses (transport, eau, électricité, loyer) s'écrivent dans la partie Plan financier."],
      ex: "Sacs vides : 200 par mois à 250 FCFA, soit 50 000 FCFA par mois pendant 4 mois."
    },
    equipeCle: {
      q: ["Qui travaillera sur le projet ? Comptez-vous aussi, si vous vous payez. Écrivez une ligne par poste : tâches et qualification, mois par an, existe déjà ou à recruter.",
        "Écrivez le nombre de personnes et le salaire par mois dans la partie Plan financier."],
      ex: "Gardien : surveille le magasin, 12 mois par an, à recruter."
    },
    opportunites: {q: ["Qu'est-ce qui peut vous aider ? (demande, aides, prix)"]},
    menaces: {q: ["Qu'est-ce qui peut vous gêner ? (climat, maladies, concurrence)"]},
    remarques: {
      q: ["Que voulez-vous ajouter ? (questions, difficultés ou informations manquantes)",
        "Quand tout est rempli, écrivez vous-même, si c'est vrai, que les informations de ce document sont exactes à votre connaissance, puis votre nom, la date et le lieu."]
    }
  };

  const tpe = Object.assign({}, commun, {
    activite: {q: ["Que faites-vous aujourd'hui, et pour qui ?", taille]},
    produits: {q: ["Quel produit ou service allez-vous vendre ?"]},
    probleme: {q: ["À quel besoin répond-il ? Pourquoi les gens en ont-ils besoin ?"]},
    valeur: {q: ["Qu'est-ce qui rend votre produit différent ? (qualité, goût, propreté, emballage, livraison)"]},
    prix: {
      q: ["À quel prix allez-vous le vendre ? (le kilo, le sac, le litre, la tête)", "Quels sont les bons et les mauvais mois ?"],
      ex: "Les prix sont bas en avril, à la récolte, et montent en septembre."
    },
    cible: {
      q: ["À qui allez-vous vendre ? Écrivez une ligne par type de client (ménages, commerçants et grossistes, entreprises, hôtels, écoles) : lieu, nombre de clients, quantité vendue par an, délai de paiement."],
      ex: "Commerçants du marché de Thiès : 5 clients, 200 sacs par an, paiement à 15 jours."
    },
    concurrence: {
      q: ["Qui vend la même chose que vous ? Écrivez une ligne par concurrent : quantité, prix, points forts, points faibles.",
        "Pourquoi les clients vont-ils acheter chez vous ?"]
    },
    local: {
      q: ["Où sera installé le projet, et quelle surface est nécessaire ?",
        "Le terrain ou le local est-il à vous, loué, prêté ou à acheter ? À quel prix et pour quelle durée ?",
        "Quelles activités proches peuvent attirer des clients ? (marché, route, magasins)",
        "Y a-t-il l'eau, l'électricité et une route ?"]
    },
    forces: {q: ["Que faites-vous bien ? Que possédez-vous déjà ?"]},
    faiblesses: {q: ["Qu'est-ce qui vous manque ?"]},
    risques: {q: ["Quels sont les plus gros risques pour vos ventes, et comment allez-vous y répondre ?"]},
    experience: {q: ["Depuis combien d'années faites-vous cette activité ? Quelles formations avez-vous suivies ?"]},
    existants: {
      q: ["Que possédez-vous déjà ? Écrivez un bien par ligne, avec des points-virgules : nom et état ; quantité ; valeur en FCFA."],
      ex: "Motopompe en bon état ; 1 ; 250 000"
    },
    activitesSP: {q: ["Quel problème voulez-vous régler ?", "Que voulez-vous acheter, construire ou faire ?", "Qu'est-ce qui va changer ?"]},
    innovation: {q: ["Qu'est-ce qui est nouveau par rapport à ce que vous faites, ou à ce que font les autres dans votre zone ?"]},
    impactEnv: {
      q: ["Quels effets le projet peut-il avoir, et que ferez-vous pour les limiter ? Pensez à :",
        "Déchets, fumées, odeurs, bruit", "Eau et sols (pollution, gaspillage)", "Pesticides et produits dangereux",
        "Sécurité des travailleurs", "Voisinage, femmes, jeunes, personnes vulnérables"],
      ex: "Déchets : les épluchures seront transformées en compost."
    },
    impactSocEco: {
      q: ["Combien de personnes allez-vous embaucher ? Qui d'autre va gagner de l'argent grâce au projet ?",
        "Allez-vous produire plus, perdre moins, vendre plus cher ou dépenser moins ? De combien environ ?"]
    },
    durabilite: {q: ["Comment l'activité va-t-elle continuer quand la subvention sera terminée ?"]},
    demande: {
      q: ["Quel montant de subvention demandez-vous, et pour payer quoi ?",
        "Écrivez l'apport, la subvention et le crédit dans la partie Plan financier. Leur total doit être égal au coût total."]
    }
  });

  const risque = quoi => ({q: ["Qu'est-ce qui peut arriver ? (" + quoi + ")"]});
  const parade = {q: ["Que ferez-vous pour l'éviter ou y répondre ?"]};
  const pme = Object.assign({}, commun, {
    activite: {q: ["Que produit ou que vend votre entreprise, et à qui ? Quelles sont ses activités principales ?", taille]},
    cible: {
      q: ["À qui allez-vous vendre ? Écrivez une ligne par type de client : lieu, nombre, quantité achetée par an, prix payé, délai de paiement."],
      ex: "Grossistes de Touba : 3 clients, 40 tonnes par an à 300 FCFA le kilo, paiement à 30 jours."
    },
    concurrence: {q: ["Qui vend la même chose que vous ? Écrivez une ligne par concurrent : ce qu'il vend et en quelle quantité, prix, points forts, points faibles."]},
    partenaires: {q: ["Quels fournisseurs, distributeurs ou partenaires vous aident ou vous aideront à grandir ? Écrivez une ligne par partenaire : rôle dans le projet, type de partenariat, résultat attendu, accord signé (oui ou non)."]},
    local: {q: ["Quels locaux et terrains utilisez-vous ? Écrivez une ligne par lieu : surface, propriétaire, loué ou prêté, coût par an, utilité."]},
    dirigeant: {q: ["Présentez-vous : situation de famille, formation, diplômes, autres activités.", "Joignez votre CV dans la partie Suivi du dossier."]},
    equipeCle: {
      q: commun.equipeCle.q.concat(["Quels sont les horaires et l'organisation du travail ?"]),
      ex: commun.equipeCle.ex
    },
    experience: {q: ["Depuis combien d'années travaillez-vous, et dans quel domaine ?"]},
    formationEnv: {q: ["Quelles formations souhaitez-vous ? (plan d'affaires, gestion, marketing, technique de production, plan d'action, technique de transformation, développement et test de produits, autres)"]},
    contexte: {q: ["Quelle est la situation aujourd'hui ? Quel problème rencontrez-vous ?", "Pourquoi faut-il financer ce projet ?"]},
    pertinence: {q: ["En quoi le projet répond-il aux besoins de votre filière et de votre zone ?"]},
    objectifsSP: {q: ["Quel est votre grand objectif ? Quels sont les 2 ou 3 objectifs précis ?"], ex: "Réduire les pertes de 30 % à 10 % en 2 ans."},
    resultats: {q: ["Qu'est-ce qui sera visible à la fin ?"], ex: "1 magasin construit, 50 tonnes stockées par an."},
    activitesSP: {q: ["Qu'allez-vous faire, dans l'ordre ? (construire, acheter, former, produire, vendre)"]},
    mecanisme: {q: ["Comment allez-vous vous organiser ? Qui dirige, qui achète, qui contrôle ?"]},
    moyensActuels: {
      q: ["Que possédez-vous déjà ? Écrivez une ligne par bâtiment, matériel, terrain ou groupe d'animaux : quantité, état, capacité, valeur."],
      ex: "Décortiqueuse : 1, bon état, 500 kg par jour, 800 000 FCFA."
    },
    moyensNouveaux: {q: ["Que va ajouter le projet, et de combien la capacité va-t-elle augmenter ?"]},
    innovation: {q: ["Quelles méthodes nouvelles utilisez-vous déjà ?", "Lesquelles utiliserez-vous avec le projet ? (machines, organisation, téléphone, traçabilité, nouveaux produits)"]},
    impactEnv: {q: ["Comment le projet protège-t-il l'eau, les sols, les arbres ou l'énergie ?", "Quels sont les effets négatifs possibles, et que ferez-vous pour les limiter ?"]},
    impactSocEco: {q: ["Combien d'emplois seront créés ?", "Quels effets sur les revenus, la compétitivité et les nouveaux marchés ?"]},
    genreInclusion: {q: ["Quelle est la place des femmes, des jeunes et des personnes vulnérables ?"]},
    calendrier: {
      q: ["Quand ferez-vous chaque activité ? Écrivez une activité par ligne, avec des points-virgules : activité ; début ; fin ; responsable.",
        "Pensez aux travaux, aux achats d'équipements, d'intrants ou d'animaux, à la production, à la vente, à la formation et à la comptabilité."],
      ex: "Achat des équipements ; mars 2027 ; avril 2027 ; le gérant"
    },
    suiviEval: {q: ["Comment saurez-vous si le projet avance bien ?"], ex: "Cahier de ventes, fiche de stock, visite chaque mois."},
    durabilite: {q: ["Qui vous accompagnera après le financement ? Comment l'activité va-t-elle continuer ?", "D'autres personnes pourront-elles en profiter ? Comment ferez-vous connaître le projet ?"]},
    capacite: {q: ["Avez-vous déjà géré un projet, un crédit ou une subvention ? Lequel, quel montant, quel résultat ?", "Qui tient les comptes ?"]},
    cadreSuivi: {
      q: ["Quels résultats allez-vous mesurer ? Écrivez un résultat par ligne, avec des points-virgules : résultat ; indicateur et unité ; aujourd'hui ; prévu (année 1, année 2) ; preuve."],
      ex: "Plus de stock ; tonnes par an ; 10 ; 30 puis 50 ; fiche de stock"
    },
    methode: {q: ["Quel produit et quel marché avez-vous étudiés ?", "Comment avez-vous eu vos informations ? (discussions avec des clients, visites de marchés, documents)"]},
    approche: {q: ["Comment se porte ce marché dans votre zone ? Est-ce qu'il grandit ?", "D'où viennent vos informations ?"]},
    demandeCar: {q: ["Les clients achètent-ils plus ou moins qu'avant ?", "Quels sont les bons et les mauvais mois ?", "Qui peut vous envoyer des clients ?"]},
    environnement: {q: ["Quelles lois, autorisations, aides, technologies ou décisions de l'État peuvent aider ou gêner votre activité ?"]},
    emplois: {
      q: ["Combien d'emplois permanents et saisonniers avez-vous aujourd'hui, et combien avec le projet ? Dont combien de femmes et de jeunes ?"],
      ex: "Permanents : 2 aujourd'hui, 5 avec le projet, dont 2 femmes et 3 jeunes."
    },
    segments: {q: ["Quels clients visez-vous en premier, et pourquoi ?"]},
    identite: {q: ["Avez-vous un nom de marque, un logo ou un message ? Sinon, laissez vide.", "Pourquoi vos choix de clients, de produits, de prix et de vente vont-ils bien ensemble ?"]},
    mix: {
      q: ["Que proposez-vous à chaque type de client ? Écrivez un type de client par ligne, avec des points-virgules : client ; produit ; prix ; lieu de vente ; communication."],
      ex: "Grossistes ; sac de 25 kg ; 6 000 FCFA ; au magasin ; téléphone"
    },
    planMkt: {
      q: ["Que ferez-vous pour vendre ? Écrivez une action par ligne, avec des points-virgules : action ; mois prévus ; coût en FCFA."],
      ex: "Affiches au marché ; septembre ; 50 000"
    },
    moyensMkt: {q: ["Quels moyens et quels partenaires pour ces actions ?"]},
    fournisseurs: {q: ["Chez qui achetez-vous ? Écrivez une ligne par fournisseur : ce qu'il fournit, prix ou tarif, conditions de paiement, devis (oui ou non)."]},
    r_env: risque("climat, lois, crise"), s_env: parade,
    r_mar: risque("prix, clients, concurrence"), s_mar: parade,
    r_out: risque("panne, matériel, informatique"), s_out: parade,
    r_pers: risque("maladie, départ, accident"), s_pers: parade,
    r_tiers: risque("fournisseurs, clients qui ne paient pas, banque"), s_tiers: parade,
    r_autre: risque("vol, incendie, maladies des plantes ou des animaux"), s_autre: parade,
    resume: {q: ["Remplissez cette case en dernier.", "Quelles activités ferez-vous avec le financement, et quels résultats attendez-vous ?"]},
    demande: {
      q: ["Quel montant demandez-vous au FSRP, et pour payer quoi ?",
        "Avez-vous d'autres dépenses pour le projet ? Intrants et semences, formation, conseil et études, visites et déplacements, frais administratifs : quantité, prix unitaire, montant.",
        "Avez-vous des crédits, en cours ou prévus ? Montant, banque, taux, durée, paiement par mois.",
        "Écrivez l'apport, la subvention et le crédit dans la partie Plan financier. Leur total doit être égal au coût total."]
    }
  });

  window.BP_GUIDES = {
    tpe: {
      nom: "TPE",
      regle: "Oui, si votre projet coûte 5,7 millions FCFA ou moins et si les ventes de votre entreprise ne dépassent pas 100 millions FCFA par an. Sinon, choisissez « sous-projet de moyenne ou grande taille » dans la case Format ci-dessous : vos réponses sont gardées.",
      how, f: tpe
    },
    pme: {
      nom: "PME",
      regle: "Oui, si votre projet coûte plus de 5,7 millions FCFA, ou si les ventes de votre entreprise dépassent 100 millions FCFA par an. Sinon, choisissez « sous-projet de petite taille » dans la case Format ci-dessous : vos réponses sont gardées. Si votre projet coûte plus de 28,5 millions FCFA, dites-le à l'équipe avant de remplir.",
      how, f: pme
    }
  };
})();
