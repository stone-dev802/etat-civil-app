// Définition des modules et actions possibles dans le système.
// Chaque rôle a une permission (true/false) pour chaque (module, action).
// Cette matrice est stockée dans db.permissions et modifiable via l'API.

const MODULES = [
  'dashboard', 'naissances', 'mariages', 'deces',
  'demandes', 'delivrances', 'archives', 'statistiques',
  'utilisateurs', 'parametres'
];

const ACTIONS = ['voir', 'creer', 'modifier', 'supprimer', 'exporter', 'imprimer', 'valider'];

// Matrice par défaut. true = autorisé.
function defaultPermissions() {
  const perms = {};
  const roles = ['Administrateur', 'Officier', 'Agent', 'Superviseur'];

  for (const role of roles) {
    perms[role] = {};
    for (const mod of MODULES) {
      perms[role][mod] = {};
      for (const action of ACTIONS) {
        perms[role][mod][action] = false;
      }
    }
  }

  // --- Administrateur : accès total ---
  for (const mod of MODULES) {
    for (const action of ACTIONS) {
      perms['Administrateur'][mod][action] = true;
    }
  }

  // --- Officier : peut tout voir/créer/modifier/exporter/imprimer/valider, mais ne supprime pas et ne gère pas les utilisateurs ---
  for (const mod of MODULES) {
    perms['Officier'][mod].voir = true;
    perms['Officier'][mod].creer = true;
    perms['Officier'][mod].modifier = true;
    perms['Officier'][mod].exporter = true;
    perms['Officier'][mod].imprimer = true;
    perms['Officier'][mod].valider = true;
    perms['Officier'][mod].supprimer = false;
  }
  perms['Officier'].utilisateurs = { voir: false, creer: false, modifier: false, supprimer: false, exporter: false, imprimer: false, valider: false };
  perms['Officier'].parametres = { voir: true, creer: false, modifier: false, supprimer: false, exporter: false, imprimer: false, valider: false };

  // --- Agent : saisie et consultation uniquement, pas de validation ni suppression ni admin ---
  const agentModules = ['dashboard', 'naissances', 'mariages', 'deces', 'demandes', 'archives'];
  for (const mod of agentModules) {
    perms['Agent'][mod].voir = true;
    perms['Agent'][mod].creer = true;
    perms['Agent'][mod].exporter = true;
    perms['Agent'][mod].imprimer = true;
  }
  perms['Agent'].naissances.modifier = true;
  perms['Agent'].mariages.modifier = true;
  perms['Agent'].deces.modifier = true;

  // --- Superviseur : lecture + export + statistiques étendues, pas de saisie ---
  for (const mod of MODULES) {
    perms['Superviseur'][mod].voir = true;
    perms['Superviseur'][mod].exporter = true;
    perms['Superviseur'][mod].imprimer = true;
  }
  perms['Superviseur'].statistiques.voir = true;
  perms['Superviseur'].utilisateurs.voir = true;

  return perms;
}

module.exports = { MODULES, ACTIONS, defaultPermissions };
