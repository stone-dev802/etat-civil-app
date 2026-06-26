const LABELS = {
  valide: 'Validé',
  en_cours: 'En cours',
  en_attente: 'En attente',
  rejete: 'Rejeté',
  livre: 'Livré',
  actif: 'Actif',
  inactif: 'Inactif',
};

export default function Badge({ statut }) {
  const cls = statut === 'inactif' ? 'badge-rejete' : statut === 'actif' ? 'badge-valide' : `badge-${statut}`;
  return <span className={`badge ${cls}`}>{LABELS[statut] || statut}</span>;
}
