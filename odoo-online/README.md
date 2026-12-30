# Espace client Cogesto sur Odoo Online 19

## Utilisation

Dans **Espace client → Business plans**, rechercher le projet, le client ou l’adresse de connexion. Le filtre **Document généré** sélectionne les plans pour lesquels le navigateur a produit un fichier et signalé l’export à Odoo. La date de création, le dernier export et la transmission sont distincts. La fiche d’un contact comporte également un bouton **Business plans**.

Dans **Partager le lien**, copier le lien du générateur ou le message proposé. Envoyer le texte par le canal choisi. Le lien commun ne contient aucun identifiant. Le client s’identifie sur **Connexion** ou crée un compte portail Odoo puis accède à ses propres dossiers. Il peut aussi ouvrir **Mes business plans** dans son portail Odoo.

Les conseillers voient les informations de suivi des brouillons actifs et l’historique des exports. Seule une transmission depuis **Suivi du dossier** partage le contenu avec un conseiller. Les réponses du conseiller sont publiées dans le dossier. Les anciens essais enregistrés dans un navigateur ne sont pas importés automatiquement. Un aperçu ou une impression ne crée aucun événement d’export. Le journal ne garantit pas que le destinataire a conservé le fichier.

### Administration sur le site

Les comptes du groupe **Cogesto — Conseiller business plans** voient **Administration** dans l’espace client du site : tous les dossiers, la réponse au client et le statut, la lecture et le téléchargement des plans, les invitations et les modèles. **Gestion des admins** y ajoute ou retire un administrateur parmi les utilisateurs internes d’Odoo, avec un historique (`x_cg_admin_log`). Le dernier administrateur ne peut pas être retiré. Le brouillon d’un client venu sans invitation reste privé jusqu’à la transmission, comme dans Odoo. Les écrans sont dans `scripts/espace-odoo-admin.client.js`. Odoo vérifie le groupe à chaque requête `admin_…`, le site ne fait que cacher le menu aux autres comptes.

## Configuration

Le répertoire contient les modèles manuels, les vues, les actions de site Web et les règles d’accès installés par les API Odoo Online. Aucun module Python sur le serveur ni secret ERP sur Vercel. Les fichiers Python des actions sont évalués par Odoo. Le programme d’installation lit les accès administratifs déjà configurés sur le poste. Les identifiants externes sont regroupés dans `cogesto_online`. La seule attribution initiale du groupe **Cogesto — Conseiller business plans** concerne l’administrateur Cogesto connecté. L’accès des clients est lié à leur session Odoo. Les brouillons sont conservés dans un modèle privé distinct. Le site autorisé est `https://www.cogestoconsulting.com`.

La commande `bun scripts/sync-espace-client.ts` régénère les scripts et référentiels depuis les sources locales. Tester en premier dans la base isolée `cogesto_online_local_20261214` avec le module website, le serveur sur 127.0.0.1:8078 et les tâches planifiées désactivées. Charger `odoo-online/install.py` dans le shell Odoo de cette base depuis la racine du projet. Lancer le site sur 127.0.0.1:3274 avec VITE_COGESTO_LOCAL_ODOO=1. Les comptes de test locaux sont exclus de Git et de Vercel.

Exécuter sous le garde de tâches du Mac avec un seul processus.

```sh
EC_LOCAL_ACCOUNTS=output/online-accounts.json EC_SHOTS_DIR=output/playwright node_modules/.bin/playwright test tests/espace-client.spec.ts --workers=1
```

L’installation en production utilise `python3 -B odoo-online/install.py --apply-cogesto-online`. Elle cible uniquement la base Cogesto. Les appels sont transactionnels individuellement. Les mises à jour réutilisent les identifiants externes pour les vues, actions et référentiels. Les modèles, champs et règles déjà créés sont conservés. Vérifier les actions de session, les menus et les droits avant de publier le site associé.

## Invitations par e-mail et PACTES

Dans **Espace client → Business plans → Partager le lien**, sélectionner un contact ou saisir une adresse unique, puis choisir **Envoyer par e-mail** et confirmer. Les boutons de copie restent disponibles. Depuis une fiche de contact ou de bénéficiaire PACTES, **Inviter au business plan** propose le contact associé. Depuis la fiche d’un business plan, **Partager le lien** propose le titulaire. Vérifier l’adresse affichée à chaque envoi.

Le message reprend l’invitation affichée, avec le lien commun du générateur. Odoo lance l’envoi après validation de la transaction, sans pièce jointe ni copie aux abonnés. Le statut du courriel se consulte dans **Paramètres → Technique → E-mails** avec l’objet « Votre espace Cogesto – Créer ou reprendre votre business plan ». La notification de mise en file ne constitue pas un accusé de réception.

Après transmission par le client, ouvrir le business plan et cliquer sur **Rattacher à PACTES**. Choisir le dossier, contrôler le bénéficiaire et la cohorte puis confirmer **Créer le livrable**. Les dossiers proposés par défaut sont ceux du même contact. Si le client a utilisé un autre compte, **Afficher les autres contacts** exige de documenter la vérification du rapprochement.

Chaque version transmise peut être rattachée une fois. Une nouvelle transmission peut donner lieu à un nouveau rattachement. Le livrable **Business plan** est créé en **Brouillon**, sans validation du dossier ni duplication des pièces privées. Le contenu daté est consultable depuis **Business plan transmis** dans le livrable, **Business plans** dans le dossier ou le bénéficiaire et l’onglet **PACTES** du business plan. Seuls les conseillers habilités disposent des nouvelles actions. Le rapprochement respecte les droits de création de livrables de l’utilisateur.

### Installation de l’extension

Après l’installation du portail, charger `odoo-online/install-sharing.py` dans le shell de la base de recette locale. Cette branche du script crée les données fictives PACTES et réserve la livraison SMTP au serveur local 127.0.0.1:18265. Pendant les tests, utiliser `/usr/bin/python3 odoo-online/sharing/capture_smtp.py` pour recevoir uniquement les invitations de recette. Le test Playwright « Odoo email invitation and manual PACTES dossier linking » couvre la confirmation, l’annulation, la sélection parmi deux dossiers, la consultation en sens inverse et le refus du doublon.

La commande `python3 -B odoo-online/install-sharing.py --apply-cogesto-online` ajoute les métadonnées sur Odoo Online. Elle s’appuie sur les modèles PACTES existants, conserve la configuration SMTP de production et ne déclenche aucun envoi ni aucun rattachement.
