import jsPDF from 'jspdf';
import { GroupEvaluationReport } from '../types';

export function generateEvaluationPDF(report: GroupEvaluationReport): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;

  // Helper colors
  const primaryColor = [15, 23, 42]; // Slate 900
  const emeraldColor = [16, 149, 108]; // Emerald 600
  const amberColor = [217, 119, 6]; // Amber 600
  const brownColor = [120, 53, 15]; // Warm earth 900
  const lightBg = [248, 250, 252]; // Slate 50
  const borderColor = [226, 232, 240]; // Slate 200

  // ----------------------------------------------------------------
  // PAGE 1: Portada, Participantes, Calificación y Ejercicio 1
  // ----------------------------------------------------------------
  let y = margin;

  // Top header bar
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('INFORME OFICIAL DE EVALUACIÓN PRÁCTICA', margin + 8, y + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(226, 232, 240);
  doc.text('Metodología de Marco Lógico · Análisis de Árbol de Problemas', margin + 8, y + 15);
  doc.text(`Fecha: ${report.fechaFinalizacion}`, pageWidth - margin - 45, y + 15);

  y += 30;

  // Participantes Card
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.roundedRect(margin, y, contentWidth, 34, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('DATOS DEL GRUPO Y PARTICIPANTES', margin + 6, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);

  const students = [
    report.participantes.estudiante1,
    report.participantes.estudiante2,
    report.participantes.estudiante3
  ].filter(Boolean);

  doc.text(`Programa: ${report.participantes.programaFormacion || 'No especificado'}`, margin + 6, y + 14);
  doc.text(`Institución: ${report.participantes.institucion || 'SENA / Institución Educativa'}`, margin + 6, y + 20);
  doc.text(`Ficha / Grupo: ${report.participantes.grupoFicha || 'Sin asignar'}`, margin + 6, y + 26);

  // Student list on the right column
  doc.setFont('helvetica', 'bold');
  doc.text(`Estudiantes integrantes (${students.length} participantes):`, margin + contentWidth / 2, y + 14);
  doc.setFont('helvetica', 'normal');
  students.forEach((name, idx) => {
    doc.text(`• ${name}`, margin + contentWidth / 2 + 2, y + 20 + idx * 5);
  });

  y += 40;

  // Calificación del Grupo Box (Key requirement!)
  const gradeCardHeight = 42;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.roundedRect(margin, y, contentWidth, gradeCardHeight, 2, 2, 'FD');

  // Left banner badge for score
  let scoreBadgeColor = emeraldColor;
  if (report.calificacionFinal < 3.0) scoreBadgeColor = [220, 38, 38]; // Red
  else if (report.calificacionFinal < 4.0) scoreBadgeColor = amberColor;

  doc.setFillColor(scoreBadgeColor[0], scoreBadgeColor[1], scoreBadgeColor[2]);
  doc.roundedRect(margin, y, 42, gradeCardHeight, 2, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(`${report.calificacionFinal.toFixed(1)}`, margin + 12, y + 18);
  doc.setFontSize(9);
  doc.text('de 5.0', margin + 15, y + 24);
  doc.setFontSize(8.5);
  doc.text(`${report.porcentaje}%`, margin + 16, y + 31);
  doc.setFontSize(7.5);
  doc.text(report.estado.toUpperCase(), margin + 6, y + 37);

  // Middle and Right score breakdown
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('DESGLOSE DE CALIFICACIÓN POR FALLAS', margin + 48, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);

  const n1Fallas = report.fallasPorNivel.nivel1;
  const n2Fallas = report.fallasPorNivel.nivel2;
  const n3Fallas = report.fallasPorNivel.nivel3;

  doc.text(`• Nivel 1 (Básico): ${n1Fallas} fallas (-${(n1Fallas * 0.3).toFixed(1)} pts)`, margin + 48, y + 15);
  doc.text(`• Nivel 2 (Intermedio): ${n2Fallas} fallas (-${(n2Fallas * 0.4).toFixed(1)} pts)`, margin + 48, y + 21);
  doc.text(`• Nivel 3 (Avanzado): ${n3Fallas} fallas (-${(n3Fallas * 0.5).toFixed(1)} pts)`, margin + 48, y + 27);
  doc.text(`Total de fallas registradas: ${report.fallasPorNivel.total} errores`, margin + 48, y + 34);

  // Feedback note
  const obsLines = doc.splitTextToSize(report.observaciones, contentWidth - 110);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(obsLines, margin + 105, y + 15);

  y += gradeCardHeight + 8;

  // Title for exercises section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('DETALLE DE LOS 3 EJERCICIOS RESUELTOS', margin, y);
  y += 6;

  // Draw Exercise 1 on Page 1
  if (report.ejerciciosResueltos[0]) {
    y = renderExerciseBlock(doc, report.ejerciciosResueltos[0], margin, y, contentWidth, 1);
  }

  // Footer for Page 1
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Página 1 de 2 · Arboris: Taller de Árbol de Problemas', margin, pageHeight - 8);

  // ----------------------------------------------------------------
  // PAGE 2: Ejercicios 2 y 3 + Firmas y Rúbrica
  // ----------------------------------------------------------------
  doc.addPage();
  y = margin;

  // Top header mini
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(margin, y, contentWidth, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('INFORME OFICIAL DE EVALUACIÓN PRÁCTICA · CONTINUACIÓN (PÁGINA 2)', margin + 4, y + 5.5);
  y += 14;

  // Exercise 2
  if (report.ejerciciosResueltos[1]) {
    y = renderExerciseBlock(doc, report.ejerciciosResueltos[1], margin, y, contentWidth, 2);
    y += 4;
  }

  // Exercise 3
  if (report.ejerciciosResueltos[2]) {
    y = renderExerciseBlock(doc, report.ejerciciosResueltos[2], margin, y, contentWidth, 3);
    y += 8;
  }

  const hasObjectives = report.objetivosConstruidos && report.objetivosConstruidos.some(o => o.objetivoGeneral);
  const totalPages = hasObjectives ? 3 : 2;

  // Footer for Page 2
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(`Página 2 de ${totalPages} · Arboris: Taller de Árbol de Problemas`, margin, pageHeight - 8);

  if (hasObjectives) {
    // ----------------------------------------------------------------
    // PAGE 3: Objetivos Construidos y Validados con IA (Bloom)
    // ----------------------------------------------------------------
    doc.addPage();
    y = margin;

    // Header Page 3
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(margin, y, contentWidth, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('ETAPA 2: OBJETIVOS DE PROYECTO VALIDADOS CON IA · TAXONOMÍA DE BLOOM (PÁGINA 3)', margin + 4, y + 5.5);
    y += 14;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text('FORMULACIÓN DE OBJETIVOS A PARTIR DEL ÁRBOL', margin, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('Evaluación automatizada de nomenclatura Bloom y verificación de las 4 partes constitutivas.', margin, y + 5);
    y += 10;

    report.objetivosConstruidos?.forEach((obj, idx) => {
      if (!obj.objetivoGeneral) return;

      const cardY = y;
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, cardY, contentWidth, 42, 1.5, 1.5, 'FD');

      // Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text(`Ejercicio #${idx + 1} (Nivel ${obj.exerciseLevel}) · Objetivo General Formulado`, margin + 4, cardY + 5.5);

      if (obj.validationGeneral) {
        const val = obj.validationGeneral;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(val.isApproved ? 16 : 180, val.isApproved ? 149 : 100, val.isApproved ? 108 : 20);
        doc.text(`Puntaje IA: ${val.overallScore}/100 · Bloom: ${val.bloomVerb.bloomLevel}`, margin + contentWidth - 55, cardY + 5.5);
      }

      // Problema Original
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      const probText = doc.splitTextToSize(`Problema central de origen: "${obj.problemaOriginal}"`, contentWidth - 8);
      doc.text(probText, margin + 4, cardY + 11);

      // Objetivo General
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(22, 101, 52); // Green
      const objLines = doc.splitTextToSize(`Objetivo: "${obj.objetivoGeneral}"`, contentWidth - 8);
      doc.text(objLines, margin + 4, cardY + 18);

      // Verbo & 4 partes checks
      if (obj.validationGeneral) {
        const p = obj.validationGeneral.parts;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(71, 85, 105);
        const partsStatus = `[Verbo Bloom: ${p.verbo.present ? '✓' : '✗'} ${obj.validationGeneral.bloomVerb.verb}]   [Qué: ${p.que.present ? '✓' : '✗'}]   [Cómo: ${p.como.present ? '✓' : '✗'}]   [Para Qué: ${p.paraQue.present ? '✓' : '✗'}]`;
        doc.text(partsStatus, margin + 4, cardY + 28);

        // IA feedback summary
        const critique = doc.splitTextToSize(`IA: ${obj.validationGeneral.generalFeedback}`, contentWidth - 8);
        doc.setFont('helvetica', 'italic');
        doc.text(critique, margin + 4, cardY + 34);
      }

      y += 46;
    });

    // Move signatures block to Page 3
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
    doc.roundedRect(margin, y, contentWidth, 28, 2, 2, 'FD');

    const halfWidth = contentWidth / 2;

    doc.setDrawColor(148, 163, 184);
    doc.line(margin + 12, y + 18, margin + halfWidth - 12, y + 18);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text('Firma(s) de Estudiante(s) Integrantes', margin + 14, y + 22);

    doc.line(margin + halfWidth + 12, y + 18, margin + contentWidth - 12, y + 18);
    doc.text('Firma y Sello del Docente / Facilitador Evaluador', margin + halfWidth + 14, y + 22);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`Página 3 de 3 · Arboris: Taller de Árbol de Problemas`, margin, pageHeight - 8);
  } else {
    // Signatures block on Page 2 if no objectives
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
    doc.roundedRect(margin, y, contentWidth, 30, 2, 2, 'FD');

    const halfWidth = contentWidth / 2;

    doc.setDrawColor(148, 163, 184);
    doc.line(margin + 12, y + 20, margin + halfWidth - 12, y + 20);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text('Firma(s) de Estudiante(s) Integrantes', margin + 14, y + 24);

    doc.line(margin + halfWidth + 12, y + 20, margin + contentWidth - 12, y + 20);
    doc.text('Firma y Sello del Docente / Facilitador Evaluador', margin + halfWidth + 14, y + 24);
  }

  // Save the document
  const safeTitle = (report.participantes.estudiante1 || 'grupo')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_');
  doc.save(`informe_arbol_problemas_${safeTitle}.pdf`);
}

function renderExerciseBlock(
  doc: jsPDF,
  res: any,
  x: number,
  y: number,
  width: number,
  num: number
): number {
  const ex = res.exercise;
  const isCompact = num > 1;

  // Header band for exercise
  doc.setFillColor(241, 245, 249); // slate-100
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(x, y, width, 8, 1, 1, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`Ejercicio ${num} (${ex.nivelEtiqueta || `Nivel ${ex.nivel}`}) · ${ex.programaFormacion}`, x + 4, y + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const fallasTxt = res.fallas === 0 ? 'Sin fallas (Perfecto)' : `${res.fallas} ${res.fallas === 1 ? 'falla' : 'fallas'}`;
  doc.setTextColor(res.fallas === 0 ? 16 : 185, res.fallas === 0 ? 149 : 28, res.fallas === 0 ? 108 : 28);
  doc.text(fallasTxt, x + width - 42, y + 5.5);

  y += 10;

  // 1. RAMAS / EFECTOS (Top of tree)
  const efectos = ex.ramasEfectos;
  doc.setFillColor(240, 253, 244); // green-50
  doc.setDrawColor(187, 247, 208); // green-200
  const efHeight = Math.max(14, efectos.length * 5 + 6);
  doc.roundedRect(x, y, width, efHeight, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(22, 101, 52); // green-800
  doc.text('▲ RAMAS / EFECTOS (Consecuencias generadas)', x + 4, y + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);
  efectos.forEach((ef: string, i: number) => {
    const lines = doc.splitTextToSize(`• ${ef}`, width - 12);
    doc.text(lines, x + 6, y + 9 + i * 4.8);
  });

  y += efHeight + 2;

  // Connector line down
  doc.setDrawColor(203, 213, 225);
  doc.line(x + width / 2, y, x + width / 2, y + 2);
  y += 2;

  // 2. TRONCO / PROBLEMA CENTRAL (Center of tree)
  doc.setFillColor(254, 243, 199); // amber-100
  doc.setDrawColor(253, 230, 138); // amber-300
  const probLines = doc.splitTextToSize(ex.problema, width - 20);
  const probHeight = Math.max(13, probLines.length * 4.5 + 7);
  doc.roundedRect(x, y, width, probHeight, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(146, 64, 14); // amber-800
  doc.text('● TRONCO / PROBLEMA CENTRAL IDENTIFICADO', x + 4, y + 4.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(probLines, x + 6, y + 9.5);

  y += probHeight + 2;

  // Connector line down
  doc.setDrawColor(203, 213, 225);
  doc.line(x + width / 2, y, x + width / 2, y + 2);
  y += 2;

  // 3. RAÍCES / CAUSAS (Base of tree)
  const causas = ex.raizCausa;
  doc.setFillColor(254, 242, 242); // slate-100 or warm earth
  doc.setDrawColor(254, 202, 202);
  const causaHeight = Math.max(14, causas.length * 5 + 6);
  doc.roundedRect(x, y, width, causaHeight, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(153, 27, 27); // red-800 / earth
  doc.text('▼ RAÍCES / CAUSAS (Orígenes y motivos directos)', x + 4, y + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);
  causas.forEach((cs: string, i: number) => {
    const lines = doc.splitTextToSize(`• ${cs}`, width - 12);
    doc.text(lines, x + 6, y + 9 + i * 4.8);
  });

  y += causaHeight + 4;
  return y;
}
