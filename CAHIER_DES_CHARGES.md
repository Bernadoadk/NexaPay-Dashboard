# Cahier des charges - NexaPay Dashboard interne

## 1. Vision generale

Le NexaPay Dashboard est l'espace interne de pilotage de NexaPay. Il ne s'agit pas du dashboard utilise par les marchands, mais d'une application separee pour l'equipe NexaPay afin de superviser la plateforme, analyser l'activite, gerer les utilisateurs, les plans, les credits IA, les paiements, les alertes, les employes internes et les permissions.

L'application doit etre construite dans :

```text
C:\Users\Bernado ADIKPETO\Desktop\my_project\NexaPay-Dashboard
```

Le dashboard doit etre un vrai outil d'entreprise, structure en plusieurs pages, avec une navigation claire, des workflows complets et des permissions adaptees a chaque role. Il ne doit pas etre pense comme une page unique.

## 2. Objectifs metier

Le dashboard doit permettre a NexaPay de :

- voir l'etat global de l'activite NexaPay ;
- suivre les inscriptions, les utilisateurs actifs et les pays d'origine ;
- connaitre les pays des clients finaux des utilisateurs ;
- suivre les devis crees, envoyes, payes, annules ou en retard ;
- mesurer le volume financier genere par les utilisateurs ;
- mesurer le revenu reel genere pour NexaPay ;
- suivre les plans Free, Pro et Business ;
- gerer les acces promotionnels ou gratuits temporaires ;
- gerer les credits IA ;
- suivre les paiements, reversements, commissions et erreurs FedaPay ;
- identifier les comptes problematiques ou suspects ;
- envoyer des alertes et emails depuis le dashboard ;
- bloquer, suspendre, reactiver ou supprimer un compte ;
- ajouter des employes internes ;
- attribuer des roles et permissions ;
- consulter un journal d'audit complet de toutes les actions internes.

## 3. Principes produit

### 3.1 Pas de segmentation V1/V2

Le cahier de charges decrit le perimetre complet cible. L'implementation doit viser l'ensemble des fonctionnalites decrites, sans repousser volontairement une partie essentielle a une version future oubliee.

### 3.2 Separation entre dashboard interne et app marchande

Le dashboard interne est une application distincte. Il peut lire et administrer les donnees de l'application NexaPay principale, mais son authentification, ses roles et ses pages sont propres a l'equipe NexaPay.

### 3.3 Source de verite

Les donnees metier restent celles de l'application principale NexaPay :

- utilisateurs ;
- clients ;
- devis ;
- paiements ;
- plans ;
- credits IA ;
- boutiques ;
- commandes ;
- reversements ;
- activite produit.

Le dashboard interne doit utiliser des APIs ou connexions backend securisees pour consulter et modifier ces donnees.

### 3.4 Traçabilite obligatoire

Toute action sensible doit etre journalisee :

- creation d'employe ;
- changement de role ;
- modification d'abonnement ;
- ajout de credits IA ;
- blocage/suspension/reactivation ;
- suppression ;
- envoi d'email ;
- modification de configuration systeme ;
- consultation de donnees sensibles si necessaire.

## 4. Identite visuelle et UI/UX

Le dashboard doit suivre la meme direction visuelle que l'application NexaPay existante.

### 4.1 Style general

- Interface dashboard dense mais lisible.
- Palette coherente avec NexaPay :
  - primary : vert NexaPay proche de `#0F8F65` ;
  - texte sombre : `#14201C` ;
  - fond doux : `#FAFAF7` ;
  - surfaces blanches ;
  - bordures legeres ;
  - danger : rouge doux ;
  - warning : orange/ambre ;
  - info : bleu.
- Design professionnel, financier, operationnel.
- Pas de landing page.
- Pas de gros hero marketing.
- Pas d'ornements inutiles.
- Pas de palettes trop chargees.
- Les pages doivent privilegier les donnees, les filtres, les tableaux, les fiches detaillees et les actions rapides.

### 4.2 Layout principal

Le dashboard doit avoir :

- une sidebar fixe desktop ;
- un topbar avec recherche globale, profil, notifications et actions rapides ;
- une navigation mobile adaptee si necessaire ;
- des pages scrollees avec containers coherents ;
- des tableaux denses avec filtres ;
- des fiches detaillees par utilisateur, paiement, commande, employe ;
- des modales ou drawers pour les actions contextuelles.

### 4.3 Composants UI attendus

