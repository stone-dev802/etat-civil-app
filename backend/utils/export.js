const ExcelJS = require('exceljs');

// Génère un CSV à partir d'un tableau d'objets et d'une définition de colonnes [{key,label}]
function toCSV(rows, columns) {
  const header = columns.map(c => `"${c.label.replace(/"/g, '""')}"`).join(';');
  const lines = rows.map(row =>
    columns.map(c => {
      const val = row[c.key] ?? '';
      return `"${String(val).replace(/"/g, '""')}"`;
    }).join(';')
  );
  return [header, ...lines].join('\r\n');
}

// Génère un buffer XLSX stylé à partir d'un tableau d'objets et colonnes [{key,label,width}]
async function toXLSX(rows, columns, sheetName = 'Export', title = 'Export') {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'État Civil - Système de Gestion';
  wb.created = new Date();
  const sheet = wb.addWorksheet(sheetName, { views: [{ state: 'frozen', ySplit: 3 }] });

  // Titre
  sheet.mergeCells(1, 1, 1, columns.length);
  const titleCell = sheet.getCell(1, 1);
  titleCell.value = title;
  titleCell.font = { bold: true, size: 14, color: { argb: 'FF0F1F3D' } };
  titleCell.alignment = { horizontal: 'left' };
  sheet.getRow(1).height = 26;

  sheet.mergeCells(2, 1, 2, columns.length);
  const dateCell = sheet.getCell(2, 1);
  dateCell.value = `Exporté le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`;
  dateCell.font = { italic: true, size: 9, color: { argb: 'FF64748B' } };

  // Header
  const headerRowIdx = 3;
  columns.forEach((col, i) => {
    const cell = sheet.getCell(headerRowIdx, i + 1);
    cell.value = col.label;
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F1F3D' } };
    cell.alignment = { horizontal: 'left', vertical: 'middle' };
    cell.border = { bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } } };
    sheet.getColumn(i + 1).width = col.width || 18;
  });
  sheet.getRow(headerRowIdx).height = 20;

  // Data rows
  rows.forEach((row, rIdx) => {
    columns.forEach((col, cIdx) => {
      const cell = sheet.getCell(headerRowIdx + 1 + rIdx, cIdx + 1);
      cell.value = row[col.key] ?? '';
      cell.border = { bottom: { style: 'hair', color: { argb: 'FFE2E8F0' } } };
      if (rIdx % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF4F6FB' } };
      }
    });
  });

  return wb.xlsx.writeBuffer();
}

module.exports = { toCSV, toXLSX };
