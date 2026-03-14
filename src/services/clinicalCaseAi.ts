import { GoogleGenAI, Type } from "@google/genai";
import { ClinicalCaseConfig, StructuredCase, InteractiveCase } from "../types/clinicalCase";

function getAI() {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || process.env.GEMINI_API_KEY });
}

export async function generateStructuredCase(config: ClinicalCaseConfig): Promise<StructuredCase> {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Actúa como un profesor de medicina experto y diseña un caso clínico estructurado con evaluación final.
Configuración:
- Tema: ${config.topic}
- Audiencia: ${config.audience}
- Dificultad: ${config.difficulty}
- Objetivo Docente: ${config.teachingObjective}
- Idioma: ${config.language}
- Número de preguntas: ${config.questionCount}
- Formato: ${config.caseFormat}
- Realismo: ${config.realismLevel}
- Estilo: ${config.caseStyle}
- Tipo de preguntas: ${config.questionType}
- Feedback: ${config.feedbackLevel}
- Trampas/Distractores: ${config.useTraps}
- Comparación de guías: ${config.guidelineComparison}

El caso debe ser realista, progresivo y clínicamente verosímil. Evita simplificaciones infantiles.

Devuelve un JSON con la siguiente estructura:
{
  "title": "Título del caso",
  "subtitle": "Subtítulo",
  "difficulty": "${config.difficulty}",
  "audience": "${config.audience}",
  "teachingObjectives": ["Objetivo 1", "Objetivo 2"],
  "learningPearls": ["Perla 1", "Perla 2"],
  "presentation": {
    "chiefComplaint": "Motivo de consulta",
    "anamnesis": "Anamnesis",
    "background": "Antecedentes",
    "examination": "Exploración",
    "initialTests": "Pruebas iniciales",
    "relevantData": ["Dato 1", "Dato 2"],
    "irrelevantData": ["Dato irrelevante 1"]
  },
  "development": {
    "evolution": "Evolución",
    "newTests": "Nuevas pruebas",
    "findings": "Hallazgos",
    "keyDecisions": ["Decisión 1"],
    "inflectionPoints": ["Punto 1"]
  },
  "resolution": {
    "finalDiagnosis": "Diagnóstico final",
    "clinicalReasoning": "Razonamiento clínico",
    "therapeuticPlan": "Plan terapéutico",
    "reasonableAlternatives": ["Alternativa 1"],
    "commonErrors": ["Error 1"]
  },
  "questions": [
    {
      "id": "q1",
      "text": "Pregunta",
      "options": ["Opción A", "Opción B", "Opción C", "Opción D"],
      "correctOptionIndex": 0,
      "explanation": "Explicación",
      "clinicalFoundation": "Fundamento",
      "commonError": "Error común"
    }
  ],
  "guidelineComparison": {
    "eau": "Postura EAU",
    "aua": "Postura AUA",
    "agreements": "Puntos en común",
    "differences": "Diferencias"
  },
  "bibliography": ["Referencia 1"]
}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          difficulty: { type: Type.STRING },
          audience: { type: Type.STRING },
          teachingObjectives: { type: Type.ARRAY, items: { type: Type.STRING } },
          learningPearls: { type: Type.ARRAY, items: { type: Type.STRING } },
          presentation: {
            type: Type.OBJECT,
            properties: {
              chiefComplaint: { type: Type.STRING },
              anamnesis: { type: Type.STRING },
              background: { type: Type.STRING },
              examination: { type: Type.STRING },
              initialTests: { type: Type.STRING },
              relevantData: { type: Type.ARRAY, items: { type: Type.STRING } },
              irrelevantData: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          development: {
            type: Type.OBJECT,
            properties: {
              evolution: { type: Type.STRING },
              newTests: { type: Type.STRING },
              findings: { type: Type.STRING },
              keyDecisions: { type: Type.ARRAY, items: { type: Type.STRING } },
              inflectionPoints: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          resolution: {
            type: Type.OBJECT,
            properties: {
              finalDiagnosis: { type: Type.STRING },
              clinicalReasoning: { type: Type.STRING },
              therapeuticPlan: { type: Type.STRING },
              reasonableAlternatives: { type: Type.ARRAY, items: { type: Type.STRING } },
              commonErrors: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                text: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctOptionIndex: { type: Type.NUMBER },
                explanation: { type: Type.STRING },
                clinicalFoundation: { type: Type.STRING },
                commonError: { type: Type.STRING }
              }
            }
          },
          guidelineComparison: {
            type: Type.OBJECT,
            properties: {
              eau: { type: Type.STRING },
              aua: { type: Type.STRING },
              agreements: { type: Type.STRING },
              differences: { type: Type.STRING }
            }
          },
          bibliography: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["title", "difficulty", "audience", "teachingObjectives", "learningPearls", "presentation", "development", "resolution", "questions"]
      }
    }
  });
  
  return JSON.parse(response.text || "{}");
}

