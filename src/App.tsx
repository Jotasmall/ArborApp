import React, { useState, useEffect } from 'react';
import {
  AppTab,
  ProblemTreeExercise,
  ParticipantGroup,
  SolvedExerciseResult,
  GroupEvaluationReport,
  ConstructedObjective
} from './types';
import { DEFAULT_EXERCISES, PRELOADED_PROGRAMS } from './data/defaultExercises';
import { calculateGroupScore } from './utils/scoring';
import { Header } from './components/Header';
import { ParticipantSetup } from './components/ParticipantSetup';
import { ProblemTreeInteractive } from './components/ProblemTreeInteractive';
import { ObjectiveBuilder } from './components/ObjectiveBuilder';
import { EvaluationSummary } from './components/EvaluationSummary';
import { ExcelManager } from './components/ExcelManager';
import { TheoryGuide } from './components/TheoryGuide';

const STORAGE_KEY_EXERCISES = 'arboris_exercises_bank_v2';
const STORAGE_KEY_REPORT = 'arboris_latest_report_v2';
const STORAGE_KEY_OBJECTIVES = 'arboris_objectives_bank_v2';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('evaluacion');

  // Exercise bank state
  const [exercises, setExercises] = useState<ProblemTreeExercise[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_EXERCISES);
      if (saved) {
        const parsed = JSON.parse(saved);
        const hasRequired = Array.isArray(parsed) &&
                            parsed.some((e: any) => e.programaFormacion === 'Mercadeo') &&
                            parsed.some((e: any) => e.programaFormacion === 'Ventas');
        if (hasRequired) return parsed;
      }
    } catch (e) {
      console.error('Error loading exercises from localStorage', e);
    }
    return DEFAULT_EXERCISES;
  });

  // Current evaluation session state
  const [participants, setParticipants] = useState<ParticipantGroup | null>(null);
  const [sessionExercises, setSessionExercises] = useState<
    [ProblemTreeExercise, ProblemTreeExercise, ProblemTreeExercise] | null
  >(null);
  const [currentLevelIndex, setCurrentLevelIndex] = useState<number>(0);
  const [currentLevelFailures, setCurrentLevelFailures] = useState<number>(0);
  const [solvedResults, setSolvedResults] = useState<SolvedExerciseResult[]>([]);

  // Constructed objectives state
  const [constructedObjectives, setConstructedObjectives] = useState<ConstructedObjective[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_OBJECTIVES);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading objectives from localStorage', e);
    }
    return [];
  });

  // Finished group report
  const [groupReport, setGroupReport] = useState<GroupEvaluationReport | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_REPORT);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading report from localStorage', e);
    }
    return null;
  });

  // Save exercises to localStorage
  const handleUpdateExercises = (newExercises: ProblemTreeExercise[]) => {
    setExercises(newExercises);
    localStorage.setItem(STORAGE_KEY_EXERCISES, JSON.stringify(newExercises));
  };

  const handleResetToDefaults = () => {
    if (window.confirm('¿Deseas restablecer el banco a las preguntas originales del sistema?')) {
      setExercises(DEFAULT_EXERCISES);
      localStorage.setItem(STORAGE_KEY_EXERCISES, JSON.stringify(DEFAULT_EXERCISES));
    }
  };

  // Start new evaluation session
  const handleStartEvaluation = (
    group: ParticipantGroup,
    selected: [ProblemTreeExercise, ProblemTreeExercise, ProblemTreeExercise]
  ) => {
    setParticipants(group);
    setSessionExercises(selected);
    setCurrentLevelIndex(0);
    setCurrentLevelFailures(0);
    setSolvedResults([]);
    setConstructedObjectives([]);
    setActiveTab('taller');
  };

  // Record a failure on current level
  const handleRecordFailure = () => {
    setCurrentLevelFailures(prev => prev + 1);
  };

  // Level completed successfully
  const handleLevelCompleted = (result: SolvedExerciseResult) => {
    const updated = [...solvedResults, result];
    setSolvedResults(updated);

    if (currentLevelIndex + 1 < 3) {
      // Advance to next level
      setCurrentLevelIndex(prev => prev + 1);
      setCurrentLevelFailures(0);
    } else {
      // Completed all 3 exercises! Generate official group report
      if (participants) {
        const report = calculateGroupScore(participants, updated);
        if (constructedObjectives.length > 0) {
          report.objetivosConstruidos = constructedObjectives;
        }
        setGroupReport(report);
        localStorage.setItem(STORAGE_KEY_REPORT, JSON.stringify(report));
        // Direct transition to Stage 2: Objectives Construction with Bloom AI!
        setActiveTab('objetivos');
      }
    }
  };

  // Handle saving objectives from ObjectiveBuilder
  const handleSaveObjectives = (objs: ConstructedObjective[]) => {
    setConstructedObjectives(objs);
    localStorage.setItem(STORAGE_KEY_OBJECTIVES, JSON.stringify(objs));
    if (groupReport) {
      const updatedReport: GroupEvaluationReport = {
        ...groupReport,
        objetivosConstruidos: objs
      };
      setGroupReport(updatedReport);
      localStorage.setItem(STORAGE_KEY_REPORT, JSON.stringify(updatedReport));
    }
  };

  const handleNewEvaluation = () => {
    setParticipants(null);
    setSessionExercises(null);
    setCurrentLevelIndex(0);
    setCurrentLevelFailures(0);
    setSolvedResults([]);
    setConstructedObjectives([]);
    setActiveTab('evaluacion');
  };

  // Available unique training programs
  const availablePrograms = Array.from(
    new Set([...PRELOADED_PROGRAMS, ...exercises.map(e => e.programaFormacion)])
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        hasFinishedSession={groupReport !== null}
        onNewEvaluation={handleNewEvaluation}
      />

      <main className="flex-1">
        {/* TAB 1: Initial Setup & Student Registration */}
        {activeTab === 'evaluacion' && (
          <ParticipantSetup
            exercises={exercises}
            programs={availablePrograms}
            onStartEvaluation={handleStartEvaluation}
            onOpenExcelManager={() => setActiveTab('banco-preguntas')}
          />
        )}

        {/* TAB 2: Interactive Problem Tree Workshop (3 progressive levels) */}
        {activeTab === 'taller' && sessionExercises && participants && (
          <ProblemTreeInteractive
            exercise={sessionExercises[currentLevelIndex]}
            currentLevelIndex={currentLevelIndex}
            totalLevels={3}
            participants={participants}
            currentLevelFailures={currentLevelFailures}
            onRecordFailure={handleRecordFailure}
            onLevelCompleted={handleLevelCompleted}
            completedResults={solvedResults}
            allExercises={sessionExercises}
          />
        )}

        {/* TAB 3: Etapa de Construcción de Objetivos con Validación IA (Taxonomía de Bloom) */}
        {activeTab === 'objetivos' && solvedResults.length > 0 && participants && (
          <ObjectiveBuilder
            solvedExercises={solvedResults}
            participants={participants}
            savedObjectives={constructedObjectives}
            onSaveObjectives={handleSaveObjectives}
            onProceedToReport={() => setActiveTab('reporte-pdf')}
          />
        )}

        {/* TAB 4: Question Bank & Excel Upload / Download */}
        {activeTab === 'banco-preguntas' && (
          <ExcelManager
            exercises={exercises}
            onUpdateExercises={handleUpdateExercises}
            onResetToDefaults={handleResetToDefaults}
          />
        )}

        {/* TAB 5: Didactic Theory Guide */}
        {activeTab === 'teoria' && <TheoryGuide />}

        {/* TAB 6: Group Score & PDF Download */}
        {activeTab === 'reporte-pdf' && groupReport && (
          <EvaluationSummary
            report={groupReport}
            onNewEvaluation={handleNewEvaluation}
            onGoToObjectives={() => setActiveTab('objetivos')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 no-print">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>Arboris · Taller Pedagógico de Árbol de Problemas y Marco Lógico</span>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Soporte Excel .xlsx / .csv</span>
            <span aria-hidden="true">·</span>
            <span>Generador de Informes PDF</span>
            <span aria-hidden="true">·</span>
            <span>Rúbrica de Calificación por Fallas</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