- Boutons avec icones lucide ;
- badges de statut ;
- cartes KPI ;
- tableaux filtrables ;
- date ranges ;
- selects ;
- combobox/search ;
- drawers detail ;
- modales de confirmation ;
- timeline d'activite ;
- onglets ;
- menus d'action ;
- charts ;
- empty states utiles ;
- loaders et skeletons ;
- toasts de feedback ;
- formulaires avec validation claire.

### 4.4 Experience utilisateur

L'UX doit etre orientee "operation rapide" :

- retrouver un utilisateur en quelques secondes ;
- comprendre son etat en un coup d'oeil ;
- voir l'historique complet avant une action sensible ;
- confirmer les actions dangereuses ;
- expliquer chaque statut ;
- eviter les ecrans ambigus ;
- proposer des filtres persistants ;
- afficher les montants avec devise ;
- afficher les pays avec nom + indicatif ;
- afficher le role et les permissions de l'employe connecte.

## 5. Authentification interne

### 5.1 Owner systeme

Le Owner est l'utilisateur interne principal. Il n'est pas cree depuis l'interface comme un employe ordinaire.

Il est defini par variables d'environnement :

```env
OWNER_EMAIL=owner@nexapay.app
OWNER_NAME=NexaPay Owner
OWNER_PASSWORD_HASH=...
OWNER_MFA_REQUIRED=true
```

Recommandation : stocker un hash de mot de passe, pas un mot de passe clair.

### 5.2 Connexion

La page de connexion doit contenir :

- email ;
- mot de passe ;
- option MFA/OTP si active ;
- message d'erreur discret ;
- lien mot de passe oublie pour les employes internes ;
- detection de compte desactive ;
- journalisation des tentatives.

### 5.3 Sessions

- Sessions securisees par JWT httpOnly cookie ou session server-side.
- Expiration automatique.
- Refresh securise.
- Deconnexion manuelle.
- Deconnexion forcee par Owner/Admin.
- Protection contre brute force.
- Journalisation login/logout/echec.

### 5.4 MFA

MFA recommande pour :

- Owner ;
- Admin ;
- Finance ;
- Risk/Compliance ;
- TechOps.

MFA possible :

- code email ;
- application authenticator ;
- passkey plus tard si besoin.

## 6. Roles internes

## 6.1 Roles principaux

### OWNER

Acces total. C'est le proprietaire du dashboard interne.

Peut :

- tout voir ;
- tout modifier ;
- creer des employes ;
- attribuer roles et permissions ;
- changer plans et credits ;
- bloquer/supprimer utilisateurs ;
- gerer les parametres systeme ;
- consulter audit logs ;
- exporter donnees ;
- gerer integrations.

Restrictions :

- aucune restriction fonctionnelle, mais toutes ses actions sensibles sont auditees.

### ADMIN

Administrateur operationnel.

Peut :

- gerer utilisateurs ;
- consulter details utilisateurs ;
- modifier plans selon permissions ;
- ajouter credits si autorise ;
- envoyer alertes/emails ;
- suspendre/reactiver comptes ;
- consulter analytics ;
- consulter paiements en lecture ;
- gerer support.

Ne peut pas :

- supprimer le Owner ;
- modifier les variables systeme critiques ;
- changer son propre role ;
- creer un autre Owner ;
- supprimer definitivement sans permission explicite.

### FINANCE

Role comptable/financier.

Peut :

- voir revenus NexaPay ;
- voir commissions ;
- voir paiements FedaPay ;
- voir reversements ;
- voir plans et transactions ;
- exporter donnees financieres ;
- suivre credit payments ;
- suivre plan payments ;
- voir erreurs de paiement.

Ne peut pas :

- modifier les roles ;
- supprimer utilisateurs ;
- bloquer un compte sauf signalement ;
- envoyer campagne marketing ;
- modifier configuration technique.

### SUPPORT

Role service client.

Peut :

- rechercher utilisateurs ;
- consulter fiche utilisateur limitee ;
- voir statut compte, plan, dernieres actions ;
- voir devis et erreurs visibles pour aider ;
- envoyer emails support ;
- ajouter notes internes ;
- creer tickets ;
- suspendre temporairement si permission accordee ;
- demander escalation a Admin/Risk.

Ne peut pas :

- voir tous les revenus globaux ;
- modifier credits IA sans autorisation ;
- supprimer compte ;
- changer role employe ;
- modifier integrations.

### MARKETING

Role croissance, communication et campagnes.

Peut :

- voir statistiques d'acquisition ;
- voir pays, plans, activite globale ;
- segmenter utilisateurs ;
- creer campagnes ;
- proposer/offrir acces promo selon permissions ;
- identifier createurs de contenu ;
- suivre conversions Free vers Pro/Business ;
- envoyer emails marketing si autorise.

