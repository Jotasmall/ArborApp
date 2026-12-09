import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json());

// Initialize Google GenAI client
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (apiKey) {
  aiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

// Fallback rule-based validator for Bloom verbs and parts if API is offline
function fallbackValidateObjective(objectiveText: string, problemText: string) {
  const text = objectiveText.trim();
  const words = text.split(/\s+/);
  const firstWord = words[0] || '';

  const bloomVerbsList: Record<string, string> = {
    // Recordar
    definir: 'Recordar', identificar: 'Recordar', listar: 'Recordar', nombrar: 'Recordar', reconocer: 'Recordar',
    // Comprender
    clasificar: 'Comprender', describir: 'Comprender', explicar: 'Comprender', interpretar: 'Comprender', resumir: 'Comprender',
    // Aplicar
    aplicar: 'Aplicar', implementar: 'Aplicar', ejecutar: 'Aplicar', utilizar: 'Aplicar', resolver: 'Aplicar', desarrollar: 'Aplicar',
    // Analizar
    analizar: 'Analizar', comparar: 'Analizar', contrastar: 'Analizar', diagnosticar: 'Analizar', examinar: 'Analizar', diferenciar: 'Analizar',
    // Evaluar
    evaluar: 'Evaluar', juzgar: 'Evaluar', validar: 'Evaluar', verificar: 'Evaluar', auditar: 'Evaluar', estimar: 'Evaluar',
    // Crear
    diseñar: 'Crear', formular: 'Crear', construir: 'Crear', estructurar: 'Crear', optimizar: 'Crear', proponer: 'Crear', transformar: 'Crear', reducir: 'Crear', mitigar: 'Crear', fortalecer: 'Crear'
  };

  const verbLower = firstWord.toLowerCase().replace(/[^a-záéíóúñ]/g, '');
  const isInfinitive = verbLower.endsWith('ar') || verbLower.endsWith('er') || verbLower.endsWith('ir');
  const bloomLevel = bloomVerbsList[verbLower] || (isInfinitive ? 'Aplicar' : 'No identificado');
  const isValidBloom = isInfinitive && (bloomVerbsList[verbLower] !== undefined || verbLower.length >= 4);

  // Check for connectors
  const hasComo = text.toLowerCase().includes('mediante') ||
                  text.toLowerCase().includes('a través de') ||
                  text.toLowerCase().includes('utilizando') ||
                  text.toLowerCase().includes('por medio de') ||
                  text.toLowerCase().includes('con base en') ||
                  text.toLowerCase().includes('aplicando');

  const hasParaQue = text.toLowerCase().includes('para ') ||
                     text.toLowerCase().includes('con el fin de') ||
                     text.toLowerCase().includes('con el propósito de') ||
                     text.toLowerCase().includes('a fin de') ||
                     text.toLowerCase().includes('con miras a');

  const hasQue = words.length >= 4;

  let score = 20;
  if (isInfinitive) score += 20;
  if (isValidBloom) score += 15;
  if (hasQue) score += 15;
  if (hasComo) score += 15;
  if (hasParaQue) score += 15;

  return {
    bloomVerb: {
      verb: firstWord,
      isInfinitive,
      isValidBloom,
      bloomLevel,
      feedback: isInfinitive
        ? `El verbo "${firstWord}" está en infinitivo y se asocia al nivel de Bloom: ${bloomLevel}.`
        : `"${firstWord}" no es un verbo en infinitivo (-ar, -er, -ir). Usa verbos medibles como Diseñar, Implementar o Reducir.`
    },
    parts: {
      verbo: {
        present: isInfinitive,
        text: firstWord,
        feedback: isInfinitive ? 'Verbo infinitivo identificado.' : 'Falta verbo en infinitivo al inicio.'
      },
      que: {
        present: hasQue,
        text: words.slice(1, hasComo ? words.findIndex(w => ['mediante', 'a'].includes(w.toLowerCase())) : 5).join(' ') || 'Objeto de acción',
        feedback: hasQue ? 'Objeto / El Qué presente.' : 'Falta delimitar con precisión qué se va a intervenir o transformar.'
      },
      como: {
        present: hasComo,
        text: hasComo ? 'Presente mediante conector de método' : '',
        feedback: hasComo ? 'El Cómo (metodología/estrategia) está formulado.' : 'Se recomienda incluir el CÓMO (ej: "mediante...", "a través de...").'
      },
      paraQue: {
        present: hasParaQue,
        text: hasParaQue ? 'Presente mediante conector de finalidad' : '',
        feedback: hasParaQue ? 'El Para Qué (propósito/impacto) está formulado.' : 'Falta precisar el PARA QUÉ o finalidad (ej: "para mejorar...", "con el fin de...").'
      }
    },
    problemAlignment: {
      isAlignedWithProblem: true,
      score: Math.min(100, score),
      critique: `El objetivo aborda la temática relacionada con "${problemText}".`
    },
    overallScore: Math.min(100, score),
    isApproved: score >= 75,
    suggestedImprovement: `${firstWord.endsWith('ar') || firstWord.endsWith('er') || firstWord.endsWith('ir') ? firstWord : 'Optimizar'} los procesos asociados a ${problemText.toLowerCase()} mediante la estandarización de procedimientos para garantizar la eficiencia operativa.`,
    generalFeedback: score >= 75
      ? '¡Excelente formulación! Cumple con la taxonomía de Bloom y estructura sus partes de manera adecuada.'
      : 'El objetivo requiere ajustes. Asegúrate de incluir el verbo en infinitivo, el qué, el cómo (medio) y el para qué (propósito).'
  };
}

// API endpoint to validate Objective using Gemini AI
app.post('/api/gemini/validate-objective', async (req, res) => {
  try {
    const { objectiveText, objectiveType, problemTreeContext } = req.body;

    if (!objectiveText || typeof objectiveText !== 'string') {
      res.status(400).json({ error: 'El texto del objetivo es requerido' });
      return;
    }

    const problem = problemTreeContext?.problema || 'Problema sin especificar';
    const causas = problemTreeContext?.raizCausa || [];
    const efectos = problemTreeContext?.ramasEfectos || [];
    const programa = problemTreeContext?.programaFormacion || 'General';

    // If Gemini client is not configured or lacks API key, use rich rule-based validator
    if (!aiClient) {
      const fallbackResult = fallbackValidateObjective(objectiveText, problem);
      res.json(fallbackResult);
      return;
    }

    const prompt = `
Eres un evaluador pedagógico experto en la Metodología de Marco Lógico y Formulación de Proyectos de Desarrollo y Formación Profesional.
Evalúa el siguiente objetivo propuesto por un equipo de estudiantes:

TIPO DE OBJETIVO: ${objectiveType === 'general' ? 'Objetivo General (debe transformar el Problema Central)' : 'Objetivo Específico (debe abordar una o más Causas Raíz)'}
PROGRAMA DE FORMACIÓN: ${programa}

CONTEXTO DEL ÁRBOL DE PROBLEMAS PREVIO:
- Problema Central identificado: "${problem}"
- Causas Raíz: ${causas.map((c: string) => `"${c}"`).join(', ')}
- Efectos / Consecuencias: ${efectos.map((e: string) => `"${e}"`).join(', ')}

OBJETIVO REDACTADO POR LOS ESTUDIANTES:
"${objectiveText}"

DEBES EVALUAR DOS DIMENSIONES ESTRICTAS:
1. TAXONOMÍA DE BLOOM:
   - Identificar el primer verbo de acción.
   - Verificar si está estrictamente en INFINITIVO (-ar, -er, -ir).
   - Identificar el nivel cognitivo de Bloom: Recordar, Comprender, Aplicar, Analizar, Evaluar o Crear.
   - Calificar si es un verbo medible y operativo para proyectos (evitar verbos ambiguos como "conocer", "saber", "entender", "aprender").

2. LAS 4 PARTES CONSTITUTIVAS DEL OBJETIVO:
   - VERBO EN INFINITIVO: ¿Inicia con verbo de acción?
   - EL QUÉ (Objeto/Contenido): ¿Qué se va a lograr o cambiar?
   - EL CÓMO (Medio/Estrategia): ¿Mediante qué instrumentos, métodos o acciones? (ej: mediante, a través de, utilizando...)
   - EL PARA QUÉ (Finalidad/Propósito): ¿Para qué se realiza? (ej: para, con el fin de, a fin de...)

3. ALINEACIÓN CON EL ÁRBOL:
   - ¿Transforma positivamente el problema central en una situación deseada?

Responde en formato JSON estrictamente válido acorde al esquema.
`;

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            bloomVerb: {
              type: Type.OBJECT,
              properties: {
                verb: { type: Type.STRING },
                isInfinitive: { type: Type.BOOLEAN },
                isValidBloom: { type: Type.BOOLEAN },
                bloomLevel: { type: Type.STRING },
                feedback: { type: Type.STRING }
              },
              required: ['verb', 'isInfinitive', 'isValidBloom', 'bloomLevel', 'feedback']
            },
            parts: {
              type: Type.OBJECT,
              properties: {
                verbo: {
                  type: Type.OBJECT,
                  properties: {
                    present: { type: Type.BOOLEAN },
                    text: { type: Type.STRING },
                    feedback: { type: Type.STRING }
                  },
                  required: ['present', 'text', 'feedback']
                },
                que: {
                  type: Type.OBJECT,
                  properties: {
                    present: { type: Type.BOOLEAN },
                    text: { type: Type.STRING },
                    feedback: { type: Type.STRING }
                  },
                  required: ['present', 'text', 'feedback']
                },
                como: {
                  type: Type.OBJECT,
                  properties: {
                    present: { type: Type.BOOLEAN },
                    text: { type: Type.STRING },
                    feedback: { type: Type.STRING }
                  },
                  required: ['present', 'text', 'feedback']
                },
                paraQue: {
                  type: Type.OBJECT,
                  properties: {
                    present: { type: Type.BOOLEAN },
                    text: { type: Type.STRING },
                    feedback: { type: Type.STRING }
                  },
                  required: ['present', 'text', 'feedback']
                }
              },
              required: ['verbo', 'que', 'como', 'paraQue']
            },
            problemAlignment: {
              type: Type.OBJECT,
              properties: {
                isAlignedWithProblem: { type: Type.BOOLEAN },
                score: { type: Type.NUMBER },
                critique: { type: Type.STRING }
              },
              required: ['isAlignedWithProblem', 'score', 'critique']
            },
            overallScore: { type: Type.NUMBER },
            isApproved: { type: Type.BOOLEAN },
            suggestedImprovement: { type: Type.STRING },
            generalFeedback: { type: Type.STRING }
          },
          required: [
            'bloomVerb',
            'parts',
            'problemAlignment',
            'overallScore',
            'isApproved',
            'suggestedImprovement',
            'generalFeedback'
          ]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error('No se recibió texto de la respuesta de Gemini');
    }

    const parsedJson = JSON.parse(text);
    res.json(parsedJson);
  } catch (error: any) {
    console.error('Error in /api/gemini/validate-objective:', error);
    // Graceful fallback so user is never stuck
    const fallback = fallbackValidateObjective(
      req.body?.objectiveText || '',
      req.body?.problemTreeContext?.problema || ''
    );
    res.json(fallback);
  }
});

// Setup Vite middlewares in development, or serve static dist in production
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on port ${port} (production: ${isProduction})`);
  });
}

startServer();
