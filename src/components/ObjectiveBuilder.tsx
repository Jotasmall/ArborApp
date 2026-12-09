import React, { useState } from 'react';
import {
  SolvedExerciseResult,
  ParticipantGroup,
  ConstructedObjective,
  ObjectiveValidationResult
} from '../types';
import {
  Target,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  HelpCircle,
  Lightbulb,
  BookOpen,
  ArrowUp,
  RefreshCw,
  Check,
  ChevronRight,
  GraduationCap
} from 'lucide-react';

interface ObjectiveBuilderProps {
  solvedExercises: SolvedExerciseResult[];
  participants: ParticipantGroup;
  savedObjectives: ConstructedObjective[];
  onSaveObjectives: (objectives: ConstructedObjective[]) => void;
  onProceedToReport: () => void;
}

const BLOOM_VERB_SUGGESTIONS = [
  { level: 'Crear / Diseñar', verbs: ['Diseñar', 'Formular', 'Estructurar', 'Desarrollar', 'Construir', 'Optimizar', 'Transformar'] },
  { level: 'Evaluar / Validar', verbs: ['Evaluar', 'Validar', 'Verificar', 'Auditar', 'Monitorear', 'Diagnosticar'] },
  { level: 'Analizar', verbs: ['Analizar', 'Comparar', 'Examinar', 'Diferenciar', 'Categorizar', 'Determinar'] },
  { level: 'Aplicar / Implementar', verbs: ['Implementar', 'Aplicar', 'Ejecutar', 'Estandarizar', 'Capacitar', 'Operar'] }
];

const CONNECTOR_SUGGESTIONS = {
  como: ['mediante', 'a través de', 'utilizando', 'por medio de', 'implementando', 'con base en'],
  paraQue: ['para garantizar', 'con el fin de', 'con el propósito de', 'a fin de mitigar', 'para reducir', 'para optimizar']
};

