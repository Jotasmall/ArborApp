import React from 'react';
import { BookOpen, CheckCircle, AlertTriangle, ArrowRight, Lightbulb } from 'lucide-react';

export const TheoryGuide: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Hero Guide */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 mb-8 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 mb-2">
          <BookOpen className="w-4 h-4 text-emerald-700" />
          <span>Metodología de Marco Lógico (LFA)</span>
          <span aria-hidden="true">·</span>
          <span className="text-slate-500 font-normal">Guía Didáctica Oficial</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Fundamentos del Árbol de Problemas
        </h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-3xl">
          El Árbol de Problemas es una herramienta participativa y analítica fundamental en la formulación de proyectos.
          Permite mapear una situación negativa real, desglosando sus raíces causales y proyectando sus consecuencias
          directas e indirectas.
        </p>

        {/* Infographic Graphic */}
        <div className="mt-6 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 relative">
          <img
            src="/src/assets/images/problem_tree_diagram_1793032890268.jpg"
            alt="Infografía del Árbol de Problemas en el Marco Lógico"
            className="w-full max-h-[380px] object-contain mx-auto"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>

      {/* 3 Core Tiers Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Ramas */}
        <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-5">
          <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold text-sm mb-3">
            ▲
          </div>
          <h2 className="text-base font-bold text-emerald-950 mb-1">
            Ramas y Hojas = Efectos
          </h2>
          <p className="text-xs text-emerald-900 leading-relaxed mb-3">
            Responden a la pregunta: <strong className="text-emerald-950">¿Qué consecuencias genera el problema?</strong>
          </p>
          <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside">
            <li>Efectos directos e inmediatos sobre usuarios o procesos.</li>
            <li>Efectos indirectos a mediano y largo plazo.</li>
            <li>Impacto socioeconómico o daño reputacional final.</li>
          </ul>
        </div>

        {/* Tronco */}
        <div className="bg-amber-50/60 border border-amber-300 rounded-xl p-5">
          <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center font-bold text-sm mb-3">
            ●
          </div>
          <h2 className="text-base font-bold text-amber-950 mb-1">
            Tronco = Problema Central
          </h2>
          <p className="text-xs text-amber-900 leading-relaxed mb-3">
            Responde a la pregunta: <strong className="text-amber-950">¿Cuál es la situación negativa focal?</strong>
          </p>
          <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside">
            <li>Debe ser un estado negativo existente y real.</li>
            <li>No se debe redactar como "falta de solución".</li>
            <li>Es el punto de pivote del árbol.</li>
          </ul>
        </div>

        {/* Raíces */}
        <div className="bg-rose-50/50 border border-rose-200 rounded-xl p-5">
          <div className="w-8 h-8 rounded-lg bg-rose-700 text-white flex items-center justify-center font-bold text-sm mb-3">
            ▼
          </div>
          <h2 className="text-base font-bold text-rose-950 mb-1">
            Raíces = Causas de Origen
          </h2>
          <p className="text-xs text-rose-900 leading-relaxed mb-3">
            Responden a la pregunta: <strong className="text-rose-950">¿Por qué sucede este problema?</strong>
          </p>
          <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside">
            <li>Causas directas o de primer nivel.</li>
            <li>Causas indirectas o raíces estructurales profundas.</li>
            <li>Factores técnicos, humanos o de gestión.</li>
          </ul>
        </div>
      </div>

      {/* Regla de Oro y Errores Comunes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wide mb-3">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>La Regla de Oro en la Formulación</span>
          </div>
          <h3 className="text-base font-bold text-slate-900 mb-2">
            Nunca formules un problema como "Falta de..."
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed mb-4">
            Decir que el problema es "Falta de una aplicación móvil" o "Falta de capacitación" encasilla la solución
            prematuramente antes de entender el fondo del asunto.
          </p>
          <div className="space-y-2 text-xs">
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded text-rose-900">
              <span className="font-bold">❌ Error común:</span> "Falta de un software de inventarios".
            </div>
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded text-emerald-900">
              <span className="font-bold">✓ Formulación correcta:</span> "Alto nivel de descuadres e inconsistencias en el inventario físico que retrasa los despachos".
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-800 uppercase tracking-wide mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Trampas frecuentes en la evaluación</span>
          </div>
          <h3 className="text-base font-bold text-slate-900 mb-2">
            La Prueba de Validez Causa-Efecto
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed mb-4">
            Para no restar puntos en la evaluación grupal, aplica siempre esta verificación antes de pulsar "Verificar Solución":
          </p>
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 space-y-2">
            <p>
              1. <strong>¿SI</strong> [Causa Raíz] <strong>ENTONCES</strong> [Problema Central]?
            </p>
            <p className="text-slate-500 italic">
              Ej: SI el personal usa calzado con suela lisa, ENTONCES aumentan los resbalones y caídas. (Válido).
            </p>
            <p>
              2. <strong>¿SI</strong> [Problema Central] <strong>ENTONCES</strong> [Efecto]?
            </p>
            <p className="text-slate-500 italic">
              Ej: SI aumentan las caídas, ENTONCES se incrementan las incapacidades laborales. (Válido).
            </p>
          </div>
        </div>
      </div>

      {/* Transición al Árbol de Objetivos */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
          <Lightbulb className="w-4 h-4 text-emerald-700" />
          <span>¿Qué sigue después del Árbol de Problemas?</span>
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">
          Conversión al Árbol de Objetivos (Medios y Fines)
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed mb-4">
          Una vez validado el Árbol de Problemas con una buena calificación, la metodología de proyectos transforma
          cada estado negativo en un estado positivo deseado:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-slate-50 rounded border border-slate-200">
            <span className="font-bold text-rose-800 block mb-1">Causas (Raíces)</span>
            <span className="text-slate-600">Se transforman en:</span>
            <strong className="text-emerald-800 block mt-1">MEDIOS para la solución</strong>
          </div>
          <div className="p-3 bg-slate-50 rounded border border-slate-200">
            <span className="font-bold text-amber-800 block mb-1">Problema Central (Tronco)</span>
            <span className="text-slate-600">Se transforma en:</span>
            <strong className="text-emerald-800 block mt-1">OBJETIVO GENERAL del proyecto</strong>
          </div>
          <div className="p-3 bg-slate-50 rounded border border-slate-200">
            <span className="font-bold text-emerald-800 block mb-1">Efectos (Ramas)</span>
            <span className="text-slate-600">Se transforman en:</span>
            <strong className="text-emerald-800 block mt-1">FINES e Impactos esperados</strong>
          </div>
        </div>
      </div>

      {/* Guía Específica de Taxonomía de Bloom y las 4 Partes */}
      <div className="mt-8 bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wide mb-2">
          <BookOpen className="w-4 h-4 text-emerald-700" />
          <span>Fórmula Pedagógica Evaluada por la IA</span>
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">
          Estructura de un Objetivo de Proyecto y Taxonomía de Bloom
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed mb-5">
          Para que la IA valide con 100% tu objetivo, este debe contener estrictamente sus <strong className="text-slate-800">4 partes constitutivas</strong>:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6 text-xs">
          <div className="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50/50">
            <span className="font-bold text-emerald-950 block mb-1">1. Verbo Bloom</span>
            <span className="text-slate-600 block text-[11px] mb-2">Infinitivo (-ar, -er, -ir) y medible.</span>
            <span className="font-mono text-[11px] text-emerald-800 bg-white px-2 py-1 rounded block border border-emerald-200">
              Ej: Diseñar, Implementar, Optimizar
            </span>
          </div>

          <div className="p-3.5 rounded-lg border border-sky-200 bg-sky-50/50">
            <span className="font-bold text-sky-950 block mb-1">2. El Qué (Objeto)</span>
            <span className="text-slate-600 block text-[11px] mb-2">El fenómeno o proceso a intervenir.</span>
            <span className="font-mono text-[11px] text-sky-800 bg-white px-2 py-1 rounded block border border-sky-200">
              Ej: un plan de gestión preventiva
            </span>
          </div>

          <div className="p-3.5 rounded-lg border border-amber-200 bg-amber-50/50">
            <span className="font-bold text-amber-950 block mb-1">3. El Cómo (Medio)</span>
            <span className="text-slate-600 block text-[11px] mb-2">Estrategia o instrumento técnico.</span>
            <span className="font-mono text-[11px] text-amber-800 bg-white px-2 py-1 rounded block border border-amber-200">
              Ej: mediante auditorías periódicas
            </span>
          </div>

          <div className="p-3.5 rounded-lg border border-purple-200 bg-purple-50/50">
            <span className="font-bold text-purple-950 block mb-1">4. El Para Qué (Fin)</span>
            <span className="text-slate-600 block text-[11px] mb-2">Finalidad o impacto esperado.</span>
            <span className="font-mono text-[11px] text-purple-800 bg-white px-2 py-1 rounded block border border-purple-200">
              Ej: para reducir los accidentes
            </span>
          </div>
        </div>

        <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700">
          <strong className="block text-slate-900 mb-1">Ejemplo de Objetivo Completo Integrado:</strong>
          <p className="font-mono text-emerald-900 bg-white p-2.5 rounded border border-slate-200">
            "[Implementar] [un sistema de monitoreo automatizado] [mediante sensores telemáticos IoT] [para reducir en un 40% las pérdidas en la cadena de frío]."
          </p>
        </div>
      </div>
    </div>
  );
};
