import { GoogleGenAI, Type } from "@google/genai";
import { PresentationConfig, PresentationOutline, PresentationSlide, QualityReview } from "../types/presentation";

function getAI() {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || process.env.GEMINI_API_KEY });
}

export async function generatePresentationOutline(config: PresentationConfig): Promise<PresentationOutline> {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Actúa como un diseñador instruccional médico experto. Genera la estructura (outline) para una presentación médica con la siguiente configuración:
Tema: ${config.topic}
Audiencia: ${config.audience}
Duración: ${config.durationMinutes} minutos
Tipo: ${config.presentationType}
Profundidad: ${config.depthLevel}
Estilo Narrativo: ${config.narrativeStyle}
Tono: ${config.tone}
Idioma: ${config.language}
Base de construcción: ${config.baseConstructionMode}

Devuelve un JSON con la siguiente estructura:
{
  "title": "Título propuesto",
  "subtitle": "Subtítulo opcional",
  "mainGoal": "Objetivo principal",
  "coreMessage": "Mensaje central",
  "keyIdeas": ["Idea 1", "Idea 2", "Idea 3"],
  "targetAudience": "Audiencia objetivo",
  "estimatedDuration": ${config.durationMinutes},
  "recommendedSlideCount": número recomendado de diapositivas (calcula en base al tiempo),
  "blocks": [
    {
      "title": "Nombre del bloque (ej. Introducción)",
      "purpose": "Propósito del bloque",
      "recommendedTime": tiempo en minutos,
      "suggestedSlideCount": número de diapositivas
    }
  ]
}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          mainGoal: { type: Type.STRING },
          coreMessage: { type: Type.STRING },
          keyIdeas: { type: Type.ARRAY, items: { type: Type.STRING } },
          targetAudience: { type: Type.STRING },
          estimatedDuration: { type: Type.NUMBER },
          recommendedSlideCount: { type: Type.NUMBER },
          blocks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                purpose: { type: Type.STRING },
                recommendedTime: { type: Type.NUMBER },
                suggestedSlideCount: { type: Type.NUMBER }
              },
              required: ["title", "purpose", "recommendedTime", "suggestedSlideCount"]
            }
          }
        },
        required: ["title", "mainGoal", "coreMessage", "keyIdeas", "targetAudience", "estimatedDuration", "recommendedSlideCount", "blocks"]
      }
    }
  });
  
  return JSON.parse(response.text || "{}");
}

export async function generatePresentationSlides(config: PresentationConfig, outline: PresentationOutline): Promise<PresentationSlide[]> {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Actúa como un experto creador de presentaciones médicas. Genera las diapositivas detalladas para la siguiente presentación:
Tema: ${config.topic}
Audiencia: ${config.audience}
Duración: ${config.durationMinutes} minutos
Estilo Visual: ${config.visualStyle}
Intensidad Visual: ${config.visualIntensity}

Estructura aprobada (Outline):
${JSON.stringify(outline, null, 2)}

Genera exactamente ${outline.recommendedSlideCount} diapositivas.
Devuelve un JSON con un array de objetos 'slides', donde cada objeto tiene:
{
  "slideNumber": número,
  "slideTitle": "Título",
  "slideGoal": "Objetivo",
  "slideType": "apertura | dato clave | algoritmo | comparativa | caso clínico | anatomía | evidencia | conclusión | preguntas",
  "estimatedTimeSeconds": tiempo en segundos,
  "onSlideText": ["Punto 1", "Punto 2"],
  "speakerNotes": "Notas para el orador...",
  "visualLayout": "Descripción del layout",
  "recommendedVisualType": "imagen | algoritmo | diagrama de flujo | infografía | esquema anatómico | tabla comparativa | gráfico | fondo conceptual",
  "visualPrompt": "Prompt en inglés para generar la imagen (muy detallado)",
  "keyMessage": "Mensaje clave"
}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          slides: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                slideNumber: { type: Type.NUMBER },
                slideTitle: { type: Type.STRING },
                slideGoal: { type: Type.STRING },
                slideType: { type: Type.STRING },
                estimatedTimeSeconds: { type: Type.NUMBER },
                onSlideText: { type: Type.ARRAY, items: { type: Type.STRING } },
                speakerNotes: { type: Type.STRING },
                visualLayout: { type: Type.STRING },
                recommendedVisualType: { type: Type.STRING },
                visualPrompt: { type: Type.STRING },
                keyMessage: { type: Type.STRING }
              },
              required: ["slideNumber", "slideTitle", "slideGoal", "slideType", "estimatedTimeSeconds", "onSlideText", "speakerNotes", "visualLayout", "recommendedVisualType", "visualPrompt", "keyMessage"]
            }
          }
        },
        required: ["slides"]
      }
    }
  });
  
  const parsed = JSON.parse(response.text || "{}");
  return parsed.slides || [];
}

export async function reviewPresentationQuality(config: PresentationConfig, outline: PresentationOutline, slides: PresentationSlide[]): Promise<QualityReview> {
   const ai = getAI();
   const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analiza la calidad de esta presentación médica.
Configuración: ${JSON.stringify(config)}
Outline: ${JSON.stringify(outline)}
Slides: ${JSON.stringify(slides)}

Devuelve un JSON con:
{
  "status": "green" | "yellow" | "red",
  "scores": {
    "narrative": 0-100,
    "timeAlignment": 0-100,
    "density": 0-100,
    "audienceFit": 0-100,
    "visualVariety": 0-100,
    "closingStrength": 0-100
  },
  "suggestions": ["Sugerencia 1", "Sugerencia 2"]
}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          status: { type: Type.STRING },
          scores: {
            type: Type.OBJECT,
            properties: {
              narrative: { type: Type.NUMBER },
              timeAlignment: { type: Type.NUMBER },
              density: { type: Type.NUMBER },
              audienceFit: { type: Type.NUMBER },
              visualVariety: { type: Type.NUMBER },
              closingStrength: { type: Type.NUMBER }
            },
            required: ["narrative", "timeAlignment", "density", "audienceFit", "visualVariety", "closingStrength"]
          },
          suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["status", "scores", "suggestions"]
      }
    }
  });
  
  return JSON.parse(response.text || "{}");
}