Ne peut pas :

- bloquer/supprimer compte ;
- voir details financiers sensibles utilisateur par utilisateur sauf indicateurs agregees ;
- modifier roles internes ;
- acceder aux logs techniques sensibles.

### RISK_COMPLIANCE

Role conformite, moderation, risques.

Peut :

- voir comptes suspects ;
- consulter activites sensibles ;
- bloquer/suspendre/reactiver selon politique ;
- consulter audit logs ;
- envoyer avertissements ;
- documenter raison de blocage ;
- suivre suppression compte ;
- voir signaux de fraude ou usage abusif.

Ne peut pas :

- modifier les plans pour raisons commerciales ;
- ajouter credits promo ;
- modifier design/config produit.

### TECHOPS

Role technique et operations systeme.

Peut :

- voir etat API ;
- voir webhooks FedaPay ;
- voir erreurs backend ;
- voir jobs de sync ;
- relancer synchronisations ;
- consulter logs techniques ;
- consulter configuration integrations ;
- activer/desactiver maintenance si autorise.

Ne peut pas :

- modifier les plans commerciaux ;
- supprimer utilisateurs ;
- envoyer emails marketing ;
- acceder aux donnees financieres detaillees sauf necessaires au debug et auditees.

### VIEWER

Lecture seule.

Peut :

- voir overview ;
- voir analytics agregees ;
- consulter certaines listes en lecture ;
- exporter uniquement si permission accordee.

Ne peut pas :

- modifier ;
- envoyer ;
- bloquer ;
- supprimer ;
- attribuer role ;
- changer plan.

## 6.2 Permissions atomiques

Les roles doivent etre composes de permissions fines :

```text
users.read
users.create
users.update
users.suspend
users.block
users.delete
users.restore
users.export

plans.read
plans.change
plans.grant_trial
plans.revoke_trial

credits.read
credits.grant
credits.revoke

payments.read
payments.export
payments.retry_sync
payments.view_failures

analytics.read
analytics.export

messages.read
messages.send_email
messages.send_alert
messages.templates_manage

employees.read
employees.create
employees.update
employees.disable
employees.roles_manage

audit.read
audit.export

system.read
system.update
system.integrations_manage
system.maintenance_manage
```

## 6.3 Matrice d'acces

| Module | Owner | Admin | Finance | Support | Marketing | Risk | TechOps | Viewer |
|---|---|---|---|---|---|---|---|---|
| Overview | complet | complet | finance | support | marketing | risque | technique | lecture |
| Utilisateurs | complet | complet | lecture finance | lecture support | segments | complet risque | lecture debug | lecture limitee |
| Fiche utilisateur | complet | complet | finance | support | activite limitee | complet risque | debug limite | lecture limitee |
| Plans | complet | modifier | lecture | lecture | promo si permis | lecture | lecture | lecture |
| Credits IA | complet | modifier | lecture | demande | promo si permis | lecture | debug | lecture |
| Paiements | complet | lecture | complet | etat limite | agrege | risque | debug | agrege |
| Emails/Alertes | complet | complet | finance | support | marketing | compliance | systeme | aucun |
| Employes | complet | lecture/admin limite | aucun | aucun | aucun | aucun | aucun | aucun |
| Audit logs | complet | lecture | finance | aucun | aucun | complet | technique | aucun |
| Systeme | complet | lecture limitee | aucun | aucun | aucun | lecture risque | complet technique | aucun |

## 7. Structure de navigation

### 7.1 Sidebar principale

Sections recommandees :

```text
Accueil
Utilisateurs
Plans & Credits
Paiements
Boutiques & Commandes
Analytics
Messages & Alertes
Risques & Conformite
Employes & Roles
Audit Logs
Systeme
Parametres
```

La navigation doit masquer automatiquement les pages non autorisees selon le role.

### 7.2 Recherche globale

Recherche dans :

- utilisateurs ;
- emails ;
- telephones ;
- pays ;
- clients ;
- devis ;
- commandes boutique ;
- transactions ;
- employes ;
- audit logs.

Resultats groupés par type.

## 8. Pages et fonctionnalites detaillees

## 8.1 Page Connexion

Fonctions :

- login email/mot de passe ;
- MFA si requis ;
- detection Owner via env ;
- erreurs claires ;
- protection brute force ;
- audit login.

Etats :

- compte inexistant ;
- mot de passe incorrect ;
- compte desactive ;
- MFA requis ;
- session expiree ;
- acces refuse.

## 8.2 Page Accueil / Overview

Objectif : donner en 30 secondes l'etat de NexaPay.

KPI :