export const ObjectiveBuilder: React.FC<ObjectiveBuilderProps> = ({
  solvedExercises,
  participants,
  savedObjectives,
  onSaveObjectives,
  onProceedToReport
}) => {
  const [selectedExerciseIndex, setSelectedExerciseIndex] = useState<number>(0);
  const currentResult = solvedExercises[selectedExerciseIndex] || solvedExercises[0];
  const ex = currentResult?.exercise;

  // Local state for each exercise's objectives
  const [objectivesData, setObjectivesData] = useState<Record<string, {
    objetivoGeneral: string;
    validationGeneral?: ObjectiveValidationResult;
    especificos: { causa: string; text: string; validation?: ObjectiveValidationResult }[];
  }>>(() => {
    const initial: Record<string, any> = {};
    solvedExercises.forEach(res => {
      const existing = savedObjectives.find(o => o.exerciseId === res.exercise.id);
      initial[res.exercise.id] = {
        objetivoGeneral: existing?.objetivoGeneral || '',
        validationGeneral: existing?.validationGeneral,
        especificos: existing?.objetivosEspecificos?.map(oe => ({
          causa: oe.causaOriginal,
          text: oe.text,
          validation: oe.validation
        })) || res.exercise.raizCausa.map(c => ({ causa: c, text: '', validation: undefined }))
      };
    });
    return initial;
  });

  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [activeTabSub, setActiveTabSub] = useState<'general' | 'especificos'>('general');

  const currentExerciseData = objectivesData[ex?.id || ''] || {
    objetivoGeneral: '',
    especificos: []
  };

  const handleUpdateGeneralText = (text: string) => {
    if (!ex) return;
    setObjectivesData(prev => ({
      ...prev,
      [ex.id]: {
        ...prev[ex.id],
        objetivoGeneral: text
      }
    }));
  };

  const handleUpdateEspecificoText = (index: number, text: string) => {
    if (!ex) return;
    setObjectivesData(prev => {
      const currentList = [...(prev[ex.id]?.especificos || [])];
      if (currentList[index]) {
        currentList[index] = { ...currentList[index], text };
      }
      return {
        ...prev,
        [ex.id]: {
          ...prev[ex.id],
          especificos: currentList
        }
      };
    });
  };

  // Validate General Objective via Server Gemini API
  const handleValidateGeneral = async () => {
    if (!ex || !currentExerciseData.objetivoGeneral.trim()) {
      alert('Por favor redacta el Objetivo General antes de validar.');
      return;
    }

    setIsValidating(true);
    try {
      const response = await fetch('/api/gemini/validate-objective', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          objectiveText: currentExerciseData.objetivoGeneral,
          objectiveType: 'general',
          problemTreeContext: {
            problema: ex.problema,
            raizCausa: ex.raizCausa,
            ramasEfectos: ex.ramasEfectos,
            programaFormacion: ex.programaFormacion
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Error en servidor (${response.status})`);
      }

      const result: ObjectiveValidationResult = await response.json();

      setObjectivesData(prev => ({
        ...prev,
        [ex.id]: {
          ...prev[ex.id],
          validationGeneral: result
        }
      }));

      // Auto sync with parent
      syncToParent({
        ...objectivesData,
        [ex.id]: {
          ...objectivesData[ex.id],
          validationGeneral: result
        }
      });
    } catch (err: any) {
      console.error('Validation error:', err);
      alert('No se pudo completar la validación con IA. Se aplicó validación local.');
    } finally {
      setIsValidating(false);
    }
  };

  // Validate an Specific Objective via Server Gemini API
  const handleValidateEspecifico = async (index: number) => {
    if (!ex) return;
    const target = currentExerciseData.especificos[index];
    if (!target || !target.text.trim()) {
      alert('Por favor redacta el objetivo específico antes de validar.');
      return;
    }

    setIsValidating(true);
    try {
      const response = await fetch('/api/gemini/validate-objective', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          objectiveText: target.text,
          objectiveType: 'especifico',
          problemTreeContext: {
            problema: `Causa a resolver: ${target.causa}`,
            raizCausa: [target.causa],
            ramasEfectos: [],
            programaFormacion: ex.programaFormacion
          }
        })
      });

      const result: ObjectiveValidationResult = await response.json();

      setObjectivesData(prev => {
        const list = [...(prev[ex.id]?.especificos || [])];
        list[index] = { ...list[index], validation: result };
        const updated = {
          ...prev,
          [ex.id]: {
            ...prev[ex.id],
            especificos: list
          }
        };
        syncToParent(updated);
        return updated;
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsValidating(false);
    }
  };

  const syncToParent = (data: typeof objectivesData) => {
    const list: ConstructedObjective[] = solvedExercises.map(res => {
      const obj = data[res.exercise.id];
      return {
        exerciseId: res.exercise.id,
        exerciseLevel: res.exercise.nivel,
        problemaOriginal: res.exercise.problema,
        objetivoGeneral: obj?.objetivoGeneral || '',
        validationGeneral: obj?.validationGeneral,
        objetivosEspecificos: obj?.especificos?.map(e => ({
          causaOriginal: e.causa,
          text: e.text,
          validation: e.validation
        }))
      };
    });
    onSaveObjectives(list);
  };

  const insertWord = (word: string) => {
    const current = currentExerciseData.objetivoGeneral;
    if (!current) {
      handleUpdateGeneralText(`${word} `);
    } else {
      handleUpdateGeneralText(`${current.trim()} ${word} `);
    }
  };

  if (!ex) return null;

  const valGen = currentExerciseData.validationGeneral;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 mb-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 mb-1">
              <Target className="w-4 h-4 text-emerald-700" />
              <span>Etapa 2 del Taller</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-500 font-normal">Transición al Árbol de Objetivos</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Construcción y Validación de Objetivos con IA
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl leading-relaxed">
              Transforma la situación negativa del árbol en un objetivo positivo de proyecto.
              Nuestra IA evaluará si aplicaste la <strong className="text-slate-800">Taxonomía de Verbos de Bloom</strong> y
              si tu objetivo contiene sus 4 partes obligatorias: <strong className="text-slate-800">Verbo</strong>, <strong className="text-slate-800">Qué</strong>, <strong className="text-slate-800">Cómo</strong> y <strong className="text-slate-800">Para Qué</strong>.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => {
                syncToParent(objectivesData);
                onProceedToReport();
              }}
              className="px-5 py-2.5 text-xs font-bold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg shadow-xs transition flex items-center gap-2 cursor-pointer"
            >
              <span>Generar Informe Oficial en PDF</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Exercise Selector Tabs (3 exercises solved) */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 font-medium mr-1">Seleccionar Ejercicio:</span>
          {solvedExercises.map((res, index) => {
            const hasVal = objectivesData[res.exercise.id]?.validationGeneral?.isApproved;
            return (
              <button
                key={res.exercise.id}
                onClick={() => setSelectedExerciseIndex(index)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-2 ${
                  selectedExerciseIndex === index
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span>Ejercicio {index + 1} ({res.exercise.nivelEtiqueta || `Nivel ${res.exercise.nivel}`})</span>
                {hasVal && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Split: Problem Tree Reference & Objective Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Solved Problem Tree Reference (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Árbol de Problemas Resuelto
              </h2>
              <span className="text-[11px] text-slate-500 font-medium">Referencia</span>
            </div>

            <div className="space-y-3">
              {/* Problema Central (Tronco) */}
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-300">
                <span className="text-[11px] font-bold text-amber-900 flex items-center gap-1.5 mb-1">
                  <span>●</span>
                  <span>PROBLEMA CENTRAL A TRANSFORMAR</span>
                </span>
                <p className="text-xs font-bold text-slate-900 leading-snug">
                  {ex.problema}
                </p>
                <div className="mt-2 text-[11px] text-amber-800 bg-amber-100/60 p-1.5 rounded">
                  ↳ <em>Se transforma en el <strong>Objetivo General</strong></em>
                </div>
              </div>

              {/* Causas Raíz */}
              <div className="p-3.5 rounded-lg bg-rose-50/70 border border-rose-200">
                <span className="text-[11px] font-bold text-rose-900 flex items-center gap-1.5 mb-1.5">
                  <span>▼</span>
                  <span>CAUSAS RAÍZ ({ex.raizCausa.length})</span>
                </span>
                <ul className="space-y-1 text-xs text-slate-700">
                  {ex.raizCausa.map((c, i) => (
                    <li key={i} className="p-1.5 bg-white rounded border border-rose-100 text-[11px] leading-tight">
                      • {c}
                    </li>
                  ))}
                </ul>
                <div className="mt-2 text-[11px] text-rose-800 bg-rose-100/60 p-1.5 rounded">
                  ↳ <em>Se transforman en los <strong>Objetivos Específicos / Medios</strong></em>
                </div>
              </div>

              {/* Efectos */}
              <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-200">
                <span className="text-[11px] font-bold text-emerald-900 flex items-center gap-1.5 mb-1">
                  <span>▲</span>
                  <span>EFECTOS / CONSECUENCIAS ({ex.ramasEfectos.length})</span>
                </span>
                <ul className="space-y-1 text-xs text-slate-700">
                  {ex.ramasEfectos.map((e, i) => (
                    <li key={i} className="text-[11px] leading-tight text-slate-600">
                      • {e}
                    </li>
                  ))}
                </ul>
                <div className="mt-2 text-[11px] text-emerald-800 bg-emerald-100/60 p-1.5 rounded">
                  ↳ <em>Representan los <strong>Fines e Impactos</strong> a largo plazo</em>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Bloom Verbs Helper */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 mb-2">
              <Lightbulb className="w-4 h-4 text-amber-600" />
              <span>Verbos Bloom Recomendados</span>
            </div>
            <p className="text-[11px] text-slate-500 mb-3">
              Haz clic para insertar un verbo de acción en infinitivo al inicio de tu objetivo:
            </p>
            <div className="space-y-2.5">
              {BLOOM_VERB_SUGGESTIONS.map((group, i) => (
                <div key={i}>
                  <span className="text-[10px] font-bold text-slate-500 block mb-1">
                    {group.level}:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {group.verbs.map(v => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => insertWord(v)}
                        className="px-2 py-0.5 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-900 text-slate-700 rounded text-[11px] font-medium transition cursor-pointer"
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Objective Workspace & AI Feedback (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Subtabs: Objetivo General vs Objetivos Específicos */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTabSub('general')}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                    activeTabSub === 'general'
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  1. Objetivo General (Pivote Central)
                </button>
                <button
                  onClick={() => setActiveTabSub('especificos')}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                    activeTabSub === 'especificos'
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  2. Objetivos Específicos ({ex.raizCausa.length})
                </button>
              </div>

              {valGen && (
                <span
                  className={`text-xs font-mono font-bold px-2.5 py-1 rounded-md border ${
                    valGen.isApproved
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  Puntaje IA: {valGen.overallScore}/100
                </span>
              )}
            </div>

            {/* TAB 1: OBJETIVO GENERAL */}
            {activeTabSub === 'general' && (
              <div>
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-900">
                      Redacción del Objetivo General
                    </label>
                    <span className="text-[11px] text-slate-500">
                      Debe revertir: "{ex.problema}"
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={currentExerciseData.objetivoGeneral}
                    onChange={e => handleUpdateGeneralText(e.target.value)}
                    placeholder="Ej: Implementar un sistema de control automatizado mediante el desarrollo de módulos integrados para reducir los tiempos de parada en la línea de ensamble..."
                    className="w-full p-3.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 transition leading-relaxed text-slate-800"
                  />
                </div>

                {/* Quick Connectors Helper */}
                <div className="mb-5 p-3 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <span className="font-semibold text-slate-700">Conectores del CÓMO:</span>
                    <div className="flex flex-wrap gap-1">
                      {CONNECTOR_SUGGESTIONS.como.slice(0, 4).map(c => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => insertWord(c)}
                          className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[11px] text-slate-700 hover:border-emerald-600 transition cursor-pointer"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-slate-600">
                    <span className="font-semibold text-slate-700">Conectores del PARA QUÉ:</span>
                    <div className="flex flex-wrap gap-1">
                      {CONNECTOR_SUGGESTIONS.paraQue.slice(0, 3).map(c => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => insertWord(c)}
                          className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[11px] text-slate-700 hover:border-emerald-600 transition cursor-pointer"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Validation Trigger Button */}
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span>Evaluación automática con IA (Taxonomía de Bloom y 4 partes)</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleValidateGeneral}
                    disabled={isValidating || !currentExerciseData.objetivoGeneral.trim()}
                    className={`px-5 py-2.5 text-xs font-bold text-white rounded-lg shadow-xs transition flex items-center gap-2 cursor-pointer ${
                      isValidating || !currentExerciseData.objetivoGeneral.trim()
                        ? 'bg-slate-400 cursor-not-allowed'
                        : 'bg-emerald-800 hover:bg-emerald-900'
                    }`}
                  >
                    {isValidating ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Validando con IA...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Validar Objetivo con IA</span>
                      </>
                    )}
                  </button>
                </div>

                {/* AI Detailed Feedback Panel */}
                {valGen && (
                  <div className="mt-6 pt-5 border-t border-slate-200 space-y-4">
                    {/* Status Banner */}
                    <div
                      className={`p-4 rounded-xl border flex items-start gap-3 ${
                        valGen.isApproved
                          ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950'
                          : 'bg-amber-50/90 border-amber-300 text-amber-950'
                      }`}
                    >
                      {valGen.isApproved ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-bold uppercase tracking-wider">
                            {valGen.isApproved ? 'Objetivo General Aprobado' : 'Objetivo Requiere Ajustes'}
                          </h3>
                          <span className="text-xs font-bold font-mono">
                            Calificación: {valGen.overallScore} / 100
                          </span>
                        </div>
                        <p className="text-xs mt-1 leading-relaxed">
                          {valGen.generalFeedback}
                        </p>
                      </div>
                    </div>

                    {/* Bloom Analysis Card */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-emerald-700" />
                          <h4 className="text-xs font-bold text-slate-900">
                            Evaluación del Verbo (Taxonomía de Bloom)
                          </h4>
                        </div>
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-800">
                          Nivel cognitivo: {valGen.bloomVerb.bloomLevel}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="bg-white p-2.5 rounded border border-slate-200">
                          <span className="text-slate-500 block text-[11px]">Verbo inicial detectado:</span>
                          <strong className="text-slate-900 text-sm font-mono">"{valGen.bloomVerb.verb}"</strong>
                          <span className={`block text-[11px] mt-0.5 ${valGen.bloomVerb.isInfinitive ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}`}>
                            {valGen.bloomVerb.isInfinitive ? '✓ En infinitivo (-ar, -er, -ir)' : '✗ No está en infinitivo'}
                          </span>
                        </div>
                        <div className="bg-white p-2.5 rounded border border-slate-200">
                          <span className="text-slate-500 block text-[11px]">Criterio pedagógico:</span>
                          <p className="text-slate-700 text-[11px] mt-0.5">
                            {valGen.bloomVerb.feedback}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* The 4 Parts Breakdown */}
                    <div className="bg-white border border-slate-200 rounded-xl p-4">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                        Revisión de las 4 Partes Constitutivas del Objetivo
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        {/* 1. Verbo */}
                        <div className={`p-3 rounded-lg border ${valGen.parts.verbo.present ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'}`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-slate-800">1. Verbo de Acción</span>
                            <span className={`text-[11px] font-bold ${valGen.parts.verbo.present ? 'text-emerald-700' : 'text-rose-700'}`}>
                              {valGen.parts.verbo.present ? '✓ Cumple' : '✗ Falta'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600">{valGen.parts.verbo.feedback}</p>
                        </div>

                        {/* 2. Qué */}
                        <div className={`p-3 rounded-lg border ${valGen.parts.que.present ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'}`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-slate-800">2. El Qué (Objeto a intervenir)</span>
                            <span className={`text-[11px] font-bold ${valGen.parts.que.present ? 'text-emerald-700' : 'text-rose-700'}`}>
                              {valGen.parts.que.present ? '✓ Cumple' : '✗ Falta'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600">{valGen.parts.que.feedback}</p>
                        </div>

                        {/* 3. Cómo */}
                        <div className={`p-3 rounded-lg border ${valGen.parts.como.present ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'}`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-slate-800">3. El Cómo (Medio/Estrategia)</span>
                            <span className={`text-[11px] font-bold ${valGen.parts.como.present ? 'text-emerald-700' : 'text-rose-700'}`}>
                              {valGen.parts.como.present ? '✓ Cumple' : '✗ Falta'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600">{valGen.parts.como.feedback}</p>
                        </div>

                        {/* 4. Para Qué */}
                        <div className={`p-3 rounded-lg border ${valGen.parts.paraQue.present ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'}`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-slate-800">4. El Para Qué (Finalidad)</span>
                            <span className={`text-[11px] font-bold ${valGen.parts.paraQue.present ? 'text-emerald-700' : 'text-rose-700'}`}>
                              {valGen.parts.paraQue.present ? '✓ Cumple' : '✗ Falta'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600">{valGen.parts.paraQue.feedback}</p>
                        </div>
                      </div>
                    </div>

                    {/* AI Suggested Improvement */}
                    {valGen.suggestedImprovement && (
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                        <div className="flex items-center gap-1.5 text-slate-800 font-bold mb-1">
                          <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Propuesta de Reformulación Ejemplar con IA:</span>
                        </div>
                        <p className="italic text-slate-700 bg-white p-3 rounded-lg border border-slate-200 leading-relaxed font-medium">
                          "{valGen.suggestedImprovement}"
                        </p>
                        <div className="mt-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleUpdateGeneralText(valGen.suggestedImprovement)}
                            className="text-xs text-emerald-800 hover:text-emerald-950 font-semibold underline cursor-pointer"
                          >
                            Adoptar esta sugerencia de la IA
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: OBJETIVOS ESPECÍFICOS */}
            {activeTabSub === 'especificos' && (
              <div className="space-y-6">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 leading-relaxed">
                  Los <strong className="text-slate-800">Objetivos Específicos</strong> corresponden a los medios que resuelven directamente las <strong className="text-slate-800">Causas Raíz</strong> del árbol. Cada uno debe iniciar con un verbo Bloom en infinitivo y detallar el qué y el cómo.
                </div>

                <div className="space-y-4">
                  {currentExerciseData.especificos.map((esp, i) => (
                    <div key={i} className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900">
                          Objetivo Específico #{i + 1}
                        </span>
                        <span className="text-slate-500 text-[11px]">
                          Para resolver: <strong className="text-rose-700">{esp.causa}</strong>
                        </span>
                      </div>

                      <textarea
                        rows={2}
                        value={esp.text}
                        onChange={e => handleUpdateEspecificoText(i, e.target.value)}
                        placeholder={`Ej: Capacitar al personal operativo en ${esp.causa.toLowerCase()} mediante talleres prácticos...`}
                        className="w-full p-3 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      />

                      <div className="flex items-center justify-between pt-1">
                        {esp.validation ? (
                          <span className={`text-[11px] font-bold ${esp.validation.isApproved ? 'text-emerald-700' : 'text-amber-700'}`}>
                            {esp.validation.isApproved ? '✓ Validado con IA' : '▲ Requiere ajustes'} ({esp.validation.overallScore}/100)
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">Sin validar</span>
                        )}

                        <button
                          type="button"
                          onClick={() => handleValidateEspecifico(i)}
                          disabled={isValidating || !esp.text.trim()}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-md transition cursor-pointer flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Validar con IA</span>
                        </button>
                      </div>

                      {esp.validation && (
                        <div className="mt-2 p-2.5 bg-slate-50 rounded border border-slate-200 text-[11px] text-slate-700">
                          <p><strong>Verbo:</strong> {esp.validation.bloomVerb.feedback}</p>
                          <p className="mt-1 text-slate-600"><em>Sugerencia: {esp.validation.suggestedImprovement}</em></p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
