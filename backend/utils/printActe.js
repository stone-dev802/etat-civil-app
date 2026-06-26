const PDFDocument = require('pdfkit');

const NAVY = '#0F1F3D';
const GOLD = '#C9A84C';
const GREY = '#64748B';
const LIGHT_GOLD = '#FDF8EC';

// Dessine un cadre de sécurité (double liseré + motif d'angle) sur toute la page
function drawSecurityFrame(doc) {
  const margin = 24;
  const w = doc.page.width - margin * 2;
  const h = doc.page.height - margin * 2;

  // Double bordure
  doc.save();
  doc.lineWidth(2.2).strokeColor(NAVY).rect(margin, margin, w, h).stroke();
  doc.lineWidth(0.8).strokeColor(GOLD).rect(margin + 7, margin + 7, w - 14, h - 14).stroke();

  // Motifs d'angle (petits carrés dorés)
  const corners = [
    [margin + 7, margin + 7], [margin + w - 7, margin + 7],
    [margin + 7, margin + h - 7], [margin + w - 7, margin + h - 7],
  ];
  corners.forEach(([x, y]) => {
    doc.save();
    doc.translate(x, y).rotate(45);
    doc.rect(-5, -5, 10, 10).fillColor(GOLD).fill();
    doc.restore();
  });
  doc.restore();
}

// Filigrane diagonal répété "CAMEROUN"
function drawWatermark(doc, text) {
  doc.save();
  doc.fillColor('#000000').opacity(0.045);
  doc.font('Helvetica-Bold').fontSize(40);
  const step = 220;
  for (let y = -100; y < doc.page.height + 100; y += step) {
    for (let x = -100; x < doc.page.width + 100; x += step) {
      doc.save();
      doc.translate(x, y).rotate(-35);
      doc.text(text, 0, 0);
      doc.restore();
    }
  }
  doc.opacity(1);
  doc.restore();
}

function drawHeader(doc, institutionName = "RÉPUBLIQUE DU CAMEROUN") {
  const startY = 50;
  // Emblème simplifié (cercle + étoile stylisée) dessiné en vectoriel pour éviter toute dépendance d'image
  const cx = doc.page.width / 2;

  doc.save();

  doc.circle(cx, startY + 20, 18).lineWidth(1.4).strokeColor(GOLD).stroke();
  doc.circle(cx, startY + 20, 14).lineWidth(0.8).strokeColor(NAVY).stroke();

  doc.font('Helvetica-Bold').fontSize(9);

  const text = 'CMR';
  const w = doc.widthOfString(text);

  doc.text(
    text,
    cx - w / 2,
    startY + 16.5,
    { lineBreak: false }
  );

  doc.restore();

  doc.fontSize(13).fillColor(NAVY).font('Helvetica-Bold')
    .text(institutionName.toUpperCase(), 0, startY + 42, { align: 'center', width: doc.page.width });
  doc.fontSize(9).fillColor(GREY).font('Helvetica')
    .text('PAIX - TRAVAIL - PATRIE', 0, startY + 58, { align: 'center', width: doc.page.width });

  doc.moveTo(doc.page.width / 2 - 110, startY + 74)
    .lineTo(doc.page.width / 2 + 110, startY + 74)
    .lineWidth(1).strokeColor(GOLD).stroke();

  doc.fontSize(15).fillColor(NAVY).font('Helvetica-Bold')
    .text('MINISTÈRE DE L\'ADMINISTRATION DU TERRITORIALE', 0, startY + 82, { align: 'center', width: doc.page.width });
  doc.fontSize(11).fillColor(GOLD).font('Helvetica-Bold')
    .text('DIRECTION GÉNÉRALE D\'ÉTAT CIVIL', 0, startY + 100, { align: 'center', width: doc.page.width });

  return startY + 130;
}

