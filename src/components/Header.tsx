import React from 'react';
import { AppTab } from '../types';
import { TreePine, BookOpen, FileSpreadsheet, PlayCircle, Award } from 'lucide-react';

interface HeaderProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  hasFinishedSession: boolean;
  onNewEvaluation: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  hasFinishedSession,
  onNewEvaluation
}) => {
  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16">
          {/* Zone 1: Single text wordmark */}
          <button
            onClick={() => setActiveTab('evaluacion')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-700 flex items-center justify-center text-white shadow-xs">
              <TreePine className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900 group-hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0">
                Arboris
              </span>
              <span className="text-xs text-slate-500 block -mt-1 font-normal">
                Taller de Árbol de Problemas
              </span>
            </div>
          </button>

          {/* Zone 2: Navigation Links (Single-line text with active/hover states) */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              onClick={() => setActiveTab('evaluacion')}
              className={`flex items-center gap-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'evaluacion' || activeTab === 'taller'
                  ? 'text-emerald-800 font-semibold border-b-2 border-emerald-800'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PlayCircle className="w-4 h-4" />
              <span>Taller y Ejercicios</span>
            </button>

            <button
              onClick={() => setActiveTab('banco-preguntas')}
              className={`flex items-center gap-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'banco-preguntas'
                  ? 'text-emerald-800 font-semibold border-b-2 border-emerald-800'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Banco Excel</span>
            </button>

            <button
              onClick={() => setActiveTab('teoria')}
              className={`flex items-center gap-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'teoria'
                  ? 'text-emerald-800 font-semibold border-b-2 border-emerald-800'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Guía Metodológica</span>
            </button>

            {hasFinishedSession && (
              <>
                <button
                  onClick={() => setActiveTab('objetivos')}
                  className={`flex items-center gap-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'objetivos'
                      ? 'text-emerald-800 font-semibold border-b-2 border-emerald-800'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="text-emerald-700">🎯</span>
                  <span>Objetivos (IA)</span>
                </button>

                <button
                  onClick={() => setActiveTab('reporte-pdf')}
                  className={`flex items-center gap-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'reporte-pdf'
                      ? 'text-emerald-800 font-semibold border-b-2 border-emerald-800'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Award className="w-4 h-4" />
                  <span>Calificación y PDF</span>
                </button>
              </>
            )}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onNewEvaluation}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              Iniciar Nueva Evaluación
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
