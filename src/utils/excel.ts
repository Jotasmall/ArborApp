import * as XLSX from 'xlsx';
import { ProblemTreeExercise, ExerciseLevel } from '../types';

export interface ParseResult {
  exercises: ProblemTreeExercise[];
  errors: string[];
  totalParsed: number;
}

// Normaliza encabezados eliminando tildes, guiones, espacios y convirtiendo a minúsculas
function normalizeKey(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function parseLevel(val: unknown): ExerciseLevel {
  if (typeof val === 'number') {
    if (val >= 1 && val <= 3) return val as ExerciseLevel;
  }
  const str = String(val || '').toLowerCase();
  if (str.includes('3') || str.includes('avanzad')) return 3;
  if (str.includes('2') || str.includes('intermed')) return 2;
  return 1;
}

function splitItems(val: unknown): string[] {
  if (!val) return [];
  if (Array.isArray(val)) return val.map(v => String(v).trim()).filter(Boolean);
  const text = String(val);
  // Split on pipe (|), semicolon (;), or newline
  return text
    .split(/[|;\n\r]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

export function parseExcelFile(data: ArrayBuffer | Uint8Array): ParseResult {
  const workbook = XLSX.read(data, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });

  const exercises: ProblemTreeExercise[] = [];
  const errors: string[] = [];

  jsonRows.forEach((row, index) => {
    const rowNum = index + 2; // Considerando fila 1 como encabezados
    const normalizedRow: Record<string, unknown> = {};

    Object.keys(row).forEach(key => {
      normalizedRow[normalizeKey(key)] = row[key];
    });

    // Detect keys matching:
    // raiz-causa -> raizcausa, causa, causas, raiz
    // problema -> problema, problemacentral
    // ramas-efectos -> ramasefectos, ramas, efectos, efecto, consecuencias
    // programa de formación -> programadeformacion, programa, programaformacion
    // nivel del ejercicio -> niveldelejercicio, nivel, grado, dificultad

    const causaRaw = normalizedRow['raizcausa'] || normalizedRow['causa'] || normalizedRow['causas'] || normalizedRow['raiz'];
    const problemaRaw = normalizedRow['problema'] || normalizedRow['problemacentral'];
    const efectoRaw = normalizedRow['ramasefectos'] || normalizedRow['efectos'] || normalizedRow['efecto'] || normalizedRow['ramas'] || normalizedRow['consecuencias'];
    const programaRaw = normalizedRow['programadeformacion'] || normalizedRow['programa'] || normalizedRow['programaformacion'];
    const nivelRaw = normalizedRow['niveldelejercicio'] || normalizedRow['nivel'] || normalizedRow['dificultad'];

    const causas = splitItems(causaRaw);
    const efectos = splitItems(efectoRaw);
    const problema = String(problemaRaw || '').trim();
    const programa = String(programaRaw || 'General / Multidisciplinar').trim();
    const nivel = parseLevel(nivelRaw);

    if (!problema) {
      errors.push(`Fila ${rowNum}: Falta la columna 'problema' o está vacía.`);
      return;
    }
    if (causas.length === 0) {
      errors.push(`Fila ${rowNum}: Debe incluir al menos una causa en 'raiz-causa'.`);
      return;
    }
    if (efectos.length === 0) {
      errors.push(`Fila ${rowNum}: Debe incluir al menos un efecto en 'ramas-efectos'.`);
      return;
    }

    exercises.push({
      id: `custom-${Date.now()}-${index}`,
      programaFormacion: programa,
      nivel,
      nivelEtiqueta: `Nivel ${nivel}: ${nivel === 1 ? 'Básico' : nivel === 2 ? 'Intermedio' : 'Avanzado'}`,
      problema,
      raizCausa: causas,
      ramasEfectos: efectos
    });
  });

  return {
    exercises,
    errors,
    totalParsed: exercises.length
  };
}

export function downloadExcelTemplate(): void {
  const templateData = [
    {
      'raiz-causa': 'Segmentación imprecisa del público objetivo sin validación del buyer persona | Mensajes publicitarios genéricos que no comunican la propuesta de valor',
      'problema': 'Baja tasa de conversión y retención en las campañas de marketing digital del nuevo producto',
      'ramas-efectos': 'Elevado costo por adquisición de cliente (CAC) con retorno negativo de la inversión | Bajo volumen de prospectos calificados que ingresan al embudo de ventas',
      'programa de formación': 'Mercadeo',
      'nivel del ejercicio': 'Nivel 1'
    },
    {
      'raiz-causa': 'Omisión y retraso en el registro de entradas y salidas de mercancía en el software de almacén | Distribución caótica de ubicaciones sin señalización de pasillos | Ausencia de conteos cíclicos periódicos',
      'problema': 'Alto índice de descuadres e inconsistencias entre el inventario físico y los registros del sistema WMS',
      'ramas-efectos': 'Quiebres de stock no previstos que paralizan el cumplimiento de pedidos | Tiempos excesivos en picking por desorden en bodega | Compras duplicadas innecesarias',
      'programa de formación': 'Logística',
      'nivel del ejercicio': 'Nivel 2'
    },
    {
      'raiz-causa': 'Equipo comercial orientado a venta transaccional en lugar de venta consultiva basada en valor | Propuestas comerciales estandarizadas que no diagnostican el dolor del cliente | Inexistencia de sistema CRM integrado | Desconexión crítica entre mercadeo y ejecutivos sénior',
      'problema': 'Bajo ticket promedio y estancamiento del embudo de ventas en el canal corporativo de soluciones de alto valor',
      'ramas-efectos': 'Ciclos de venta excesivamente prolongados con alta tasa de desgaste | Guerra de precios con descuentos desmedidos que erosionan el margen | Pérdida de licitaciones estratégicas frente a competidores',
      'programa de formación': 'Ventas',
      'nivel del ejercicio': 'Nivel 3'
    }
  ];

  const worksheet = XLSX.utils.json_to_sheet(templateData);
  // Ancho de columnas para visualización clara
  worksheet['!cols'] = [
    { wch: 45 }, // raiz-causa
    { wch: 40 }, // problema
    { wch: 45 }, // ramas-efectos
    { wch: 30 }, // programa de formación
    { wch: 18 }  // nivel del ejercicio
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Banco_Preguntas');

  XLSX.writeFile(workbook, 'plantilla_arbol_problemas.xlsx');
}

export function exportExercisesToExcel(exercises: ProblemTreeExercise[], filename = 'banco_arbol_problemas.xlsx'): void {
  const exportData = exercises.map(ex => ({
    'raiz-causa': ex.raizCausa.join(' | '),
    'problema': ex.problema,
    'ramas-efectos': ex.ramasEfectos.join(' | '),
    'programa de formación': ex.programaFormacion,
    'nivel del ejercicio': `Nivel ${ex.nivel}`
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  worksheet['!cols'] = [
    { wch: 45 },
    { wch: 40 },
    { wch: 45 },
    { wch: 32 },
    { wch: 18 }
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Ejercicios');
  XLSX.writeFile(workbook, filename);
}