function fieldRow(doc, x, y, label, value, labelWidth = 180, totalWidth = 500) {
  doc.fontSize(10).fillColor(GREY).font('Helvetica').text(label, x, y, { width: labelWidth });
  doc.fontSize(10.5).fillColor(NAVY).font('Helvetica-Bold')
    .text(value || '—', x + labelWidth, y, { width: totalWidth - labelWidth });
  return y + 22;
}

function sectionTitle(doc, x, y, text, width = 500) {
  doc.save();
  doc.rect(x, y, width, 22).fillColor(NAVY).fill();
  doc.fontSize(10).fillColor('#FFFFFF').font('Helvetica-Bold')
    .text(text.toUpperCase(), x + 10, y + 6, { width: width - 20 });
  doc.restore();
  return y + 34;
}

function drawFooter(doc, numero) {
  const y = doc.page.height - 90;
  doc.moveTo(70, y).lineTo(doc.page.width - 70, y).lineWidth(0.6).strokeColor('#E2E8F0').stroke();

  doc.fontSize(8).fillColor(GREY).font('Helvetica')
    .text(`Document N° ${numero} — Édité le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, 70, y + 10);
  doc.fontSize(8).fillColor(GREY)
    .text('Ce document est une copie officielle. Toute falsification est punie par la loi.', 70, y + 24);

  // Zone signature/cachet
  doc.fontSize(9).fillColor(NAVY).font('Helvetica-Bold')
    .text("L'Officier d'État Civil", doc.page.width - 220, y + 10, { width: 150, align: 'center' });
  doc.save();
  doc.lineWidth(0.8).strokeColor(GOLD).dash(2, { space: 2 })
    .rect(doc.page.width - 220, y + 26, 150, 45).stroke();
  doc.undash();
  doc.fontSize(7).fillColor(GREY).text('Signature et cachet', doc.page.width - 220, y + 45, { width: 150, align: 'center' });
  doc.restore();
}

// ---- Génère le PDF d'un acte de NAISSANCE ----
function generateNaissancePDF(acte) {
  const doc = new PDFDocument({ size: 'A4', margin: 0 });
  drawWatermark(doc, "CAMEROUN");
  drawSecurityFrame(doc);
  let y = drawHeader(doc);

  doc.fontSize(14).fillColor(GOLD).font('Helvetica-Bold')
    .text('COPIE INTÉGRALE D\'ACTE DE NAISSANCE', 0, y + 10, { align: 'center', width: doc.page.width });
  y += 45;

  const x = 70, width = doc.page.width - 140;
  y = sectionTitle(doc, x, y, 'Référence de l\'acte', width);
  y = fieldRow(doc, x, y, 'Numéro d\'acte', acte.numero);
  y = fieldRow(doc, x, y, 'Commune', acte.commune);
  y = fieldRow(doc, x, y, 'Date d\'enregistrement', formatDate(acte.created_at));
  y += 14;

  y = sectionTitle(doc, x, y, 'Identité du titulaire', width);
  y = fieldRow(doc, x, y, 'Nom', acte.nom);
  y = fieldRow(doc, x, y, 'Prénom(s)', acte.prenom);
  y = fieldRow(doc, x, y, 'Sexe', acte.sexe === 'M' ? 'Masculin' : 'Féminin');
  y = fieldRow(doc, x, y, 'Date de naissance', formatDate(acte.date_naissance));
  y = fieldRow(doc, x, y, 'Lieu de naissance', acte.lieu);
  y += 14;

  y = sectionTitle(doc, x, y, 'Filiation', width);
  y = fieldRow(doc, x, y, 'Nom du père', acte.pere);
  y = fieldRow(doc, x, y, 'Nom de la mère', acte.mere);
  y += 10;

  doc.fontSize(9).fillColor(GREY).font('Helvetica-Oblique')
    .text('Le présent acte est délivré conformément aux registres tenus par le service de l\'état civil et fait foi jusqu\'à preuve du contraire.', x, y, { width, align: 'justify' });

  drawFooter(doc, acte.numero);
  return doc;
}

// ---- Génère le PDF d'un acte de MARIAGE ----
function generateMariagePDF(acte) {
  const doc = new PDFDocument({ size: 'A4', margin: 0 });
  drawWatermark(doc, "CAMEROUN");
  drawSecurityFrame(doc);
  let y = drawHeader(doc);

  doc.fontSize(14).fillColor(GOLD).font('Helvetica-Bold')
    .text('EXTRAIT D\'ACTE DE MARIAGE', 0, y + 10, { align: 'center', width: doc.page.width });
  y += 45;

  const x = 70, width = doc.page.width - 140;
  y = sectionTitle(doc, x, y, 'Référence de l\'acte', width);
  y = fieldRow(doc, x, y, 'Numéro d\'acte', acte.numero);
  y = fieldRow(doc, x, y, 'Commune', acte.commune);
  y = fieldRow(doc, x, y, 'Date du mariage', formatDate(acte.date_mariage));
  y = fieldRow(doc, x, y, 'Lieu', acte.lieu);
  y += 14;

  y = sectionTitle(doc, x, y, 'Époux', width);
  y = fieldRow(doc, x, y, 'Nom', acte.epoux_nom);
  y = fieldRow(doc, x, y, 'Prénom(s)', acte.epoux_prenom);
  y += 10;

  y = sectionTitle(doc, x, y, 'Épouse', width);
  y = fieldRow(doc, x, y, 'Nom', acte.epouse_nom);
  y = fieldRow(doc, x, y, 'Prénom(s)', acte.epouse_prenom);
  y += 14;

  doc.fontSize(9).fillColor(GREY).font('Helvetica-Oblique')
    .text('Le présent extrait est délivré conformément aux registres tenus par le service de l\'état civil et fait foi jusqu\'à preuve du contraire.', x, y, { width, align: 'justify' });

  drawFooter(doc, acte.numero);
  return doc;
}

// ---- Génère le PDF d'un acte de DÉCÈS ----
function generateDecesPDF(acte) {
  const doc = new PDFDocument({ size: 'A4', margin: 0 });
  drawWatermark(doc, "CAMEROUN");
  drawSecurityFrame(doc);
  let y = drawHeader(doc);

  doc.fontSize(14).fillColor(GOLD).font('Helvetica-Bold')
    .text('COPIE INTÉGRALE D\'ACTE DE DÉCÈS', 0, y + 10, { align: 'center', width: doc.page.width });
  y += 45;

  const x = 70, width = doc.page.width - 140;
  y = sectionTitle(doc, x, y, 'Référence de l\'acte', width);
  y = fieldRow(doc, x, y, 'Numéro d\'acte', acte.numero);
  y = fieldRow(doc, x, y, 'Commune', acte.commune);
  y += 14;

  y = sectionTitle(doc, x, y, 'Identité du défunt / de la défunte', width);
  y = fieldRow(doc, x, y, 'Nom', acte.nom);
  y = fieldRow(doc, x, y, 'Prénom(s)', acte.prenom);
  y = fieldRow(doc, x, y, 'Âge', acte.age ? `${acte.age} ans` : '—');
  y = fieldRow(doc, x, y, 'Date du décès', formatDate(acte.date_deces));
  y = fieldRow(doc, x, y, 'Lieu du décès', acte.lieu);
  y = fieldRow(doc, x, y, 'Cause', acte.cause);
  y += 14;

  doc.fontSize(9).fillColor(GREY).font('Helvetica-Oblique')
    .text('Le présent acte est délivré conformément aux registres tenus par le service de l\'état civil et fait foi jusqu\'à preuve du contraire.', x, y, { width, align: 'justify' });

  drawFooter(doc, acte.numero);
  return doc;
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}

module.exports = { generateNaissancePDF, generateMariagePDF, generateDecesPDF };
