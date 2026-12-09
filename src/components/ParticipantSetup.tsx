import React, { useState } from 'react';
import { ParticipantGroup, ProblemTreeExercise } from '../types';
import { exportExercisesToExcel } from '../utils/excel';
import {
  Users,
  BookOpen,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  Megaphone,
  Truck,
  TrendingUp,
  Download,
  FileSpreadsheet
} from 'lucide-react';

interface ParticipantSetupProps {
  exercises: ProblemTreeExercise[];
  programs: string[];
  onStartEvaluation: (
    participants: ParticipantGroup,
    selectedExercises: [ProblemTreeExercise, ProblemTreeExercise, ProblemTreeExercise]
  ) => void;
  onOpenExcelManager: () => void;
}

const LINEAS_PRINCIPALES = [
  {
    id: 'Mercadeo',
    nombre: 'Mercadeo',
    descripcion: 'Marketing digital, embudos de conversión, posicionamiento de marca y análisis de audiencias.',
    icon: Megaphone,
    colorBorder: 'border-emerald-300 hover:border-emerald-500',
    colorBgActive: 'bg-emerald-50/90 border-emerald-600 ring-2 ring-emerald-500'
  },
  {
    id: 'Logística',
    nombre: 'Logística',
    descripcion: 'Cadena de suministro, exactitud de inventarios (WMS), cadena de frío y transporte de última milla.',
    icon: Truck,
    colorBorder: 'border-blue-300 hover:border-blue-500',
    colorBgActive: 'bg-blue-50/90 border-blue-600 ring-2 ring-blue-500'
  },
  {
    id: 'Ventas',
    nombre: 'Ventas',
    descripcion: 'Gestión comercial B2B/B2C, cierre de ventas, venta consultiva, retención y fidelización de clientes.',
    icon: TrendingUp,
    colorBorder: 'border-amber-300 hover:border-amber-500',
    colorBgActive: 'bg-amber-50/90 border-amber-600 ring-2 ring-amber-500'
  }
];