- utilisateurs totaux ;
- nouveaux utilisateurs aujourd'hui/semaine/mois ;
- utilisateurs actifs ;
- taux activation ;
- devis crees ;
- devis payes ;
- montant total genere par les utilisateurs ;
- revenu NexaPay ;
- commissions ;
- plans Free/Pro/Business ;
- credits IA utilises ;
- credits IA achetes ;
- boutiques actives ;
- commandes boutique ;
- paiements en erreur ;
- comptes suspendus.

Graphiques :

- evolution inscriptions ;
- evolution revenu NexaPay ;
- volume de devis ;
- repartition par pays ;
- repartition par plan ;
- conversion Free -> Pro/Business ;
- activite par fonctionnalite.

Widgets :

- utilisateurs recents ;
- paiements recents ;
- alertes systeme ;
- erreurs FedaPay ;
- comptes a risque ;
- campagnes actives.

Filtres :

- date range ;
- pays ;
- plan ;
- canal d'acquisition si disponible ;
- type utilisateur.

## 8.3 Page Utilisateurs

Table principale :

- nom ;
- entreprise ;
- email ;
- telephone ;
- pays ;
- plan ;
- statut ;
- date inscription ;
- derniere activite ;
- nombre clients ;
- nombre devis ;
- montant genere ;
- revenu NexaPay ;
- credits IA restants ;
- boutique active ;
- actions.

Filtres :

- pays ;
- plan ;
- statut ;
- date inscription ;
- activite ;
- volume genere ;
- credits faibles ;
- boutique active/inactive ;
- email verifie/non verifie.

Actions rapides :

- ouvrir fiche ;
- envoyer email ;
- changer plan ;
- ajouter credits ;
- suspendre ;
- bloquer ;
- reactiver ;
- supprimer ;
- ajouter note interne.

## 8.4 Fiche utilisateur

Onglets :

```text
Resume
Profil
Activite
Clients
Devis
Paiements
Boutique
Plans & Credits
Messages
Notes internes
Audit
```

### Resume

- identite ;
- pays ;
- statut ;
- plan actuel ;
- date expiration plan ;
- credits IA ;
- montant total facture ;
- revenu NexaPay estime ;
- dernier login ;
- score d'activite ;
- alertes actives.

### Profil

- nom ;
- entreprise ;
- email ;
- telephone ;
- pays ;
- IFU/RCCM si disponible ;
- adresse ;
- logo ;
- source inscription ;
- provider auth ;
- email verifie ;
- date creation.

### Activite

- derniers evenements ;
- pages vues ;
- actions recentes ;
- frequence usage ;
- fonctionnalites utilisees ;
- progression adoption.

### Clients

- liste clients de cet utilisateur ;
- pays des clients ;
- telephones ;
- montant facture par client ;
- nombre de devis ;
- dernier devis.

### Devis

- liste devis ;
- statut ;
- montant ;
- client ;
- date creation ;
- date paiement ;
- lien paiement ;
- actions lecture.

### Paiements

- paiements par devis ;
- paiements boutique ;
- commissions ;
- reversements ;
- erreurs ;
- reference FedaPay.

### Boutique

- boutique active ;
- lien public ;
- produits ;
- commandes ;
- statut paiement ;
- revenu boutique ;
- erreurs checkout.

### Plans & Credits

Actions :

- passer en Free/Pro/Business ;
- definir expiration ;
- offrir acces temporaire ;
- ajouter credits IA ;
- retirer credits IA avec justification ;
- voir historique credits ;
- voir historique abonnement.

### Messages

- emails envoyes ;
- alertes internes ;
- templates utilises ;
- statut livraison si disponible.

### Notes internes

- notes support ;
- notes risque ;
- tags internes ;
- prochaine action.

### Audit

- toutes les actions internes effectuees sur ce compte.

## 8.5 Page Creation utilisateur depuis dashboard

Cas d'usage :

- campagne influenceur ;
- testeur ;
- client B2B ;
- partenaire ;
- compte demo ;
- creation manuelle support.

Formulaire :

- nom ;
- entreprise ;
- email ;
- telephone + pays ;
- pays ;
- plan initial ;
- date expiration plan ;
- credits IA initiaux ;
- mot de passe temporaire ou lien invitation ;
- envoyer email d'invitation ;
- note interne ;
- tag campagne.

Regles :

- email unique ;
- telephone normalise ;
- pays obligatoire ;
- audit obligatoire ;
- raison obligatoire si plan payant offert gratuitement.

## 8.6 Page Plans & Credits

Fonctions :

