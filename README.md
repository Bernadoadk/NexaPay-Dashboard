# NexaPay Dashboard interne

Dashboard interne de gestion NexaPay base sur le cahier de charges.

## Lancer avec les vraies donnees

1. Verifier le fichier `.env` dans ce dossier.
2. Lancer le backend interne :

```powershell
node server.js
```

Le dashboard sera disponible ici :

```text
http://127.0.0.1:4455
```

Le backend lit `DATABASE_URL` cote serveur et sert aussi le frontend statique.

## Variables attendues

```env
DATABASE_URL="postgresql://postgres:postgres4@localhost:5432/devisprobenin"
OWNER_EMAIL=owner@nexapay.app
OWNER_NAME=NexaPay Owner
OWNER_PASSWORD_HASH=...
OWNER_MFA_REQUIRED=true
JWT_SECRET="..."
DASHBOARD_PORT=4455
```

## Generer le hash du mot de passe Owner

```powershell
node server.js --hash-password "ton-mot-de-passe"
```

Copier ensuite la valeur dans `OWNER_PASSWORD_HASH`.

Tant que `OWNER_PASSWORD_HASH=replace-with-secure-hash`, le serveur accepte le mot de passe demo `owner2026` pour permettre le demarrage local.

## Fonctionnalites branchees backend

- Authentification Owner/employes par JWT.
- Lecture des vrais utilisateurs NexaPay depuis PostgreSQL.
- Lecture clients, devis, paiements, boutiques, commandes.
- Tables internes creees automatiquement : employes, audit logs, messages, grants, controles utilisateur.
- Actions API : creer utilisateur, changer plan, ajouter credits, changer statut, envoyer message, creer/modifier employe.
- Frontend connecte a `/api/auth/login` et `/api/bootstrap`.

## Notes production

- Remplacer le hash Owner demo.
- Ajouter `DASHBOARD_PORT` selon environnement.
- Garder `DATABASE_URL` uniquement cote serveur.
- Ajouter SMTP reel pour envoyer les emails, car actuellement les messages sont journalises en base.

## Theme

Le dashboard supporte trois modes :

- Systeme
- Clair
- Sombre

Les logos sont charges depuis `assets/Logo.png` et `assets/Logo-dark.png`. Le favicon vient de `assets/fav.png`.

## SMTP

Les messages envoyes depuis le dashboard utilisent les variables SMTP du `.env`. Le mot de passe SMTP ne doit jamais etre expose cote frontend.

## Deploiement Vercel

Le projet est pret pour Vercel avec `vercel.json`, `api/index.js` et `prisma/schema.prisma`.

Routes propres :
- `/` pour l'accueil
- `/users`, `/plans`, `/payments`, `/stores`, `/analytics`, `/messages`, `/risk`, `/employees`, `/audit`
- `/api/*` pour le backend

Variables a ajouter dans Vercel :
- `DATABASE_URL`
- `OWNER_EMAIL`
- `OWNER_NAME`
- `OWNER_PASSWORD_HASH`
- `OWNER_MFA_REQUIRED`
- `JWT_SECRET`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`

Important : `DATABASE_URL` ne peut pas pointer vers `localhost` sur Vercel. Utiliser une base PostgreSQL accessible en ligne avec SSL.

Commandes Vercel :
- Install Command : `npm install`
- Build Command : `npm run build`
- Output Directory : `public`

Note Vercel : le build cree automatiquement le dossier `public` avec `index.html`, `app.js`, `styles.css` et `assets/`. Ne pas creer ce dossier a la main.

Thank you!!!