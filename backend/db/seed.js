const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const { defaultPermissions } = require('./permissions');

function seedData() {
  const naissances = [
    { id: uuidv4(), numero: '2024-0056', date_naissance: '2024-05-20', nom: 'LEROY', prenom: 'Emma', lieu: 'Abidjan', pere: 'LEROY Jean', mere: 'DIALLO Aïssata', sexe: 'F', statut: 'valide', commune: 'Abidjan', created_at: '2024-05-20T10:30:00Z' },
    { id: uuidv4(), numero: '2024-0055', date_naissance: '2024-05-19', nom: 'KOUADIO', prenom: 'Yao', lieu: 'Yamoussoukro', pere: 'KOUADIO Konian', mere: 'AKA Agjo', sexe: 'M', statut: 'valide', commune: 'Yamoussoukro', created_at: '2024-05-19T09:15:00Z' },
    { id: uuidv4(), numero: '2024-0054', date_naissance: '2024-05-18', nom: 'TRAORÉ', prenom: 'Mariam', lieu: 'Bouaké', pere: 'TRAORÉ Issa', mere: 'OUATTARA Fatou', sexe: 'F', statut: 'en_attente', commune: 'Bouaké', created_at: '2024-05-18T08:00:00Z' },
    { id: uuidv4(), numero: '2024-0053', date_naissance: '2024-05-17', nom: 'N\'GUESSAN', prenom: 'Koffi', lieu: 'Daloa', pere: 'N\'GUESSAN Brou', mere: 'AMANI Clara', sexe: 'M', statut: 'valide', commune: 'Daloa', created_at: '2024-05-17T11:00:00Z' },
    { id: uuidv4(), numero: '2024-0052', date_naissance: '2024-05-16', nom: 'DIABY', prenom: 'Awa', lieu: 'Korhogo', pere: 'DIABY Aboubacar', mere: 'FOFANA Mariame', sexe: 'F', statut: 'en_cours', commune: 'Korhogo', created_at: '2024-05-16T07:45:00Z' },
    { id: uuidv4(), numero: '2024-0051', date_naissance: '2024-05-15', nom: 'BAKAYOKO', prenom: 'Ibrahim', lieu: 'Man', pere: 'BAKAYOKO Fousseyni', mere: 'CAMARA Aminata', sexe: 'M', statut: 'valide', commune: 'Man', created_at: '2024-05-15T14:20:00Z' },
    { id: uuidv4(), numero: '2024-0050', date_naissance: '2024-05-14', nom: 'ZONGO', prenom: 'Salif', lieu: 'San-Pédro', pere: 'ZONGO Adama', mere: 'COULIBALY Rokia', sexe: 'M', statut: 'en_attente', commune: 'San-Pédro', created_at: '2024-05-14T09:30:00Z' },
    { id: uuidv4(), numero: '2024-0049', date_naissance: '2024-05-13', nom: 'KONAN', prenom: 'Émilie', lieu: 'Abidjan', pere: 'KONAN Brice', mere: 'ANOH Else', sexe: 'F', statut: 'valide', commune: 'Abidjan', created_at: '2024-05-13T16:00:00Z' },
    { id: uuidv4(), numero: '2024-0048', date_naissance: '2024-05-12', nom: 'COULIBALY', prenom: 'Moussa', lieu: 'Abidjan', pere: 'COULIBALY Seydou', mere: 'BAMBA Fatoumata', sexe: 'M', statut: 'valide', commune: 'Abidjan', created_at: '2024-05-12T10:00:00Z' },
    { id: uuidv4(), numero: '2024-0047', date_naissance: '2024-05-11', nom: 'YAO', prenom: 'Christelle', lieu: 'Bouaké', pere: 'YAO Kouassi', mere: 'ASSI Marie', sexe: 'F', statut: 'rejete', commune: 'Bouaké', created_at: '2024-05-11T13:30:00Z' },
  ];

  const mariages = [
    { id: uuidv4(), numero: 'M-2024-0089', date_mariage: '2024-05-18', epoux_nom: 'BIYA', epoux_prenom: 'Celestin', epouse_nom: 'ETO\'O', epouse_prenom: 'Marie', lieu: 'Abidjan', commune: 'Abidjan', statut: 'valide', created_at: '2024-05-18T10:00:00Z' },
    { id: uuidv4(), numero: 'M-2024-0088', date_mariage: '2024-05-15', epoux_nom: 'MVONDO', epoux_prenom: 'Jean', epouse_nom: 'NGO', epouse_prenom: 'Berthe', lieu: 'Yaoundé', commune: 'Yaoundé', statut: 'en_attente', created_at: '2024-05-15T14:00:00Z' },
    { id: uuidv4(), numero: 'M-2024-0087', date_mariage: '2024-05-10', epoux_nom: 'KONAN', epoux_prenom: 'Brice', epouse_nom: 'ANOH', epouse_prenom: 'Élise', lieu: 'Abidjan', commune: 'Abidjan', statut: 'valide', created_at: '2024-05-10T09:00:00Z' },
    { id: uuidv4(), numero: 'M-2024-0086', date_mariage: '2024-05-08', epoux_nom: 'OUATTARA', epoux_prenom: 'Ibrahim', epouse_nom: 'DIALLO', epouse_prenom: 'Kadiatou', lieu: 'Yamoussoukro', commune: 'Yamoussoukro', statut: 'en_cours', created_at: '2024-05-08T11:00:00Z' },
    { id: uuidv4(), numero: 'M-2024-0085', date_mariage: '2024-05-05', epoux_nom: 'TOURÉ', epoux_prenom: 'Mamadou', epouse_nom: 'CAMARA', epouse_prenom: 'Aïssatou', lieu: 'Man', commune: 'Man', statut: 'valide', created_at: '2024-05-05T15:30:00Z' },
  ];

  const deces = [
    { id: uuidv4(), numero: 'D-2024-0234', date_deces: '2024-05-20', nom: 'FOUDA', prenom: 'Martine Isabelle', lieu: 'Abidjan', commune: 'Abidjan', age: 67, cause: 'Maladie', statut: 'en_attente', created_at: '2024-05-20T08:00:00Z' },
    { id: uuidv4(), numero: 'D-2024-0233', date_deces: '2024-05-18', nom: 'KOUAME', prenom: 'Alexis', lieu: 'Bouaké', commune: 'Bouaké', age: 54, cause: 'Accident', statut: 'valide', created_at: '2024-05-18T09:15:00Z' },
    { id: uuidv4(), numero: 'D-2024-0232', date_deces: '2024-05-15', nom: 'SISSOKO', prenom: 'Mariam', lieu: 'Daloa', commune: 'Daloa', age: 82, cause: 'Vieillesse', statut: 'valide', created_at: '2024-05-15T10:00:00Z' },
    { id: uuidv4(), numero: 'D-2024-0231', date_deces: '2024-05-12', nom: 'KONE', prenom: 'Souleymane', lieu: 'Abidjan', commune: 'Abidjan', age: 45, cause: 'Maladie', statut: 'rejete', created_at: '2024-05-12T07:30:00Z' },
  ];

  const demandes = [
    { id: uuidv4(), numero: 'DEM-2024-0156', type_document: 'Copie intégrale', type_acte: 'Naissance', statut: 'en_cours', date_reception: '2024-05-20', heure_reception: '09:42', requerant_nom: 'Marie Claire Dupont', requerant_telephone: '+225 07 00 12 34 56', requerant_email: 'marie.dupont@email.com', lien_acte: 'Titulaire', piece_identite: 'CNI — N° CI-0045-2022', titulaire: 'Marie Claire Dupont', date_naissance_titulaire: '12/03/1990', commune_acte: 'Abidjan', numero_acte_ref: '2024-0023', created_at: '2024-05-20T09:42:00Z' },
    { id: uuidv4(), numero: 'DEM-2024-0155', type_document: 'Extrait', type_acte: 'Mariage', statut: 'valide', date_reception: '2024-05-19', heure_reception: '10:15', requerant_nom: 'Jean Paul Martin', requerant_telephone: '+225 05 11 22 33 44', requerant_email: 'jp.martin@email.com', lien_acte: 'Époux', piece_identite: 'CNI — N° CI-0033-2021', titulaire: 'Jean Paul Martin', date_naissance_titulaire: '05/07/1985', commune_acte: 'Yamoussoukro', numero_acte_ref: '2023-0089', created_at: '2024-05-19T10:15:00Z' },
    { id: uuidv4(), numero: 'DEM-2024-0154', type_document: 'Copie intégrale', type_acte: 'Décès', statut: 'en_attente', date_reception: '2024-05-18', heure_reception: '14:30', requerant_nom: 'Lucie Bernard', requerant_telephone: '+225 01 55 66 77 88', requerant_email: 'lucie.bernard@email.com', lien_acte: 'Enfant', piece_identite: 'Passeport — N° A1234567', titulaire: 'Bernard Louis', date_naissance_titulaire: '22/11/1942', commune_acte: 'Bouaké', numero_acte_ref: '2024-0010', created_at: '2024-05-18T14:30:00Z' },
    { id: uuidv4(), numero: 'DEM-2024-0153', type_document: 'Extrait', type_acte: 'Naissance', statut: 'rejete', date_reception: '2024-05-17', heure_reception: '08:00', requerant_nom: 'Thomas Leroy', requerant_telephone: '+225 07 99 88 77 66', requerant_email: 'thomas.leroy@email.com', lien_acte: 'Titulaire', piece_identite: 'CNI — N° CI-0012-2020', titulaire: 'Thomas Leroy', date_naissance_titulaire: '14/08/1995', commune_acte: 'Daloa', numero_acte_ref: '2024-0005', created_at: '2024-05-17T08:00:00Z' },
    { id: uuidv4(), numero: 'DEM-2024-0152', type_document: 'Copie intégrale', type_acte: 'Mariage', statut: 'en_cours', date_reception: '2024-05-16', heure_reception: '11:20', requerant_nom: 'Aminata Koné', requerant_telephone: '+225 05 44 33 22 11', requerant_email: 'aminata.kone@email.com', lien_acte: 'Épouse', piece_identite: 'CNI — N° CI-0078-2023', titulaire: 'Aminata Koné', date_naissance_titulaire: '30/01/1990', commune_acte: 'Abidjan', numero_acte_ref: '2023-0145', created_at: '2024-05-16T11:20:00Z' },
    { id: uuidv4(), numero: 'DEM-2024-0151', type_document: 'Acte numérisé', type_acte: 'Naissance', statut: 'valide', date_reception: '2024-05-15', heure_reception: '09:00', requerant_nom: 'Koffi N\'Guessan', requerant_telephone: '+225 07 11 00 99 88', requerant_email: 'koffi.nguessan@email.com', lien_acte: 'Titulaire', piece_identite: 'CNI — N° CI-0055-2022', titulaire: 'Koffi N\'Guessan', date_naissance_titulaire: '17/05/2024', commune_acte: 'Daloa', numero_acte_ref: '2024-0053', created_at: '2024-05-15T09:00:00Z' },
    { id: uuidv4(), numero: 'DEM-2024-0150', type_document: 'Rectification', type_acte: 'Décès', statut: 'en_attente', date_reception: '2024-05-14', heure_reception: '16:45', requerant_nom: 'Fatoumata Diallo', requerant_telephone: '+225 01 77 88 99 00', requerant_email: 'f.diallo@email.com', lien_acte: 'Conjoint', piece_identite: 'CNI — N° CI-0091-2023', titulaire: 'Diallo Ibrahima', date_naissance_titulaire: '01/01/1955', commune_acte: 'Korhogo', numero_acte_ref: '2024-0232', created_at: '2024-05-14T16:45:00Z' },
  ];

  const delivrances = [
    { id: uuidv4(), numero: 'DEL-2024-0089', demande_numero: 'DEM-2024-0155', type_document: 'Extrait Mariage', requerant: 'Jean Paul Martin', date_delivrance: '2024-05-20', mode: 'Présentiel', statut: 'livre', created_at: '2024-05-20T14:00:00Z' },
    { id: uuidv4(), numero: 'DEL-2024-0088', demande_numero: 'DEM-2024-0151', type_document: 'Acte numérisé Naissance', requerant: 'Koffi N\'Guessan', date_delivrance: '2024-05-19', mode: 'Email', statut: 'livre', created_at: '2024-05-19T11:00:00Z' },
    { id: uuidv4(), numero: 'DEL-2024-0087', demande_numero: 'DEM-2024-0149', type_document: 'Copie intégrale Naissance', requerant: 'Awa Traoré', date_delivrance: '2024-05-18', mode: 'Présentiel', statut: 'en_attente', created_at: '2024-05-18T15:30:00Z' },
  ];

  const utilisateurs = [
    { id: uuidv4(), nom: 'Admin Demo', email: 'admin@etatcivil.ci', role: 'Administrateur', commune: 'Abidjan', statut: 'actif', password: bcrypt.hashSync('admin123', 10), created_at: '2024-01-01T00:00:00Z' },
    { id: uuidv4(), nom: 'Amara Koffi', email: 'amara.koffi@etatcivil.ci', role: 'Officier', commune: 'Abidjan', statut: 'actif', password: bcrypt.hashSync('officier123', 10), created_at: '2024-02-15T00:00:00Z' },
    { id: uuidv4(), nom: 'Marie Martin', email: 'marie.martin@etatcivil.ci', role: 'Agent', commune: 'Yamoussoukro', statut: 'actif', password: bcrypt.hashSync('agent123', 10), created_at: '2024-03-10T00:00:00Z' },
    { id: uuidv4(), nom: 'Paul Kouassi', email: 'paul.kouassi@etatcivil.ci', role: 'Superviseur', commune: 'Bouaké', statut: 'inactif', password: bcrypt.hashSync('sup123', 10), created_at: '2024-04-01T00:00:00Z' },
  ];

  const feedback = [];
  const permissions = defaultPermissions();

  return { naissances, mariages, deces, demandes, delivrances, utilisateurs, feedback, permissions };
}

module.exports = { seedData };
