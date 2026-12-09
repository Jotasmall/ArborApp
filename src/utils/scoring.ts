import { SolvedExerciseResult, GroupEvaluationReport, ParticipantGroup } from '../types';

export const SCORING_RUBRIC = {
  baseScore: 5.0,
  minScore: 1.0,
  penalties: {
    nivel1: 0.30, // Puntos restados por falla en nivel básico
    nivel2: 0.40, // Puntos restados por falla en nivel intermedio
    nivel3: 0.50  // Puntos restados por falla en nivel avanzado
  },
  thresholds: {
    excelente: 4.6,
    sobresaliente: 4.0,
    aceptable: 3.0
  }
};

export function calculateGroupScore(
  participantes: ParticipantGroup,
  ejerciciosResueltos: SolvedExerciseResult[]
): GroupEvaluationReport {
  let fallasN1 = 0;
  let fallasN2 = 0;
  let fallasN3 = 0;

  ejerciciosResueltos.forEach(res => {
    if (res.nivel === 1) fallasN1 += res.fallas;
    else if (res.nivel === 2) fallasN2 += res.fallas;
    else if (res.nivel === 3) fallasN3 += res.fallas;
  });

  const totalFallas = fallasN1 + fallasN2 + fallasN3;

  const deduccion =
    fallasN1 * SCORING_RUBRIC.penalties.nivel1 +
    fallasN2 * SCORING_RUBRIC.penalties.nivel2 +
    fallasN3 * SCORING_RUBRIC.penalties.nivel3;

  const calificacionCalculada = Math.max(
    SCORING_RUBRIC.minScore,
    Math.round((SCORING_RUBRIC.baseScore - deduccion) * 10) / 10
  );

  const porcentaje = Math.round((calificacionCalculada / SCORING_RUBRIC.baseScore) * 100);

  let estado: GroupEvaluationReport['estado'] = 'Insuficiente';
  if (calificacionCalculada >= SCORING_RUBRIC.thresholds.excelente) {
    estado = 'Excelente';
  } else if (calificacionCalculada >= SCORING_RUBRIC.thresholds.sobresaliente) {
    estado = 'Sobresaliente';
  } else if (calificacionCalculada >= SCORING_RUBRIC.thresholds.aceptable) {
    estado = 'Aceptable';
  }

  // Generar observaciones pedagógicas automáticas
  let observaciones = '';
  if (totalFallas === 0) {
    observaciones =
      'Desempeño impecable. El equipo demostró dominio completo de la lógica causa-efecto del marco lógico sin cometer fallas en ninguno de los 3 niveles de complejidad.';
  } else if (calificacionCalculada >= 4.0) {
    observaciones = `Buen razonamiento analítico del grupo. Se registraron ${totalFallas} fallas puntuales principalmente en el ${
      fallasN3 > fallasN2 ? 'Nivel 3 (Avanzado)' : 'Nivel 2 (Intermedio)'
    }, superadas con éxito tras la retroalimentación.`;
  } else if (calificacionCalculada >= 3.0) {
    observaciones = `El equipo logró la estructuración básica del árbol de problemas, acumulando ${totalFallas} fallas. Se recomienda reforzar la diferenciación entre efectos inmediatos y causas estructurales.`;
  } else {
    observaciones = `El grupo superó el límite de fallas esperadas (${totalFallas} errores en total). Es imperativo repasar los fundamentos del marco lógico y la formulación adecuada del problema central.`;
  }

  return {
    participantes,
    ejerciciosResueltos,
    fallasPorNivel: {
      nivel1: fallasN1,
      nivel2: fallasN2,
      nivel3: fallasN3,
      total: totalFallas
    },
    calificacionFinal: calificacionCalculada,
    porcentaje,
    estado,
    observaciones,
    fechaFinalizacion: new Date().toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  };
}
