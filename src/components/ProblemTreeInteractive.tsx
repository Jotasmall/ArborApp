import React, { useState, useEffect } from 'react';
import { ProblemTreeExercise, ExerciseLevel, SolvedExerciseResult, ParticipantGroup } from '../types';
import confetti from 'canvas-confetti';
import {
  TreePine,
  ArrowUp,
  AlertTriangle,
  CheckCircle,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Lightbulb,
  Info,
  Lock,
  Trophy,
  Users
} from 'lucide-react';

interface ProblemTreeInteractiveProps {
  exercise: ProblemTreeExercise;
  currentLevelIndex: number; // 0, 1, 2
  totalLevels: number; // 3
  participants: ParticipantGroup;
  currentLevelFailures: number;
  onRecordFailure: () => void;
  onLevelCompleted: (result: SolvedExerciseResult) => void;
  completedResults?: SolvedExerciseResult[];
  allExercises?: [ProblemTreeExercise, ProblemTreeExercise, ProblemTreeExercise];
}

interface TreeItem {
  id: string;
  text: string;
  correctCategory: 'causa' | 'problema' | 'efecto';
}

export const ProblemTreeInteractive: React.FC<ProblemTreeInteractiveProps> = ({
  exercise,
  currentLevelIndex,
  totalLevels = 3,
  participants,
  currentLevelFailures,
  onRecordFailure,
  onLevelCompleted,
  completedResults = [],
  allExercises
}) => {
  // Pool of all items
  const [deck, setDeck] = useState<TreeItem[]>([]);
  const [efectosPlaced, setEfectosPlaced] = useState<TreeItem[]>([]);
  const [problemaPlaced, setProblemaPlaced] = useState<TreeItem[]>([]);
  const [causasPlaced, setCausasPlaced] = useState<TreeItem[]>([]);

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<{
    tested: boolean;
    isCorrect: boolean;
    errors: { text: string; placement: string; expected: string }[];
  } | null>(null);

  const [showHint, setShowHint] = useState<boolean>(false);
  const [hintIndex, setHintIndex] = useState<number>(0);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [attempts, setAttempts] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  // Initialize and shuffle deck when exercise changes
  useEffect(() => {
    const items: TreeItem[] = [
      {
        id: `prob-${exercise.id}`,
        text: exercise.problema,
        correctCategory: 'problema'
      },
      ...exercise.raizCausa.map((c, i) => ({
        id: `causa-${exercise.id}-${i}`,
        text: c,
        correctCategory: 'causa' as const
      })),
      ...exercise.ramasEfectos.map((e, i) => ({
        id: `efecto-${exercise.id}-${i}`,
        text: e,
        correctCategory: 'efecto' as const
      }))
    ];

    // Fisher-Yates shuffle
    const shuffled = [...items].sort(() => Math.random() - 0.5);
    setDeck(shuffled);
    setEfectosPlaced([]);
    setProblemaPlaced([]);
    setCausasPlaced([]);
    setSelectedCardId(null);
    setValidationResult(null);
    setShowHint(false);
    setHintIndex(0);
    setStartTime(Date.now());
    setAttempts(0);
    setIsCompleted(false);
  }, [exercise]);

  // Handle moving card to a zone
  const moveCardTo = (item: TreeItem, targetZone: 'deck' | 'efectos' | 'problema' | 'causas') => {
    if (isCompleted) return;

    // Remove from all zones first
    setDeck(prev => prev.filter(i => i.id !== item.id));
    setEfectosPlaced(prev => prev.filter(i => i.id !== item.id));
    setProblemaPlaced(prev => prev.filter(i => i.id !== item.id));
    setCausasPlaced(prev => prev.filter(i => i.id !== item.id));

    if (targetZone === 'deck') {
      setDeck(prev => [...prev, item]);
    } else if (targetZone === 'efectos') {
      setEfectosPlaced(prev => [...prev, item]);
    } else if (targetZone === 'problema') {
      // Problema should ideally have 1 card
      setProblemaPlaced(prev => [...prev, item]);
    } else if (targetZone === 'causas') {
      setCausasPlaced(prev => [...prev, item]);
    }

    setSelectedCardId(null);
    setValidationResult(null);
  };

  // Click on a card in deck
  const handleCardClick = (item: TreeItem) => {
    if (isCompleted) return;
    setSelectedCardId(prev => (prev === item.id ? null : item.id));
  };

  // Validate the tree solution
  const handleValidate = () => {
    if (isCompleted) return;
    setAttempts(prev => prev + 1);

    const totalExpected = 1 + exercise.raizCausa.length + exercise.ramasEfectos.length;
    const totalPlaced = efectosPlaced.length + problemaPlaced.length + causasPlaced.length;

    if (totalPlaced < totalExpected) {
      setValidationResult({
        tested: true,
        isCorrect: false,
        errors: [
          {
            text: `Aún tienes ${totalExpected - totalPlaced} elementos sin ubicar en el banco de tarjetas.`,
            placement: 'incompleto',
            expected: 'completo'
          }
        ]
      });
      return;
    }

    const errors: { text: string; placement: string; expected: string }[] = [];

    // Check efectos
    efectosPlaced.forEach(item => {
      if (item.correctCategory !== 'efecto') {
        errors.push({
          text: item.text,
          placement: 'Ramas / Efectos',
          expected: item.correctCategory === 'problema' ? 'Problema Central' : 'Raíces / Causas'
        });
      }
    });

    // Check problema
    problemaPlaced.forEach(item => {
      if (item.correctCategory !== 'problema') {
        errors.push({
          text: item.text,
          placement: 'Problema Central',
          expected: item.correctCategory === 'efecto' ? 'Ramas / Efectos' : 'Raíces / Causas'
        });
      }
    });

    // Check causas
    causasPlaced.forEach(item => {
      if (item.correctCategory !== 'causa') {
        errors.push({
          text: item.text,
          placement: 'Raíces / Causas',
          expected: item.correctCategory === 'problema' ? 'Problema Central' : 'Ramas / Efectos'
        });
      }
    });

    if (errors.length > 0) {
      onRecordFailure();
      setValidationResult({
        tested: true,
        isCorrect: false,
        errors
      });
    } else {
      // Success!
      setIsCompleted(true);
      setValidationResult({
        tested: true,
        isCorrect: true,
        errors: []
      });

      // Fire celebratory confetti
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
    }
  };

  const handleAdvance = () => {
    const elapsed = Math.round((Date.now() - startTime) / 1000);
    onLevelCompleted({
      exercise,
      nivel: exercise.nivel,
      fallas: currentLevelFailures,
      intentos: attempts,
      tiempoSegundos: elapsed,
      resueltoCorrectamente: true,
      userPlacements: {
        causas: causasPlaced.map(i => i.text),
        problema: problemaPlaced.map(i => i.text),
        efectos: efectosPlaced.map(i => i.text)
      }
    });
  };

  const resetPlacements = () => {
    const all = [...deck, ...efectosPlaced, ...problemaPlaced, ...causasPlaced];
    setDeck(all.sort(() => Math.random() - 0.5));
    setEfectosPlaced([]);
    setProblemaPlaced([]);
    setCausasPlaced([]);
    setSelectedCardId(null);
    setValidationResult(null);
  };

  const activeSelectedItem = deck.find(i => i.id === selectedCardId);

  // Completion calculation for the persistent progress bar
  const completedCount = isCompleted ? currentLevelIndex + 1 : currentLevelIndex;
  const progressPercent = Math.min(100, Math.round((completedCount / totalLevels) * 100));

  // Tally failures across completed levels + current level
  const previousFailures = completedResults.reduce((sum, res) => sum + res.fallas, 0);
  const totalFailuresSoFar = previousFailures + currentLevelFailures;

  const levelLabels = [
    { num: 1, name: 'Básico', fullName: 'Nivel 1: Básico' },
    { num: 2, name: 'Intermedio', fullName: 'Nivel 2: Intermedio' },
    { num: 3, name: 'Avanzado', fullName: 'Nivel 3: Avanzado' }
  ];

  return (
    <div className="min-h-full">
      {/* ======================================================== */}
      {/* BARRA DE PROGRESO PERSISTENTE EN LA PARTE SUPERIOR       */}
      {/* ======================================================== */}
      <div className="sticky top-16 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
            {/* Left: Overall text indicator */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="text-xs font-bold text-slate-900 tracking-tight">
                Progreso del Taller:
              </span>
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-mono tabular-nums">
                {completedCount} de {totalLevels} niveles completados ({progressPercent}%)
              </span>
              <span className="hidden md:inline text-xs text-slate-300">·</span>
              <span className="hidden md:inline text-xs text-slate-600">
                {isCompleted ? (
                  <strong className="text-emerald-700">¡Nivel {currentLevelIndex + 1} resuelto! Listo para avanzar</strong>
                ) : (
                  <span>Resolviendo: <strong className="text-slate-800">{levelLabels[currentLevelIndex]?.fullName}</strong></span>
                )}
              </span>
            </div>

            {/* Right: Team & Failure counter snapshot */}
            <div className="flex items-center gap-3 text-xs shrink-0">
              <div className="flex items-center gap-1.5 text-slate-600">
                <Users className="w-3.5 h-3.5 text-emerald-700" />
                <span className="hidden sm:inline font-medium">Equipo:</span>
                <span className="font-semibold text-slate-800 max-w-[180px] truncate">
                  {[participants.estudiante1, participants.estudiante2, participants.estudiante3].filter(Boolean).join(', ')}
                </span>
              </div>
              <span className="text-slate-300">|</span>
              <div className="flex items-center gap-1">
                <span className="text-slate-500">Fallas totales:</span>
                <span className={`font-mono font-bold tabular-nums px-1.5 py-0.5 rounded text-[11px] ${
                  totalFailuresSoFar > 0 ? 'text-rose-700 bg-rose-50 border border-rose-200' : 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                }`}>
                  {totalFailuresSoFar}
                </span>
              </div>
            </div>
          </div>

          {/* Persistent visual progress bar (animated emerald fill) */}
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden mb-3">
            <div
              className="bg-emerald-600 h-2 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>

          {/* 3 Interactive Level Step Indicators */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {levelLabels.map((lvl, idx) => {
              const isPast = idx < currentLevelIndex;
              const isCurrent = idx === currentLevelIndex;
              const isDone = isPast || (isCurrent && isCompleted);
              const pastFallas = isPast ? (completedResults[idx]?.fallas ?? 0) : null;

              return (
                <div
                  key={lvl.num}
                  className={`flex items-center justify-between p-2 rounded-lg border text-xs transition-all ${
                    isDone
                      ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                      : isCurrent
                      ? 'bg-amber-50/80 border-amber-300 text-amber-950 ring-1 ring-amber-400'
                      : 'bg-slate-50/60 border-slate-200 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                        isDone
                          ? 'bg-emerald-600 text-white'
                          : isCurrent
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {isDone ? '✓' : lvl.num}
                    </span>
                    <span className="font-semibold truncate">
                      <span className="hidden sm:inline">Nivel {lvl.num}: </span>
                      {lvl.name}
                    </span>
                  </div>

                  <span className="text-[11px] font-medium shrink-0 ml-1">
                    {isDone ? (
                      <span className="text-emerald-700 font-semibold">
                        {pastFallas !== null ? (pastFallas === 0 ? 'Completado' : `${pastFallas} fallas`) : 'Resuelto'}
                      </span>
                    ) : isCurrent ? (
                      <span className="text-amber-700 font-bold">En curso</span>
                    ) : (
                      <span className="text-slate-400">Pendiente</span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Top Banner: Current Exercise and Situation */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-6 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 mb-1">
                <span>{exercise.programaFormacion}</span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-500">{exercise.nivelEtiqueta || `Nivel ${exercise.nivel}`}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                Ejercicio {currentLevelIndex + 1} de {totalLevels}: {exercise.nivel === 1 ? 'Nivel Básico' : exercise.nivel === 2 ? 'Nivel Intermedio' : 'Nivel Avanzado'}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Equipo: {[participants.estudiante1, participants.estudiante2, participants.estudiante3].filter(Boolean).join(', ')}
              </p>
            </div>

            <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg border border-slate-200 shrink-0">
              <div className="text-center px-2">
                <span className="block text-xs text-slate-500 font-medium">Nivel actual</span>
                <span className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                  {currentLevelIndex + 1} / {totalLevels}
                </span>
              </div>
              <div className="w-px h-8 bg-slate-200" />
              <div className="text-center px-2">
                <span className="block text-xs text-slate-500 font-medium">Fallas en este nivel</span>
                <span
                  className={`text-lg font-bold font-mono tabular-nums ${
                    currentLevelFailures > 0 ? 'text-rose-600' : 'text-emerald-700'
                  }`}
                >
                  {currentLevelFailures} {currentLevelFailures === 1 ? 'error' : 'errores'}
                </span>
              </div>
            </div>
          </div>

        {exercise.contexto && (
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-600">
            <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-800">Situación Real:</strong> {exercise.contexto}
            </span>
          </div>
        )}
      </div>

      {/* Main Sandbox Layout: Split 2-Zone (Tree Visualization & Card Deck) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left / Center Zone: Visual Tree Canvas (8 columns) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* TIER 1: RAMAS / EFECTOS (Verde suave) */}
          <div
            onClick={() => activeSelectedItem && moveCardTo(activeSelectedItem, 'efectos')}
            className={`p-4 rounded-xl border transition-all ${
              activeSelectedItem
                ? 'border-emerald-400 bg-emerald-50/70 cursor-pointer ring-2 ring-emerald-300'
                : 'border-emerald-200 bg-emerald-50/40'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-emerald-700 text-white flex items-center justify-center text-xs font-bold">
                  ▲
                </span>
                <div>
                  <h2 className="text-sm font-bold text-emerald-950 uppercase tracking-wide">
                    Ramas / Efectos y Consecuencias
                  </h2>
                  <span className="text-xs text-emerald-800">
                    ¿Qué impactos genera el problema central? (Consecuencias directas e indirectas)
                  </span>
                </div>
              </div>
              <span className="text-xs font-mono font-medium text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                {efectosPlaced.length} de {exercise.ramasEfectos.length} ubicados
              </span>
            </div>

            {efectosPlaced.length === 0 ? (
              <div className="border border-dashed border-emerald-300 rounded-lg p-6 text-center text-xs text-emerald-700">
                Arrastra o haz clic en una tarjeta y luego aquí para colocar los <strong className="font-semibold">Efectos</strong>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {efectosPlaced.map(item => (
                  <div
                    key={item.id}
                    className="p-3 bg-white rounded-lg border border-emerald-200 shadow-xs flex items-start justify-between gap-2 text-xs text-slate-800"
                  >
                    <span>{item.text}</span>
                    {!isCompleted && (
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          moveCardTo(item, 'deck');
                        }}
                        className="text-slate-400 hover:text-rose-600 transition p-0.5 cursor-pointer"
                        title="Devolver al banco"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Flow Connector Arrow */}
          <div className="flex justify-center items-center py-0.5 text-slate-400">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <ArrowUp className="w-4 h-4 text-emerald-700" />
              <span>Consecuencia directa generada por el problema central</span>
            </div>
          </div>

          {/* TIER 2: TRONCO / PROBLEMA CENTRAL (Ámbar / Naranja) */}
          <div
            onClick={() => activeSelectedItem && moveCardTo(activeSelectedItem, 'problema')}
            className={`p-4 rounded-xl border transition-all ${
              activeSelectedItem
                ? 'border-amber-400 bg-amber-50/80 cursor-pointer ring-2 ring-amber-300'
                : 'border-amber-300 bg-amber-50/50'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-amber-600 text-white flex items-center justify-center text-xs font-bold">
                  ●
                </span>
                <div>
                  <h2 className="text-sm font-bold text-amber-950 uppercase tracking-wide">
                    Tronco / Problema Central
                  </h2>
                  <span className="text-xs text-amber-800">
                    La situación negativa principal que se busca resolver (1 problema focal)
                  </span>
                </div>
              </div>
              <span className="text-xs font-mono font-medium text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                {problemaPlaced.length} de 1 ubicado
              </span>
            </div>

            {problemaPlaced.length === 0 ? (
              <div className="border border-dashed border-amber-300 rounded-lg p-5 text-center text-xs text-amber-800">
                Selecciona aquí la tarjeta que representa el <strong className="font-semibold">Problema Central</strong>
              </div>
            ) : (
              <div className="space-y-2">
                {problemaPlaced.map(item => (
                  <div
                    key={item.id}
                    className="p-3.5 bg-white rounded-lg border-2 border-amber-300 shadow-xs flex items-start justify-between gap-2 text-xs font-semibold text-slate-900"
                  >
                    <span>{item.text}</span>
                    {!isCompleted && (
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          moveCardTo(item, 'deck');
                        }}
                        className="text-slate-400 hover:text-rose-600 transition p-0.5 cursor-pointer font-normal"
                        title="Devolver al banco"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Flow Connector Arrow */}
          <div className="flex justify-center items-center py-0.5 text-slate-400">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <ArrowUp className="w-4 h-4 text-amber-600" />
              <span>Las causas raíz provocan que el problema ocurra</span>
            </div>
          </div>

          {/* TIER 3: RAÍCES / CAUSAS (Rojizo / Tierra) */}
          <div
            onClick={() => activeSelectedItem && moveCardTo(activeSelectedItem, 'causas')}
            className={`p-4 rounded-xl border transition-all ${
              activeSelectedItem
                ? 'border-rose-400 bg-rose-50/70 cursor-pointer ring-2 ring-rose-300'
                : 'border-rose-200 bg-rose-50/40'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-rose-700 text-white flex items-center justify-center text-xs font-bold">
                  ▼
                </span>
                <div>
                  <h2 className="text-sm font-bold text-rose-950 uppercase tracking-wide">
                    Raíces / Causas de Origen
                  </h2>
                  <span className="text-xs text-rose-800">
                    ¿Por qué sucede el problema? (Causas directas y raíces estructurales)
                  </span>
                </div>
              </div>
              <span className="text-xs font-mono font-medium text-rose-800 bg-rose-100 px-2 py-0.5 rounded">
                {causasPlaced.length} de {exercise.raizCausa.length} ubicadas
              </span>
            </div>

            {causasPlaced.length === 0 ? (
              <div className="border border-dashed border-rose-300 rounded-lg p-6 text-center text-xs text-rose-700">
                Arrastra o haz clic en una tarjeta y luego aquí para colocar las <strong className="font-semibold">Causas Raíz</strong>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {causasPlaced.map(item => (
                  <div
                    key={item.id}
                    className="p-3 bg-white rounded-lg border border-rose-200 shadow-xs flex items-start justify-between gap-2 text-xs text-slate-800"
                  >
                    <span>{item.text}</span>
                    {!isCompleted && (
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          moveCardTo(item, 'deck');
                        }}
                        className="text-slate-400 hover:text-rose-600 transition p-0.5 cursor-pointer"
                        title="Devolver al banco"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Zone: Card Deck & Control Panel (4 columns) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Card Bank */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex-1 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Banco de Elementos</h3>
                <span className="text-xs text-slate-500">
                  {deck.length} pendientes por clasificar
                </span>
              </div>
              {deck.length < 1 + exercise.raizCausa.length + exercise.ramasEfectos.length && !isCompleted && (
                <button
                  onClick={resetPlacements}
                  className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 transition cursor-pointer"
                  title="Reiniciar ubicaciones"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reiniciar</span>
                </button>
              )}
            </div>

            {deck.length === 0 ? (
              <div className="p-6 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200 flex-1 flex flex-col items-center justify-center">
                <CheckCircle className="w-8 h-8 text-emerald-600 mb-2" />
                <p className="text-xs font-semibold text-slate-700">¡Todos los elementos colocados!</p>
                <p className="text-xs text-slate-500 mt-1">
                  Revisa tu árbol en equipo y presiona el botón inferior para verificar la solución.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 overflow-y-auto max-h-[380px] pr-1">
                {deck.map(item => {
                  const isSelected = selectedCardId === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleCardClick(item)}
                      className={`p-3 rounded-lg border text-xs cursor-pointer transition ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-50/90 ring-2 ring-emerald-500 text-slate-900 font-medium shadow-xs'
                          : 'border-slate-200 bg-slate-50/70 hover:bg-white hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <p className="leading-snug">{item.text}</p>
                      <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center justify-between gap-1 text-[11px]">
                        <span className="text-slate-400">Asignar a:</span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              moveCardTo(item, 'efectos');
                            }}
                            className="px-2 py-0.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 rounded font-semibold cursor-pointer"
                          >
                            Efecto
                          </button>
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              moveCardTo(item, 'problema');
                            }}
                            className="px-2 py-0.5 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded font-semibold cursor-pointer"
                          >
                            Problema
                          </button>
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              moveCardTo(item, 'causas');
                            }}
                            className="px-2 py-0.5 bg-rose-100 hover:bg-rose-200 text-rose-900 rounded font-semibold cursor-pointer"
                          >
                            Causa
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Validation Feedback */}
            {validationResult && !validationResult.isCorrect && (
              <div className="mt-4 p-3.5 rounded-lg bg-rose-50 border border-rose-200">
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-900 mb-1">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Se detectaron fallas en la clasificación</span>
                </div>
                <p className="text-xs text-rose-800 mb-2 leading-relaxed">
                  Esta revisión sumó <strong>1 falla</strong> al nivel actual. Revisa los siguientes errores con tu equipo:
                </p>
                <div className="space-y-1.5 max-h-36 overflow-y-auto text-[11px] text-rose-900">
                  {validationResult.errors.map((err, i) => (
                    <div key={i} className="p-1.5 bg-white/70 rounded border border-rose-100">
                      <span className="font-semibold block">{err.text}</span>
                      <span className="text-slate-500">
                        Puesto en: <strong className="text-rose-700">{err.placement}</strong> → Debería ser: <strong className="text-emerald-700">{err.expected}</strong>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Success Feedback */}
            {isCompleted && (
              <div className="mt-4 p-4 rounded-lg bg-emerald-50 border border-emerald-200">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 mb-1">
                  <Sparkles className="w-4 h-4 text-emerald-700" />
                  <span>¡Árbol de Problemas Resuelto con Éxito!</span>
                </div>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  Excelente lógica. Identificaron adecuadamente las raíces causales y las ramificaciones de consecuencias.
                </p>
              </div>
            )}

            {/* Pedagogical Hint button */}
            {exercise.pistas && exercise.pistas.length > 0 && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setShowHint(prev => !prev)}
                  className="flex items-center gap-1.5 text-xs font-medium text-emerald-800 hover:text-emerald-950 transition cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>{showHint ? 'Ocultar pista metodológica' : 'Ver pista metodológica (sin penalización)'}</span>
                </button>
                {showHint && (
                  <div className="mt-2 p-2.5 bg-amber-50 rounded border border-amber-200 text-xs text-amber-900">
                    <p className="italic">💡 {exercise.pistas[hintIndex % exercise.pistas.length]}</p>
                    {exercise.pistas.length > 1 && (
                      <button
                        onClick={() => setHintIndex(prev => prev + 1)}
                        className="text-[11px] text-amber-800 underline mt-1 block"
                      >
                        Siguiente pista →
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-5 pt-3 border-t border-slate-100 flex flex-col gap-2">
              {!isCompleted ? (
                <button
                  type="button"
                  onClick={handleValidate}
                  className="w-full py-2.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <TreePine className="w-4 h-4" />
                  <span>Verificar Solución del Árbol</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAdvance}
                  className="w-full py-2.5 text-xs font-bold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>
                    {currentLevelIndex + 1 < totalLevels
                      ? `Avanzar al Ejercicio ${currentLevelIndex + 2} (${currentLevelIndex + 1 === 1 ? 'Nivel Intermedio' : 'Nivel Avanzado'})`
                      : 'Finalizar Taller y Ver Calificación Oficial'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
};