export const ParticipantSetup: React.FC<ParticipantSetupProps> = ({
  exercises,
  programs,
  onStartEvaluation,
  onOpenExcelManager
}) => {
  const [estudiante1, setEstudiante1] = useState('');
  const [estudiante2, setEstudiante2] = useState('');
  const [estudiante3, setEstudiante3] = useState('');
  const [institucion, setInstitucion] = useState('SENA / Institución Educativa');
  const [grupoFicha, setGrupoFicha] = useState('Ficha 2839102');
  const [selectedProgram, setSelectedProgram] = useState<string>(
    programs.includes('Mercadeo') ? 'Mercadeo' : (programs[0] || 'Mercadeo')
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filter exercises by program
  const programExercises = exercises.filter(
    ex => ex.programaFormacion.toLowerCase() === selectedProgram.toLowerCase()
  );

  const n1Exercise = programExercises.find(ex => ex.nivel === 1) || exercises.find(ex => ex.nivel === 1);
  const n2Exercise = programExercises.find(ex => ex.nivel === 2) || exercises.find(ex => ex.nivel === 2);
  const n3Exercise = programExercises.find(ex => ex.nivel === 3) || exercises.find(ex => ex.nivel === 3);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!estudiante1.trim()) {
      setErrorMsg('Debe ingresar al menos el nombre del primer estudiante participante.');
      return;
    }

    if (!n1Exercise || !n2Exercise || !n3Exercise) {
      setErrorMsg(`La línea "${selectedProgram}" debe tener al menos un ejercicio de cada nivel (1, 2 y 3). Revisa el banco de preguntas.`);
      return;
    }

    setErrorMsg(null);
    onStartEvaluation(
      {
        estudiante1: estudiante1.trim(),
        estudiante2: estudiante2.trim(),
        estudiante3: estudiante3.trim(),
        programaFormacion: selectedProgram,
        institucion: institucion.trim(),
        grupoFicha: grupoFicha.trim(),
        fecha: new Date().toLocaleDateString('es-CO')
      },
      [n1Exercise, n2Exercise, n3Exercise]
    );
  };

  const handleDownloadPreloadedExcel = () => {
    exportExercisesToExcel(exercises, 'banco_preguntas_mercadeo_logistica_ventas.xlsx');
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      {/* Hero Welcome */}
      <div className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Taller de Evaluación: Árbol de Problemas
        </h1>
        <p className="mt-2 text-base text-slate-600 max-w-2xl mx-auto">
          Práctica colaborativa en grupo de hasta 3 estudiantes. Seleccionen su línea de formación
          (<strong className="text-slate-800">Mercadeo</strong>, <strong className="text-slate-800">Logística</strong> o <strong className="text-slate-800">Ventas</strong>)
          y resuelvan los 3 niveles de complejidad con preguntas precargadas.
        </p>
      </div>

      {/* Feature Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="text-emerald-700 font-semibold text-sm flex items-center gap-2 mb-2">
            <Users className="w-4 h-4" />
            <span>Trabajo en Equipo</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Regístrense hasta 3 participantes. La nota final es grupal y se reflejará en el informe oficial PDF.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="text-emerald-700 font-semibold text-sm flex items-center gap-2 mb-2">
            <BookOpen className="w-4 h-4" />
            <span>3 Líneas Especializadas</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Banco precargado enfocado en Mercadeo, Logística y Ventas con 3 niveles progresivos.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="text-emerald-700 font-semibold text-sm flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4" />
            <span>Calificación por Fallas</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Inicia en 5.0. Cada intento fallido descuenta según el nivel (N1: -0.3, N2: -0.4, N3: -0.5).
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
        {/* Step 1: Selection of Line of Formation (Mercadeo, Logística, Ventas) */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                1. Selecciona tu Línea de Formación
              </h2>
              <p className="text-xs text-slate-500">
                Elige el área técnica sobre la cual tu equipo resolverá los casos de estudio.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadPreloadedExcel}
              className="text-xs text-emerald-800 hover:text-emerald-950 font-medium flex items-center gap-1.5 underline cursor-pointer self-start sm:self-auto"
              title="Descargar las preguntas en formato Excel para compartir con los estudiantes"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar Banco en Excel (.xlsx)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {LINEAS_PRINCIPALES.map(linea => {
              const isSelected = selectedProgram.toLowerCase() === linea.nombre.toLowerCase();
              const Icon = linea.icon;
              const countInLine = exercises.filter(
                e => e.programaFormacion.toLowerCase() === linea.nombre.toLowerCase()
              ).length;

              return (
                <div
                  key={linea.id}
                  onClick={() => setSelectedProgram(linea.nombre)}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition flex flex-col justify-between ${
                    isSelected
                      ? linea.colorBgActive
                      : `bg-slate-50/70 ${linea.colorBorder} hover:bg-white`
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 shadow-xs flex items-center justify-center text-slate-800">
                        <Icon className="w-4 h-4 text-emerald-700" />
                      </div>
                      {isSelected ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <span className="w-4 h-4 rounded-full border border-slate-300" />
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mb-1">
                      {linea.nombre}
                    </h3>
                    <p className="text-[11px] text-slate-600 leading-snug mb-3">
                      {linea.descripcion}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-medium">Ejercicios disponibles:</span>
                    <span className="font-bold text-slate-800 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                      {countInLine} casos
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 2: Student registration */}
        <div className="border-t border-slate-200 pt-6 mb-6">
          <div className="pb-3 mb-4">
            <h2 className="text-lg font-bold text-slate-900">2. Registro de Integrantes del Grupo</h2>
            <p className="text-xs text-slate-500">
              Registra de 1 a 3 estudiantes. Sus nombres aparecerán en el informe y certificado oficial en PDF.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{errorMsg}</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Estudiante 1 (Obligatorio) *
              </label>
              <input
                type="text"
                required
                value={estudiante1}
                onChange={e => setEstudiante1(e.target.value)}
                placeholder="Ej: Laura Sofía Mendoza"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Estudiante 2 (Opcional)
              </label>
              <input
                type="text"
                value={estudiante2}
                onChange={e => setEstudiante2(e.target.value)}
                placeholder="Ej: Carlos Andrés Gómez"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Estudiante 3 (Opcional)
              </label>
              <input
                type="text"
                value={estudiante3}
                onChange={e => setEstudiante3(e.target.value)}
                placeholder="Ej: Valentina Morales"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Institución Educativa
              </label>
              <input
                type="text"
                value={institucion}
                onChange={e => setInstitucion(e.target.value)}
                placeholder="SENA / Universidad"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Grupo / Ficha / Código
              </label>
              <input
                type="text"
                value={grupoFicha}
                onChange={e => setGrupoFicha(e.target.value)}
                placeholder="Ficha 2839102"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent transition"
              />
            </div>
          </div>
        </div>

        {/* Selected 3 Exercises Preview for the chosen line */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-8">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Casos asignados para la línea de {selectedProgram} (3 niveles de complejidad)
            </h3>
            <button
              type="button"
              onClick={onOpenExcelManager}
              className="text-xs font-medium text-emerald-800 hover:text-emerald-950 underline cursor-pointer"
            >
              Ver banco completo en Excel
            </button>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-start gap-2.5 bg-white p-2.5 rounded border border-slate-200">
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded shrink-0">
                Nivel 1 (Básico)
              </span>
              <p className="text-xs text-slate-700 font-medium truncate">
                {n1Exercise?.problema || 'Cargando ejercicio de nivel 1...'}
              </p>
            </div>

            <div className="flex items-start gap-2.5 bg-white p-2.5 rounded border border-slate-200">
              <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded shrink-0">
                Nivel 2 (Intermedio)
              </span>
              <p className="text-xs text-slate-700 font-medium truncate">
                {n2Exercise?.problema || 'Cargando ejercicio de nivel 2...'}
              </p>
            </div>

            <div className="flex items-start gap-2.5 bg-white p-2.5 rounded border border-slate-200">
              <span className="text-xs font-bold text-rose-800 bg-rose-50 px-2 py-0.5 rounded shrink-0">
                Nivel 3 (Avanzado)
              </span>
              <p className="text-xs text-slate-700 font-medium truncate">
                {n3Exercise?.problema || 'Cargando ejercicio de nivel 3...'}
              </p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Al finalizar se habilitará la etapa de objetivos con IA y la descarga del PDF oficial</span>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-7 py-3 text-sm font-bold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg shadow-sm transition cursor-pointer"
          >
            Iniciar Taller en {selectedProgram} (3 Niveles) →
          </button>
        </div>
      </form>
    </div>
  );
};
