# État Civil — Système de Gestion des Pièces

Application complète de gestion des actes d'état civil (naissances, mariages, décès), des demandes de copies/extraits, et des délivrances. Développée en **React (frontend)** + **Node.js / Express (backend)**.

## 📁 Structure du projet

```
etat-civil/
├── frontend/          # Application React (Vite)
└── backend/           # API REST Node.js / Express
```

## 🚀 Démarrage rapide

### 1. Backend

```bash
cd backend
npm install
npm start
```
Le serveur démarre sur **http://localhost:5000**. Une base de données JSON de démonstration (`db/data.json`) est générée automatiquement au premier lancement.

### 2. Frontend

Dans un second terminal :
```bash
cd frontend
npm install
npm run dev
```
L'application est accessible sur **http://localhost:5173**.

### 3. Connexion

Utilisez le compte de démonstration :
- **Email** : `admin@etatcivil.ci`
- **Mot de passe** : `admin123`

D'autres comptes de test sont disponibles (voir `backend/db/seed.js`) :
- `amara.koffi@etatcivil.ci` / `officier123` (Officier)
- `marie.martin@etatcivil.ci` / `agent123` (Agent)

## 🧩 Fonctionnalités

- **Dashboard** : statistiques clés, graphique d'évolution mensuelle, activités récentes
- **Registres** : gestion des actes de Naissances, Mariages, Décès (création, recherche, filtres, pagination)
- **Demandes** : gestion des demandes de copies/extraits avec panneau de détail et suivi du traitement (timeline), validation/rejet
- **Délivrances** : suivi des documents délivrés aux usagers
- **Archives** : vue consolidée de tous les actes enregistrés
- **Statistiques** : graphiques de répartition (type d'acte, statut, commune)
- **Utilisateurs** : gestion des comptes (création, activation/désactivation, suppression)
- **Rôles & Permissions configurables** : matrice rôle × module × action (Voir / Créer / Modifier / Supprimer / Exporter / Imprimer / Valider), modifiable en direct depuis Paramètres → Rôles & Permissions. 4 rôles par défaut : Administrateur (accès total), Officier (gestion + validation, pas de suppression), Agent (saisie/consultation), Superviseur (lecture + export uniquement). Le frontend masque automatiquement les menus et actions non autorisés ; le backend applique la même règle sur chaque route (double vérification).
- **Exports CSV et Excel** : chaque registre (Naissances, Mariages, Décès, Demandes, Délivrances) propose un export téléchargeable au choix de l'utilisateur, généré à la demande côté serveur avec les filtres actifs (recherche, statut). Les fichiers Excel sont mis en forme (en-tête coloré, largeurs de colonnes).
- **Impression d'actes officiels** : génération à la volée d'un PDF A4 pour chaque acte (naissance, mariage, décès), avec en-tête institutionnel (République, ministère, direction de l'état civil), cadre de sécurité doré, filigrane "Copie officielle", sections structurées et zone de signature/cachet. Le PDF s'ouvre dans un nouvel onglet avec la boîte de dialogue d'impression du navigateur.
- **Paramètres** : configuration générale, sécurité, gestion des rôles, et consultation des retours utilisateurs (feedback)
- **Feedback utilisateur** : bouton accessible depuis toutes les pages permettant de signaler un bug, faire une suggestion, ou laisser un avis noté (étoiles), consultable ensuite par l'administrateur dans Paramètres

## 🔐 Comptes de démonstration par rôle

| Rôle | Email | Mot de passe | Permissions par défaut |
|---|---|---|---|
| Administrateur | admin@etatcivil.ci | admin123 | Accès total à tous les modules |
| Officier | amara.koffi@etatcivil.ci | officier123 | Voir/créer/modifier/exporter/imprimer/valider (pas de suppression, pas de gestion utilisateurs) |
| Agent | marie.martin@etatcivil.ci | agent123 | Saisie et consultation des registres, export et impression, pas de validation ni suppression |
| Superviseur | paul.kouassi@etatcivil.ci | sup123 | Lecture, export et impression uniquement (compte désactivé par défaut dans les données de démo) |

La matrice complète est modifiable par un Administrateur dans **Paramètres → Rôles & Permissions**, sans toucher au code.

## 🛠️ Stack technique

**Frontend** : React 19, React Router, Recharts (graphiques), Lucide React (icônes), Axios

**Backend** : Express, JWT (authentification), bcryptjs (hash des mots de passe), middleware de permissions par rôle, ExcelJS (génération des exports .xlsx), PDFKit (génération des PDF d'actes officiels), stockage JSON fichier (facilement remplaçable par une vraie base de données — voir section suivante)

## 🔄 Passer à une vraie base de données

Le backend utilise actuellement un fichier JSON (`backend/db/data.json`) comme base de données, pour simplifier la mise en route sans dépendances natives. Pour la production, il est recommandé de migrer vers PostgreSQL ou MySQL :

1. Remplacer `backend/db/db.js` (fonctions `read()`/`write()`) par un client SQL (ex: `pg`, `mysql2`, ou un ORM comme Prisma/Sequelize)
2. Adapter les routes dans `backend/routes/` pour utiliser des requêtes SQL au lieu de manipuler le fichier JSON
3. Conserver la même structure de données (voir `backend/db/seed.js` pour le schéma de référence)

## 📝 Notes

- Les maquettes Figma fournies (Dashboard, Registre Naissances, Gestion des Demandes) ont servi de base fidèle au design (couleurs bleu marine `#0f1f3d` / or `#c9a84c`, typographie, mise en page).
- Le projet est structuré pour faciliter l'ajout de nouvelles fonctionnalités (nouveaux registres, rôles, permissions, etc.)