- lister tous les utilisateurs par plan ;
- voir expirations ;
- voir essais gratuits ;
- voir acces offerts ;
- voir credits IA ;
- rechercher utilisateur ;
- ajouter credits ;
- definir credits mensuels ;
- changer plan ;
- annuler privilege ;
- prolonger acces.

Entites :

- PlanGrant ;
- CreditGrant ;
- PromoAccess ;
- CampaignUser.

Champs PlanGrant :

- userId ;
- plan ;
- startAt ;
- endAt ;
- grantedBy ;
- reason ;
- campaignId ;
- autoRevertTo ;
- status.

## 8.7 Page Paiements & Revenus

Objectif : donner a l'equipe finance une vision claire de l'argent.

Sections :

- revenus NexaPay ;
- volume total traite ;
- commissions ;
- plans payes ;
- credits IA achetes ;
- paiements de devis ;
- paiements boutique ;
- reversements utilisateurs ;
- echecs FedaPay ;
- exports.

Table transactions :

- date ;
- utilisateur ;
- pays utilisateur ;
- type ;
- montant brut ;
- commission NexaPay ;
- montant reverse ;
- statut ;
- reference FedaPay ;
- mode ;
- erreur.

Actions :

- ouvrir details ;
- relancer sync ;
- exporter CSV ;
- marquer comme analyse ;
- creer ticket technique.

Important :

NexaPay ne conserve pas l'argent utilisateur. L'interface doit clairement distinguer :

- volume traite pour les utilisateurs ;
- montant reverse aux utilisateurs ;
- commission/revenu NexaPay ;
- paiement plan/credits appartenant a NexaPay.

## 8.8 Page Boutiques & Commandes

Vue globale des boutiques :

- utilisateur ;
- nom boutique ;
- pays ;
- statut ;
- produits ;
- commandes ;
- montant genere ;
- paiements ;
- erreurs ;
- lien public.

Vue commandes :

- numero ;
- boutique ;
- client ;
- pays client ;
- telephone ;
- statut ;
- montant ;
- paiement ;
- date ;
- recu genere.

Actions :

- consulter ;
- relancer sync FedaPay ;
- voir recu ;
- ouvrir fiche utilisateur ;
- signaler anomalie.

## 8.9 Page Analytics

Analytics produit :

- connexions ;
- pages visitees ;
- temps d'activite ;
- devis crees ;
- devis envoyes ;
- devis payes ;
- clients ajoutes ;
- produits ajoutes ;
- boutiques activees ;
- commandes recues ;
- credits IA consommes ;
- generations IA ;
- conversion plan ;
- churn potentiel.

Dimensions :

- pays utilisateur ;
- pays client ;
- plan ;
- date ;
- source acquisition ;
- appareil ;
- fonctionnalite.

Graphiques :

- courbes ;
- barres ;
- heatmap simple ;
- repartition par pays ;
- funnel activation :
  - inscription ;
  - email verifie ;
  - premier client ;
  - premier devis ;
  - premier devis envoye ;
  - premier paiement ;
  - passage Pro/Business.

## 8.10 Page Messages & Alertes

Fonctions :

- envoyer email individuel ;
- envoyer alerte compte ;
- envoyer message groupe selon segment ;
- utiliser template ;
- sauvegarder template ;
- voir historique messages ;
- voir statut envoi ;
- associer message a utilisateur.

Types de messages :

- support ;
- avertissement ;
- suspension ;
- information produit ;
- campagne marketing ;
- renouvellement plan ;
- credits IA ;
- politique/confidentialite.

Workflow email individuel :

1. rechercher utilisateur ;
2. choisir template ou composer ;
3. definir objet ;
4. previsualiser ;
5. confirmer ;
6. envoyer ;
7. journaliser.

Workflow alerte compte :

1. choisir type d'alerte ;
2. expliquer raison ;
3. definir severite ;
4. envoyer ;
5. afficher dans fiche utilisateur ;
6. journaliser.

## 8.11 Page Risques & Conformite

Objectif : securiser l'usage de NexaPay.

Signaux :

- usage abusif IA ;
- activite anormale ;
- email non verifie ;
- trop de devis suspects ;
- plaintes ;
- echecs paiement repetes ;
- informations incoherentes ;
- pays/numero non supporte ;
- tentative fraude.

Actions :

- ajouter tag risque ;
- demander verification ;
- envoyer avertissement ;
- suspendre temporairement ;
- bloquer ;
- reactiver ;
- recommander suppression.

Chaque action doit demander :

- raison ;
- duree si suspension ;
- commentaire interne ;
- notification utilisateur ou non.

## 8.12 Page Employes & Roles