export async function generateInteractiveCase(config: ClinicalCaseConfig): Promise<InteractiveCase> {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Actúa como un profesor de medicina experto y diseña un caso clínico interactivo por niveles (escape room clínico).
Configuración:
- Tema: ${config.topic}
- Audiencia: ${config.audience}
- Dificultad: ${config.difficulty}
- Objetivo Docente: ${config.teachingObjective}
- Idioma: ${config.language}
- Número de niveles: ${config.questionCount}
- Formato: ${config.caseFormat}
- Realismo: ${config.realismLevel}
- Estilo: ${config.caseStyle}
- Comparación de guías: ${config.guidelineComparison}

El caso debe ser una simulación progresiva de razonamiento clínico. Cada nivel desbloquea el siguiente.

Devuelve un JSON con la siguiente estructura:
{
  "title": "Título del Escape Room Clínico",
  "teachingObjectives": ["Objetivo 1", "Objetivo 2"],
  "learningPearls": ["Perla 1", "Perla 2"],
  "levels": [
    {
      "levelNumber": 1,
      "title": "Presentación inicial",
      "narrativeContext": "Contexto narrativo del nivel",
      "question": {
        "id": "l1q1",
        "text": "Pregunta o decisión a tomar",
        "options": ["Opción A", "Opción B", "Opción C", "Opción D"],
        "correctOptionIndex": 0,
        "explanation": "Explicación de por qué es la mejor opción",
        "clinicalFoundation": "Fundamento clínico",
        "commonError": "Error común si eligen otra"
      },
      "hints": ["Pista 1", "Pista 2"]
    }
  ],
  "finalResolution": {
    "diagnosis": "Diagnóstico definitivo",
    "management": "Manejo correcto",
    "lessonsLearned": ["Lección 1", "Lección 2"]
  },
  "guidelineComparison": {
    "eau": "Postura EAU",
    "aua": "Postura AUA",
    "agreements": "Puntos en común",
    "differences": "Diferencias"
  }
}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          teachingObjectives: { type: Type.ARRAY, items: { type: Type.STRING } },
          learningPearls: { type: Type.ARRAY, items: { type: Type.STRING } },
          levels: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                levelNumber: { type: Type.NUMBER },
                title: { type: Type.STRING },
                narrativeContext: { type: Type.STRING },
                question: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    text: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctOptionIndex: { type: Type.NUMBER },
                    explanation: { type: Type.STRING },
                    clinicalFoundation: { type: Type.STRING },
                    commonError: { type: Type.STRING }
                  }
                },
                hints: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            }
          },
          finalResolution: {
            type: Type.OBJECT,
            properties: {
              diagnosis: { type: Type.STRING },
              management: { type: Type.STRING },
              lessonsLearned: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          guidelineComparison: {
            type: Type.OBJECT,
            properties: {
              eau: { type: Type.STRING },
              aua: { type: Type.STRING },
              agreements: { type: Type.STRING },
              differences: { type: Type.STRING }
            }
          }
        },
        required: ["title", "teachingObjectives", "learningPearls", "levels", "finalResolution"]
      }
    }
  });
  
  return JSON.parse(response.text || "{}");
}
