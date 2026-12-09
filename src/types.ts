export type ExerciseLevel = 1 | 2 | 3;

export interface ProblemTreeExercise {
  id: string;
  programaFormacion: string;
  nivel: ExerciseLevel;
  nivelEtiqueta?: string;
  problema: string;
  raizCausa: string[];
  ramasEfectos: string[];
  contexto?: string;
  distractores?: string[];
  pistas?: string[];
}

export interface ParticipantGroup {
  estudiante1: string;
  estudiante2: string;
  estudiante3: string;
  programaFormacion: string;
  institucion: string;
  grupoFicha: string;
  fecha: string;
}

export interface SolvedExerciseResult {
  exercise: ProblemTreeExercise;
  nivel: ExerciseLevel;
  fallas: number;
  intentos: number;
  tiempoSegundos: number;
  resueltoCorrectamente: boolean;
  userPlacements: {
    causas: string[];
    problema: string[];
    efectos: string[];
  };
  retroalimentacion?: string;
}

export interface ObjectivePartDetail {
  present: boolean;
  text: string;
  feedback: string;
}

export interface ObjectiveValidationResult {
  bloomVerb: {
    verb: string;
    isInfinitive: boolean;
    isValidBloom: boolean;
    bloomLevel: 'Recordar' | 'Comprender' | 'Aplicar' | 'Analizar' | 'Evaluar' | 'Crear' | string;
    feedback: string;
  };
  parts: {
    verbo: ObjectivePartDetail;
    que: ObjectivePartDetail;
    como: ObjectivePartDetail;
    paraQue: ObjectivePartDetail;
  };
  problemAlignment: {
    isAlignedWithProblem: boolean;
    score: number;
    critique: string;
  };
  overallScore: number;
  isApproved: boolean;
  suggestedImprovement: string;
  generalFeedback: string;
}

export interface ConstructedObjective {
  exerciseId: string;
  exerciseLevel: ExerciseLevel;
  problemaOriginal: string;
  objetivoGeneral: string;
  validationGeneral?: ObjectiveValidationResult;
  objetivosEspecificos?: {
    causaOriginal: string;
    text: string;
    validation?: ObjectiveValidationResult;
  }[];
}

export interface GroupEvaluationReport {
  participantes: ParticipantGroup;
  ejerciciosResueltos: SolvedExerciseResult[];
  objetivosConstruidos?: ConstructedObjective[];
  fallasPorNivel: {
    nivel1: number;
    nivel2: number;
    nivel3: number;
    total: number;
  };
  calificacionFinal: number; // escala 0.0 - 5.0
  porcentaje: number; // escala 0 - 100%
  estado: 'Excelente' | 'Sobresaliente' | 'Aceptable' | 'Insuficiente';
  observaciones: string;
  fechaFinalizacion: string;
}

export type AppTab = 'evaluacion' | 'taller' | 'objetivos' | 'banco-preguntas' | 'teoria' | 'reporte-pdf';