Visible surtout par Owner.

Fonctions :

- lister employes ;
- inviter employe ;
- creer compte employe ;
- assigner role ;
- definir permissions additionnelles ;
- retirer permission ;
- desactiver employe ;
- forcer reset password ;
- forcer MFA ;
- voir derniere connexion ;
- voir actions recentes.

Champs employe :

- nom ;
- email ;
- role ;
- statut ;
- MFA actif ;
- date creation ;
- derniere connexion ;
- cree par ;
- permissions speciales.

Workflow invitation :

1. Owner/Admin autorise saisit email ;
2. choisit role ;
3. choisit permissions speciales ;
4. envoie invitation ;
5. employe cree mot de passe ;
6. MFA configure si requis ;
7. compte actif.

## 8.13 Page Audit Logs

Table :

- date ;
- acteur ;
- role acteur ;
- action ;
- cible ;
- type cible ;
- ancienne valeur ;
- nouvelle valeur ;
- IP ;
- user agent ;
- resultat ;
- raison.

Filtres :

- date ;
- acteur ;
- role ;
- action ;
- cible ;
- gravite ;
- resultat.

Actions :

- ouvrir detail ;
- exporter ;
- marquer pour revue ;
- lier a ticket.

## 8.14 Page Systeme

Visible Owner/TechOps.

Sections :

- etat API ;
- etat DB ;
- FedaPay ;
- Cloudinary ;
- emails ;
- jobs ;
- webhooks ;
- variables publiques ;
- maintenance ;
- erreurs recentes.

Actions :

- relancer sync ;
- tester webhook ;
- tester email ;
- activer maintenance ;
- desactiver maintenance ;
- voir logs techniques ;
- exporter rapport systeme.

## 8.15 Page Parametres

Pour l'employe connecte :

- profil ;
- mot de passe ;
- MFA ;
- preferences ;
- theme ;
- langue ;
- notifications ;
- sessions actives.

## 9. Workflows principaux

## 9.1 Owner se connecte

1. Owner ouvre dashboard.
2. Saisit email/password.
3. MFA si active.
4. Arrive sur Overview.
5. Voit alertes prioritaires.
6. Peut gerer employes ou utilisateurs.

## 9.2 Owner ajoute un employe

1. Ouvrir Employes & Roles.
2. Cliquer "Inviter".
3. Saisir email, nom, role.
4. Definir permissions speciales.
5. Confirmer.
6. Email invitation envoye.
7. Audit log cree.

## 9.3 Employe se connecte selon role

1. Employe se connecte.
2. Le backend charge role + permissions.
3. Sidebar affiche uniquement les modules autorises.
4. Les actions interdites n'apparaissent pas.
5. Toute tentative directe via URL/API est refusee.

## 9.4 Owner cree un compte utilisateur promo

1. Ouvrir Utilisateurs.
2. Cliquer "Ajouter utilisateur".
3. Saisir identite.
4. Choisir pays et telephone.
5. Choisir plan Pro/Business.
6. Definir duree gratuite.
7. Ajouter credits IA si besoin.
8. Ajouter raison/campagne.
9. Creer compte.
10. Envoyer email d'invitation.
11. Audit log cree.

## 9.5 Admin change le plan d'un utilisateur

1. Ouvrir fiche utilisateur.
2. Aller dans Plans & Credits.
3. Choisir nouveau plan.
4. Definir date expiration.
5. Saisir justification.
6. Confirmer.
7. Mettre a jour utilisateur.
8. Ajouter entree historique.
9. Audit log cree.

## 9.6 Support envoie une alerte

1. Ouvrir fiche utilisateur.
2. Aller dans Messages.
3. Choisir template.
4. Modifier le message.
5. Previsualiser.
6. Envoyer.
7. Historique message mis a jour.
8. Audit log cree.

## 9.7 Risk bloque un compte

1. Ouvrir fiche utilisateur.
2. Cliquer "Bloquer".
3. Choisir raison.
4. Ajouter commentaire interne.
5. Choisir si email utilisateur envoye.
6. Confirmer.
7. Compte bloque.
8. Sessions utilisateur invalidees.
9. Audit log cree.

## 9.8 Finance exporte les revenus

1. Ouvrir Paiements & Revenus.
2. Choisir periode.
3. Filtrer pays/type.
4. Verifier totaux.
5. Export CSV/XLSX.
6. Audit log cree.

## 9.9 TechOps analyse une erreur FedaPay

1. Ouvrir Systeme ou Paiements.
2. Filtrer erreurs FedaPay.
3. Ouvrir detail transaction.
4. Voir payload, statut, webhook.
5. Relancer sync si autorise.
6. Creer note technique.
7. Audit log cree.

