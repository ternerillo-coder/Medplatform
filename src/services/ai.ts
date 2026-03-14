import { GoogleGenAI } from "@google/genai";

function getAI() {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || process.env.GEMINI_API_KEY });
}

export async function generateClinicalDocument(type: string, input: string, style: string = 'texto plano estándar') {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Actúa como un médico experto. Genera un documento clínico del tipo "${type}" basado en la siguiente información del paciente: ${input}. 
    Estilo de redacción solicitado: "${style}".
    IMPORTANTE: 
    1. Genera la salida estrictamente en texto plano, sin usar formato Markdown (sin asteriscos, sin almohadillas, etc.), para que pueda ser copiado y pegado directamente en un sistema de historia clínica electrónica. Usa saltos de línea normales para separar las secciones.
    2. Escribe en español de España con ortografía y gramática perfectas. Asegúrate de incluir todas las tildes y acentos ortográficos correspondientes (ej. "clínica", "diagnóstico", "urología", "médico", "paciente", "ecografía", "cistoscopia").`,
  });
  return response.text;
}

export async function appendClinicalDocument(currentText: string, newInfo: string, style: string = 'texto plano estándar') {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Actúa como un médico experto. Tienes el siguiente documento clínico en curso:
    
    """
    ${currentText}
    """
    
    Tu tarea es integrar de forma natural y coherente la siguiente nueva información clínica en el documento existente:
    
    NUEVA INFORMACIÓN:
    ${newInfo}
    
    Reglas:
    1. NO reescribas todo el documento desde cero si no es necesario, simplemente añade o modifica las secciones pertinentes para incluir la nueva información.
    2. Mantén el estilo de redacción solicitado: "${style}".
    3. Genera la salida estrictamente en texto plano, sin Markdown, listo para copiar y pegar en la Historia Clínica Electrónica.
    4. Escribe en español con ortografía y gramática perfectas. Asegúrate de incluir todas las tildes y acentos ortográficos correspondientes.
    5. Devuelve el documento completo actualizado.`,
  });
  return response.text;
}

export async function rewriteClinicalDocument(currentText: string, style: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Actúa como un médico experto. Reescribe el siguiente documento clínico para adaptarlo al estilo de redacción: "${style}".
    
    DOCUMENTO ACTUAL:
    """
    ${currentText}
    """
    
    Reglas:
    1. Mantén toda la información clínica intacta, solo cambia el estilo, tono y formato según lo solicitado.
    2. Genera la salida estrictamente en texto plano, sin Markdown, listo para copiar y pegar en la Historia Clínica Electrónica.
    3. Escribe en español con ortografía y gramática perfectas. Asegúrate de incluir todas las tildes y acentos ortográficos correspondientes.
    4. Devuelve el documento completo actualizado.`,
  });
  return response.text;
}

export async function generateTeachingMaterial(type: string, topic: string, useSearch: boolean = false) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Actúa como un profesor de medicina universitario. Genera material docente del tipo "${type}" sobre el siguiente tema: ${topic}. Formatea la salida en Markdown de forma clara y estructurada.`,
    config: {
      tools: useSearch ? [{ googleSearch: {} }] : undefined,
    },
  });
  return response.text;
}

export async function analyzeResearchText(type: string, text: string, useSearch: boolean = false) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Actúa como un investigador médico experto. Realiza la siguiente tarea: "${type}" sobre el texto proporcionado a continuación. Formatea la salida en Markdown de forma clara y estructurada.\n\nTexto:\n${text}`,
    config: {
      tools: useSearch ? [{ googleSearch: {} }] : undefined,
    },
  });
  return response.text;
}

export async function generateSpeech(text: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: "Kore" },
        },
      },
    },
  });
  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
}

export async function optimizeImagePrompt(
  prompt: string,
  type: string,
  style: string,
  detail: string,
  language: string,
  audience: string,
  useCase: string
) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Actúa como un experto en ingeniería de prompts para modelos de generación de imágenes médicas.
Tu objetivo es transformar la idea del usuario en un prompt en inglés altamente detallado y optimizado para generar una imagen.

DATOS DE ENTRADA:
- Idea original: "${prompt}"
- Tipo de recurso: ${type}
- Estilo visual: ${style}
- Nivel de detalle: ${detail}
- Idioma del texto en la imagen (si aplica): ${language}
- Público objetivo: ${audience}
- Uso previsto: ${useCase}

INSTRUCCIONES:
1. Si es un algoritmo, diagrama de flujo o mapa conceptual, describe que debe tener una estructura jerárquica clara, cajas, flechas, y texto legible en ${language}.
2. Si es una infografía, describe un diseño limpio con bloques visuales, iconos médicos y tipografía clara.
3. Si es un esquema anatómico, exige precisión médica, fondo limpio (blanco o neutro) y etiquetas claras.
4. Aplica el estilo visual solicitado (ej. minimalista, atlas anatómico clásico, diseño corporativo moderno).
5. El prompt resultante debe estar en INGLÉS (ya que los modelos de imagen lo entienden mejor), excepto las instrucciones explícitas de que el texto dentro de la imagen debe estar en ${language}.
6. Devuelve ÚNICAMENTE el prompt optimizado, sin texto adicional, sin comillas, sin introducciones.`,
  });
  return response.text?.trim() || prompt;
}

export async function generateImage(prompt: string, aspectRatio: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-image-preview',
    contents: {
      parts: [
        { text: prompt }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio,
        imageSize: "1K"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
}
