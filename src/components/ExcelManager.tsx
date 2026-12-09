import React, { useState, useRef } from 'react';
import { ProblemTreeExercise, ExerciseLevel } from '../types';
import {
  parseExcelFile,
  downloadExcelTemplate,
  exportExercisesToExcel
} from '../utils/excel';
import {
  FileSpreadsheet,
  Upload,
  Download,
  Plus,
  Trash2,
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  RotateCcw,
  Table
} from 'lucide-react';

interface ExcelManagerProps {
  exercises: ProblemTreeExercise[];
  onUpdateExercises: (newExercises: ProblemTreeExercise[]) => void;
  onResetToDefaults: () => void;
}

export const ExcelManager: React.FC<ExcelManagerProps> = ({
  exercises,
  onUpdateExercises,
  onResetToDefaults
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterProgram, setFilterProgram] = useState<string>('todos');
  const [filterLevel, setFilterLevel] = useState<string>('todos');
  const [importStatus, setImportStatus] = useState<{
    success: boolean;
    message: string;
    errors?: string[];
  } | null>(null);

  // Modal for manual addition
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newProblema, setNewProblema] = useState('');
  const [newCausas, setNewCausas] = useState('');
  const [newEfectos, setNewEfectos] = useState('');
  const [newPrograma, setNewPrograma] = useState('Mercadeo');
  const [newNivel, setNewNivel] = useState<ExerciseLevel>(1);

  // Extract unique programs
  const uniquePrograms = Array.from(new Set(exercises.map(e => e.programaFormacion)));

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const buffer = ev.target?.result;
        if (!buffer || !(buffer instanceof ArrayBuffer)) {
          setImportStatus({
            success: false,
            message: 'Error al leer el archivo. Intenta de nuevo.'
          });
          return;
        }

        const result = parseExcelFile(buffer);
        if (result.exercises.length === 0) {
          setImportStatus({
            success: false,
            message: 'No se encontraron preguntas válidas en el archivo.',
            errors: result.errors
          });
          return;
        }

        // Add new exercises to the bank, avoiding duplicates
        const updated = [...exercises, ...result.exercises];
        onUpdateExercises(updated);

        setImportStatus({
          success: true,
          message: `¡Se importaron ${result.exercises.length} ejercicios con éxito desde ${file.name}!`,
          errors: result.errors.length > 0 ? result.errors : undefined
        });
      } catch (err: any) {
        setImportStatus({
          success: false,
          message: `Error al procesar el archivo Excel: ${err?.message || 'Formato no soportado'}`
        });
      }
    };
    reader.readAsArrayBuffer(file);
    // Reset file input so same file can be uploaded again if needed
    e.target.value = '';
  };

  const handleDeleteExercise = (id: string) => {
    if (exercises.length <= 3) {
      alert('Debes mantener al menos 3 ejercicios en el banco para poder realizar el taller.');
      return;
    }
    const updated = exercises.filter(e => e.id !== id);
    onUpdateExercises(updated);
  };

  const handleCreateExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProblema.trim() || !newCausas.trim() || !newEfectos.trim()) {
      alert('Por favor completa todos los campos requeridos.');
      return;
    }

    const causasArr = newCausas
      .split(/[|;\n\r]+/)
      .map(s => s.trim())
      .filter(Boolean);
    const efectosArr = newEfectos
      .split(/[|;\n\r]+/)
      .map(s => s.trim())
      .filter(Boolean);

    const newEx: ProblemTreeExercise = {
      id: `manual-${Date.now()}`,
      programaFormacion: newPrograma.trim(),
      nivel: newNivel,
      nivelEtiqueta: `Nivel ${newNivel}: ${newNivel === 1 ? 'Básico' : newNivel === 2 ? 'Intermedio' : 'Avanzado'}`,
      problema: newProblema.trim(),
      raizCausa: causasArr,
      ramasEfectos: efectosArr
    };

    onUpdateExercises([newEx, ...exercises]);
    setIsAddModalOpen(false);
    setNewProblema('');
    setNewCausas('');
    setNewEfectos('');
  };

  // Filtered list
  const filteredExercises = exercises.filter(ex => {
    const matchesSearch =
      ex.problema.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.programaFormacion.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.raizCausa.some(c => c.toLowerCase().includes(searchQuery.toLowerCase())) ||
      ex.ramasEfectos.some(e => e.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesProgram =
      filterProgram === 'todos' || ex.programaFormacion === filterProgram;

    const matchesLevel =
      filterLevel === 'todos' || ex.nivel.toString() === filterLevel;

    return matchesSearch && matchesProgram && matchesLevel;
  });

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Header and Action Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 mb-1">
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <span>Gestor de Banco de Preguntas</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-500 font-normal">Excel y CSV</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Alimentación de Ejercicios vía Excel
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Carga masiva de preguntas con las columnas obligatorias:{' '}
              <strong className="text-slate-700">raiz-causa</strong>,{' '}
              <strong className="text-slate-700">problema</strong>,{' '}
              <strong className="text-slate-700">ramas-efectos</strong>,{' '}
              <strong className="text-slate-700">programa de formación</strong> y{' '}
              <strong className="text-slate-700">nivel del ejercicio</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".xlsx,.xls,.csv"
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 text-xs font-bold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Importar Excel (.xlsx/.csv)</span>
            </button>

            <button
              onClick={downloadExcelTemplate}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
              title="Descarga un archivo Excel con la estructura de columnas y ejemplos listos para llenar"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span>Descargar Plantilla Excel</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-slate-500" />
              <span>Crear Pregunta Manual</span>
            </button>

            <button
              onClick={() => exportExercisesToExcel(exercises)}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition flex items-center gap-1 cursor-pointer"
              title="Exportar todo el banco actual"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar Banco</span>
            </button>
          </div>
        </div>

        {/* Status Alert if file was uploaded */}
        {importStatus && (
          <div
            className={`mt-4 p-4 rounded-lg border text-xs flex items-start justify-between gap-3 ${
              importStatus.success
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {importStatus.success ? (
                <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
              )}
              <div>
                <p className="font-semibold">{importStatus.message}</p>
                {importStatus.errors && importStatus.errors.length > 0 && (
                  <ul className="mt-1 list-disc list-inside space-y-0.5 text-slate-600">
                    {importStatus.errors.map((err, idx) => (
                      <li key={idx}>{err}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <button
              onClick={() => setImportStatus(null)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Search & Filters */}
        <div className="pt-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar por problema, causa o efecto..."
              className="w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent transition"
            />
          </div>

          <div className="sm:col-span-4">
            <select
              value={filterProgram}
              onChange={e => setFilterProgram(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700 cursor-pointer"
            >
              <option value="todos">Todos los Programas de Formación</option>
              {uniquePrograms.map(prog => (
                <option key={prog} value={prog}>
                  {prog}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <select
              value={filterLevel}
              onChange={e => setFilterLevel(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700 cursor-pointer"
            >
              <option value="todos">Todos los Niveles</option>
              <option value="1">Nivel 1 (Básico)</option>
              <option value="2">Nivel 2 (Intermedio)</option>
              <option value="3">Nivel 3 (Avanzado)</option>
            </select>
          </div>

          <div className="sm:col-span-1 text-right">
            <button
              onClick={onResetToDefaults}
              className="text-xs text-slate-500 hover:text-rose-700 transition underline cursor-pointer"
              title="Restablece las preguntas originales predeterminadas"
            >
              Restablecer
            </button>
          </div>
        </div>
      </div>

      {/* Exercises Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">
            {filteredExercises.length} ejercicios disponibles en el banco
          </span>
          <span className="text-slate-500">
            Muestra cómo se mapean las columnas de tu Excel
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-100/50 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4 w-28">Nivel</th>
                <th className="py-3 px-4 w-48">Programa Formación</th>
                <th className="py-3 px-4">Problema Central</th>
                <th className="py-3 px-4">Raíz - Causa(s)</th>
                <th className="py-3 px-4">Ramas - Efecto(s)</th>
                <th className="py-3 px-4 text-center w-16">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredExercises.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No se encontraron preguntas que coincidan con la búsqueda o filtro.
                  </td>
                </tr>
              ) : (
                filteredExercises.map(ex => (
                  <tr key={ex.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4 font-mono">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                          ex.nivel === 1
                            ? 'text-emerald-800 bg-emerald-50'
                            : ex.nivel === 2
                            ? 'text-amber-800 bg-amber-50'
                            : 'text-rose-800 bg-rose-50'
                        }`}
                      >
                        Nivel {ex.nivel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900">
                      {ex.programaFormacion}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 leading-snug">
                      {ex.problema}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <ul className="list-disc list-inside space-y-0.5">
                        {ex.raizCausa.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <ul className="list-disc list-inside space-y-0.5">
                        {ex.ramasEfectos.map((e, i) => (
                          <li key={i}>{e}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => handleDeleteExercise(ex.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                        title="Eliminar del banco"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Creation Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-xl w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <h2 className="text-base font-bold text-slate-900">Agregar Nuevo Ejercicio al Banco</h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateExercise} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Programa de Formación
                  </label>
                  <input
                    type="text"
                    required
                    value={newPrograma}
                    onChange={e => setNewPrograma(e.target.value)}
                    placeholder="Ej: Análisis y Desarrollo de Software"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nivel del Ejercicio
                  </label>
                  <select
                    value={newNivel}
                    onChange={e => setNewNivel(Number(e.target.value) as ExerciseLevel)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  >
                    <option value={1}>Nivel 1 (Básico)</option>
                    <option value={2}>Nivel 2 (Intermedio)</option>
                    <option value={3}>Nivel 3 (Avanzado)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Problema Central (Tronco) *
                </label>
                <textarea
                  required
                  rows={2}
                  value={newProblema}
                  onChange={e => setNewProblema(e.target.value)}
                  placeholder="Redacta la situación negativa central..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Raíz - Causa(s) (Separa múltiples con la barra | o saltos de línea) *
                </label>
                <textarea
                  required
                  rows={2}
                  value={newCausas}
                  onChange={e => setNewCausas(e.target.value)}
                  placeholder="Causa 1 | Causa 2 | Causa 3"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Ramas - Efecto(s) (Separa múltiples con la barra | o saltos de línea) *
                </label>
                <textarea
                  required
                  rows={2}
                  value={newEfectos}
                  onChange={e => setNewEfectos(e.target.value)}
                  placeholder="Efecto 1 | Efecto 2 | Efecto 3"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg font-semibold cursor-pointer"
                >
                  Guardar en el Banco
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