## 10. Donnees a prevoir

## 10.1 Tables internes dashboard

### InternalUser

- id ;
- name ;
- email ;
- passwordHash ;
- role ;
- status ;
- mfaEnabled ;
- lastLoginAt ;
- createdBy ;
- createdAt ;
- updatedAt.

### InternalRole

- id ;
- name ;
- description ;
- permissions ;
- createdAt ;
- updatedAt.

### InternalSession

- id ;
- internalUserId ;
- ip ;
- userAgent ;
- expiresAt ;
- revokedAt ;
- createdAt.

### AuditLog

- id ;
- actorId ;
- actorRole ;
- action ;
- targetType ;
- targetId ;
- beforeJson ;
- afterJson ;
- reason ;
- ip ;
- userAgent ;
- status ;
- createdAt.

### UserAdminNote

- id ;
- userId ;
- authorId ;
- category ;
- note ;
- visibility ;
- createdAt.

### AdminMessage

- id ;
- userId ;
- senderId ;
- channel ;
- subject ;
- body ;
- templateId ;
- status ;
- sentAt ;
- createdAt.

### MessageTemplate

- id ;
- name ;
- category ;
- subject ;
- body ;
- variables ;
- createdBy ;
- updatedAt.

### PlanGrant

- id ;
- userId ;
- plan ;
- startAt ;
- endAt ;
- autoRevertTo ;
- reason ;
- campaignId ;
- grantedBy ;
- status ;
- createdAt.

### CreditGrant

- id ;
- userId ;
- amount ;
- reason ;
- campaignId ;
- grantedBy ;
- createdAt.

### Campaign

- id ;
- name ;
- type ;
- description ;
- startAt ;
- endAt ;
- ownerId ;
- status ;
- createdAt.

### ProductEvent

- id ;
- userId ;
- eventName ;
- path ;
- metadata ;
- country ;
- userAgent ;
- ip ;
- createdAt.

## 10.2 Donnees existantes a exploiter

Depuis NexaPay principal :

- User ;
- Client ;
- Quote ;
- Payment ;
- Store ;
- StoreOrder ;
- StorePayment ;
- CreditTransaction ;
- PlanPayment ;
- CreditPayment.

## 11. Statuts

### 11.1 Statuts utilisateur

```text
ACTIVE
EMAIL_PENDING
SUSPENDED
BLOCKED
DELETED
PROMO_ACTIVE
TRIAL_EXPIRED
```

### 11.2 Statuts employe

```text
INVITED
ACTIVE
DISABLED
LOCKED
```

### 11.3 Statuts message

```text
DRAFT
QUEUED
SENT
FAILED
OPENED
```

### 11.4 Statuts grant

```text
ACTIVE
EXPIRED
REVOKED
SCHEDULED
```

## 12. Securite et conformite

### 12.1 Acces backend

Chaque route API interne doit verifier :

- authentification ;
- role ;
- permission ;
- statut employe ;
- MFA si action sensible ;
- audit.

### 12.2 Actions sensibles

Actions qui demandent confirmation :

- bloquer compte ;
- supprimer compte ;
- changer plan ;
- ajouter beaucoup de credits ;
- exporter donnees ;
- modifier role ;
- desactiver employe ;
- activer maintenance.

### 12.3 Protection donnees

- Ne pas afficher inutilement les secrets.
- Masquer certains champs sensibles selon role.
- Export limite par permission.
- Logs sans mots de passe ni tokens.
- Audit non modifiable par les roles ordinaires.

## 13. Notifications internes

Notifications dashboard :

- paiement echoue ;
- reversement echoue ;
- pic d'activite ;
- compte suspect ;
- nouvel utilisateur Business ;
- expiration promo proche ;
- webhook FedaPay en erreur ;
- employe invite ;
- export effectue.

## 14. API attendue

Exemples de routes :

```text
POST /internal/auth/login
POST /internal/auth/logout
GET  /internal/auth/me

GET  /internal/overview
GET  /internal/users
POST /internal/users
GET  /internal/users/:id
PATCH /internal/users/:id
POST /internal/users/:id/suspend
POST /internal/users/:id/block
POST /internal/users/:id/reactivate
DELETE /internal/users/:id

POST /internal/users/:id/plan-grants
POST /internal/users/:id/credit-grants
GET  /internal/users/:id/activity
GET  /internal/users/:id/audit
POST /internal/users/:id/messages
POST /internal/users/:id/notes

GET  /internal/payments
GET  /internal/payments/:id
POST /internal/payments/:id/sync

GET  /internal/analytics
GET  /internal/countries

GET  /internal/employees
POST /internal/employees
PATCH /internal/employees/:id
POST /internal/employees/:id/disable

GET  /internal/audit-logs
GET  /internal/system/health
POST /internal/system/test-email
POST /internal/system/sync-fedapay
```

