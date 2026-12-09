import React from 'react';
import { GroupEvaluationReport } from '../types';
import { generateEvaluationPDF } from '../utils/pdfGenerator';
import {
  Download,
  Users,
  Award,
  CheckCircle2,
  Calendar,
  Building,
  GraduationCap,
  ArrowUp,
  FileText,
  RotateCcw
} from 'lucide-react';

interface EvaluationSummaryProps {
  report: GroupEvaluationReport;
  onNewEvaluation: () => void;
  onGoToObjectives?: () => void;
}

export const EvaluationSummary: React.FC<EvaluationSummaryProps> = ({
  report,
  onNewEvaluation,
  onGoToObjectives
}) => {
  const students = [
    report.participantes.estudiante1,
    report.participantes.estudiante2,
    report.participantes.estudiante3
  ].filter(Boolean);

  const handleDownloadPDF = () => {
    generateEvaluationPDF(report);
  };

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'Excelente':
        return 'text-emerald-800 bg-emerald-50 border-emerald-200';
      case 'Sobresaliente':
        return 'text-sky-800 bg-sky-50 border-sky-200';
      case 'Aceptable':
        return 'text-amber-800 bg-amber-50 border-amber-200';
      default:
        return 'text-rose-800 bg-rose-50 border-rose-200';
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 mb-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 mb-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>Evaluación Práctica Completada</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-500">3 Ejercicios Resueltos</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Calificación Oficial del Grupo
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Metodología de Marco Lógico · Taller de Árbol de Problemas
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleDownloadPDF}
              className="px-5 py-2.5 text-xs font-bold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg shadow-xs transition flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Descargar Informe en PDF</span>
            </button>
            <button
              onClick={onNewEvaluation}
              className="px-4 py-2.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Nuevo Taller</span>
            </button>
          </div>
        </div>

        {/* Group Score Card & Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6">
          {/* Main Score Box (4 cols) */}
          <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center text-center">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              Calificación Grupal Ponderada
            </span>
            <div className="flex items-baseline gap-1 my-2">
              <span className="text-5xl font-black text-slate-900 font-mono tracking-tight">
                {report.calificacionFinal.toFixed(1)}
              </span>
              <span className="text-lg font-bold text-slate-500">/ 5.0</span>
            </div>
            <div className="text-xs font-mono font-semibold text-slate-600 mb-3">
              Equivalente al {report.porcentaje}% de efectividad
            </div>
            <div className={`px-4 py-1.5 rounded-full text-xs font-bold border ${getStatusColor(report.estado)}`}>
              {report.estado.toUpperCase()}
            </div>
          </div>

          {/* Group Info & Rubric Breakdown (8 cols) */}
          <div className="lg:col-span-8 flex flex-col justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div className="bg-white p-3.5 rounded-lg border border-slate-200">
                <span className="text-xs text-slate-500 font-medium flex items-center gap-1.5 mb-1">
                  <Users className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Estudiantes Evaluados ({students.length})</span>
                </span>
                <ul className="text-xs font-semibold text-slate-800 space-y-0.5">
                  {students.map((name, i) => (
                    <li key={i}>• {name}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-white p-3.5 rounded-lg border border-slate-200 text-xs">
                <span className="text-slate-500 font-medium flex items-center gap-1.5 mb-1">
                  <GraduationCap className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Programa y Ficha</span>
                </span>
                <p className="font-semibold text-slate-800">{report.participantes.programaFormacion}</p>
                <p className="text-slate-500">{report.participantes.institucion} · {report.participantes.grupoFicha}</p>
              </div>
            </div>

            {/* Rubric Breakdown Table */}
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
              <div className="px-3.5 py-2 bg-slate-100/70 border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase tracking-wider flex justify-between">
                <span>Rúbrica de deducción por fallas</span>
                <span>Fórmula: 5.0 - Deducciones</span>
              </div>
              <div className="p-3 text-xs divide-y divide-slate-100">
                <div className="py-1.5 flex items-center justify-between">
                  <span className="text-slate-600">Nivel 1 (Básico): {report.fallasPorNivel.nivel1} errores</span>
                  <span className="font-mono text-slate-800">
                    -{ (report.fallasPorNivel.nivel1 * 0.3).toFixed(1) } pts (-0.3 por falla)
                  </span>
                </div>
                <div className="py-1.5 flex items-center justify-between">
                  <span className="text-slate-600">Nivel 2 (Intermedio): {report.fallasPorNivel.nivel2} errores</span>
                  <span className="font-mono text-slate-800">
                    -{ (report.fallasPorNivel.nivel2 * 0.4).toFixed(1) } pts (-0.4 por falla)
                  </span>
                </div>
                <div className="py-1.5 flex items-center justify-between">
                  <span className="text-slate-600">Nivel 3 (Avanzado): {report.fallasPorNivel.nivel3} errores</span>
                  <span className="font-mono text-slate-800">
                    -{ (report.fallasPorNivel.nivel3 * 0.5).toFixed(1) } pts (-0.5 por falla)
                  </span>
                </div>
                <div className="pt-2 flex items-center justify-between font-bold text-slate-900">
                  <span>Total de fallas acumuladas: {report.fallasPorNivel.total}</span>
                  <span className="text-emerald-800">Nota Final: {report.calificacionFinal.toFixed(1)} / 5.0</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pedagogical Observations */}
        <div className="mt-6 p-4 rounded-lg bg-emerald-50/60 border border-emerald-200 text-xs text-emerald-950">
          <strong className="font-bold block mb-1">Observaciones del Informe:</strong>
          <p className="leading-relaxed">{report.observaciones}</p>
        </div>
      </div>

      {/* 3 Solved Exercises Visualization */}
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Árboles de Problemas Resueltos</h2>
            <p className="text-xs text-slate-500">
              Estructura causa-efecto validada para los 3 ejercicios del taller.
            </p>
          </div>
          <button
            onClick={handleDownloadPDF}
            className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline flex items-center gap-1 cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>Descargar todo en PDF listo para imprimir</span>
          </button>
        </div>

        {report.ejerciciosResueltos.map((res, index) => {
          const ex = res.exercise;
          return (
            <div
              key={index}
              className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 mb-5">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 mb-0.5">
                    <span>Ejercicio #{index + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-500">{ex.nivelEtiqueta || `Nivel ${ex.nivel}`}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {ex.programaFormacion}
                  </h3>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <span className="text-slate-500 font-medium">
                    Fallas cometidas:{' '}
                    <strong className={res.fallas === 0 ? 'text-emerald-700' : 'text-rose-700'}>
                      {res.fallas}
                    </strong>
                  </span>
                  <span className="text-slate-300">|</span>
                  <span className="text-slate-500 font-medium">
                    Tiempo:{' '}
                    <strong className="text-slate-800">
                      {Math.floor(res.tiempoSegundos / 60)}m {res.tiempoSegundos % 60}s
                    </strong>
                  </span>
                </div>
              </div>

              {/* Solved Tree Diagram */}
              <div className="space-y-3">
                {/* 1. Ramas / Efectos */}
                <div className="p-4 rounded-lg bg-emerald-50/60 border border-emerald-200">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 mb-2">
                    <span className="text-emerald-700 font-black">▲</span>
                    <span>RAMAS / EFECTOS (Consecuencias generadas)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                    {ex.ramasEfectos.map((ef, i) => (
                      <div key={i} className="p-2.5 bg-white rounded border border-emerald-100 shadow-xs">
                        • {ef}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Connector Arrow */}
                <div className="flex justify-center text-slate-400">
                  <ArrowUp className="w-4 h-4 text-emerald-700" />
                </div>

                {/* 2. Tronco / Problema Central */}
                <div className="p-4 rounded-lg bg-amber-50 border border-amber-300">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 mb-1.5">
                    <span className="text-amber-700 font-black">●</span>
                    <span>TRONCO / PROBLEMA CENTRAL</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 p-2.5 bg-white rounded border border-amber-200">
                    {ex.problema}
                  </p>
                </div>

                {/* Connector Arrow */}
                <div className="flex justify-center text-slate-400">
                  <ArrowUp className="w-4 h-4 text-amber-600" />
                </div>

                {/* 3. Raíces / Causas */}
                <div className="p-4 rounded-lg bg-rose-50/60 border border-rose-200">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-rose-900 mb-2">
                    <span className="text-rose-700 font-black">▼</span>
                    <span>RAÍCES / CAUSAS (Orígenes y motivos directos)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                    {ex.raizCausa.map((cs, i) => (
                      <div key={i} className="p-2.5 bg-white rounded border border-rose-100 shadow-xs">
                        • {cs}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stage 2 Objectives & AI Bloom Validation Card */}
      <div className="mt-8 bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 mb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 mb-0.5">
              <span>Etapa 2 del Taller</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-500 font-normal">Validación con IA (Taxonomía de Bloom)</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Objetivos de Proyecto Formulados
            </h3>
          </div>

          {onGoToObjectives && (
            <button
              onClick={onGoToObjectives}
              className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-xs transition cursor-pointer"
            >
              🎯 Construir o Editar Objetivos con IA
            </button>
          )}
        </div>

        {report.objetivosConstruidos && report.objetivosConstruidos.some(o => o.objetivoGeneral) ? (
          <div className="space-y-4">
            {report.objetivosConstruidos.map((obj, i) => {
              if (!obj.objetivoGeneral) return null;
              const val = obj.validationGeneral;

              return (
                <div key={i} className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <span className="font-bold text-slate-900">
                      Ejercicio #{i + 1} (Nivel {obj.exerciseLevel}) · Objetivo General:
                    </span>
                    {val && (
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold font-mono ${val.isApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                        Puntaje IA: {val.overallScore}/100 · Nivel Bloom: {val.bloomVerb.bloomLevel}
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-emerald-950 bg-white p-3 rounded border border-slate-200 leading-relaxed mb-2">
                    "{obj.objetivoGeneral}"
                  </p>
                  {val && (
                    <div className="text-[11px] text-slate-600 flex flex-wrap gap-2 pt-1 border-t border-slate-200/60">
                      <span><strong>Verbo:</strong> {val.bloomVerb.verb} ({val.bloomVerb.isInfinitive ? '✓ Infinitivo' : '✗ No infinitivo'})</span>
                      <span>·</span>
                      <span><strong>Partes:</strong> [Qué: {val.parts.que.present ? '✓' : '✗'}] [Cómo: {val.parts.como.present ? '✓' : '✗'}] [Para Qué: {val.parts.paraQue.present ? '✓' : '✗'}]</span>
                      <span>·</span>
                      <span className="text-slate-700 italic">IA: {val.generalFeedback}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-6 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
            <p className="text-xs text-slate-600 mb-3">
              Aún no has formulado los objetivos para este taller.
              La IA evaluará el uso de la Taxonomía de Bloom y las 4 partes estructurales.
            </p>
            {onGoToObjectives && (
              <button
                onClick={onGoToObjectives}
                className="px-5 py-2 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg transition cursor-pointer"
              >
                Comenzar Etapa de Objetivos con IA →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