## 15. Evenements analytics a tracker

Evenements :

```text
auth.login
auth.logout
quote.created
quote.sent
quote.paid
client.created
product.created
store.created
store.published
store.order_created
ai.quote_generated
ai.price_suggested
plan.upgraded
credits.purchased
payment.initiated
payment.confirmed
payment.failed
page.viewed
```

Metadata :

- userId ;
- country ;
- plan ;
- path ;
- device ;
- amount ;
- quoteId ;
- storeId ;
- orderId ;
- createdAt.

## 16. Regles UI par role

### OWNER

Voit tout. Actions dangereuses visibles mais confirmees.

### ADMIN

Voit presque tout. Les parametres systeme critiques sont en lecture ou caches.

### FINANCE

Sidebar reduite :

```text
Accueil
Paiements
Plans & Credits
Analytics
Exports
Parametres
```

### SUPPORT

Sidebar :

```text
Accueil
Utilisateurs
Messages
Notes
Parametres
```

### MARKETING

Sidebar :

```text
Accueil
Utilisateurs
Analytics
Campagnes
Messages
Parametres
```

### RISK_COMPLIANCE

Sidebar :

```text
Accueil
Utilisateurs
Risques
Audit Logs
Messages
Parametres
```

### TECHOPS

Sidebar :

```text
Accueil
Systeme
Paiements techniques
Webhooks
Audit Logs
Parametres
```

### VIEWER

Sidebar :

```text
Accueil
Analytics
Utilisateurs lecture
Parametres
```

## 17. Etats d'interface obligatoires

Chaque page doit gerer :

- chargement ;
- erreur ;
- donnees vides ;
- filtres sans resultat ;
- acces refuse ;
- action en cours ;
- succes ;
- echec ;
- confirmation action sensible.

## 18. Exports

Formats :

- CSV ;
- XLSX si possible ;
- PDF rapport si necessaire.

Exports :

- utilisateurs ;
- paiements ;
- revenus ;
- credits IA ;
- activite ;
- audit logs.

Chaque export doit etre audite.

## 19. Coherence avec NexaPay principal

Le dashboard interne doit reprendre :

- logo NexaPay ;
- couleurs principales ;
- badges de statut ;
- police et spacing proches ;
- sidebar/topbar proches ;
- composants Button, Input, Badge, Card equivalents ;
- logique claire des statuts ;
- experience fluide et sobre.

## 20. Criteres d'acceptation globaux

Le dashboard est considere complet quand :

- un Owner peut se connecter depuis les variables d'environnement ;
- le Owner peut creer et gerer des employes ;
- chaque role voit uniquement ses pages/actions ;
- les permissions sont appliquees cote frontend et backend ;
- les utilisateurs NexaPay sont consultables et administrables ;
- les pays utilisateurs et clients sont visibles ;
- les devis, paiements, boutiques, commandes et credits sont visibles ;
- les plans et credits peuvent etre ajustes avec justification ;
- les comptes peuvent etre suspendus, bloques, reactives ou supprimes selon permissions ;
- les emails/alertes peuvent etre envoyes ;
- les analytics produit et financiers sont disponibles ;
- les revenus NexaPay sont distingues du volume traite ;
- toutes les actions sensibles sont auditees ;
- l'UI respecte le style NexaPay ;
- les tableaux sont filtrables et recherchables ;
- les workflows critiques ont confirmations et feedback ;
- le dashboard reste utilisable sur desktop et correct sur mobile/tablette ;
- les builds passent ;
- les routes API sont securisees.

## 21. Ordre logique d'implementation sans decoupage de scope

L'objectif reste d'implementer tout le perimetre. L'ordre technique recommande est :

1. structure projet ;
2. design system NexaPay Dashboard ;
3. authentification interne ;
4. roles et permissions ;
5. layout global ;
6. overview ;
7. utilisateurs ;
8. fiche utilisateur ;
9. plans et credits ;
10. paiements ;
11. boutiques et commandes ;
12. analytics ;
13. messages et alertes ;
14. risques et conformite ;
15. employes et roles ;
16. audit logs ;
17. systeme ;
18. exports ;
19. durcissement securite ;
20. verification UI/UX complete.

Ce n'est pas une separation V1/V2, seulement un ordre d'execution coherent.

Ok!