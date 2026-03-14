import { useState } from 'react';
import { Image as ImageIcon, Loader2, Download, RotateCcw, Settings2, Sparkles, Copy, RefreshCw, Plus } from 'lucide-react';
import { generateImage, optimizeImagePrompt } from '../services/ai';
import { motion, AnimatePresence } from 'motion/react';

const RESOURCE_TYPES = [
  'Imagen médica e ilustrativa',
  'Algoritmo clínico',
  'Diagrama de flujo',
  'Infografía',
  'Esquema anatómico',
  'Tabla visual comparativa',
  'Mapa conceptual'
];

const ASPECT_RATIOS = [
  { id: '1:1', label: '1:1', apiValue: '1:1', desc: 'Redes / Cuadrado' },
  { id: '4:3', label: '4:3', apiValue: '4:3', desc: 'Diapositivas clásicas' },
  { id: '16:9', label: '16:9', apiValue: '16:9', desc: 'Pantallas / Presentaciones' },
  { id: '3:2', label: '3:2', apiValue: '4:3', desc: 'Fotografía' },
  { id: '9:16', label: '9:16', apiValue: '9:16', desc: 'Móvil / Stories' },
  { id: 'a4-v', label: 'A4 Vertical', apiValue: '3:4', desc: 'Documentos / Impresión' },
  { id: 'a4-h', label: 'A4 Horizontal', apiValue: '4:3', desc: 'Documentos apaisados' },
];

const STYLES = ['académico', 'minimalista', 'quirúrgico', 'infográfico moderno', 'atlas anatómico', 'corporativo hospitalario'];
const DETAILS = ['básico', 'intermedio', 'avanzado'];
const LANGUAGES = ['español', 'inglés'];
const AUDIENCES = ['estudiante', 'residente', 'especialista', 'paciente'];
const USE_CASES = ['diapositiva', 'clase', 'sesión clínica', 'consentimiento/explicación', 'publicación interna'];

const QUICK_EXAMPLES = [
  "Crea un algoritmo diagnóstico de hematuria macroscópica",
  "Genera una infografía sobre clasificación de Bosniak",
  "Haz un esquema anatómico de próstata, vejiga, uréteres y esfínter",
  "Crea un diagrama de flujo del manejo del cólico nefrítico",
  "Diseña una comparativa visual entre EAU y AUA"
];

const TEMPLATES = [
  "algoritmo diagnóstico",
  "algoritmo terapéutico",
  "esquema anatómico urológico",
  "resumen visual de guía clínica",
  "comparativa entre guías",
  "complicaciones postoperatorias",
  "clasificación tumoral",
  "manejo de urgencias urológicas"
];

interface HistoryItem {
  id: string;
  prompt: string;
  optimizedPrompt: string;
  type: string;
  aspectRatio: string;
  style: string;
  date: Date;
  imageUrl: string;
}

export default function VisualGenerator() {
  const [prompt, setPrompt] = useState('');
  const [resourceType, setResourceType] = useState(RESOURCE_TYPES[0]);
  const [aspectRatio, setAspectRatio] = useState(ASPECT_RATIOS[2]); // Default 16:9
  
  // Advanced options
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [style, setStyle] = useState(STYLES[3]);
  const [detail, setDetail] = useState(DETAILS[1]);
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [audience, setAudience] = useState(AUDIENCES[2]);
  const [useCase, setUseCase] = useState(USE_CASES[2]);

  // Generation state
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [optimizedPrompt, setOptimizedPrompt] = useState('');
  const [showOptimized, setShowOptimized] = useState(false);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  
  // History
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const handleGenerate = async (skipOptimization = false, customPrompt?: string) => {
    const textToUse = customPrompt || prompt;
    if (!textToUse) return;
    
    setLoading(true);
    setCurrentImage(null);
    
    try {
      let finalPrompt = textToUse;
      
      if (!skipOptimization) {
        setOptimizing(true);
        finalPrompt = await optimizeImagePrompt(
          textToUse,
          resourceType,
          style,
          detail,
          language,
          audience,
          useCase
        );
        setOptimizedPrompt(finalPrompt);
        setOptimizing(false);
      } else {
        finalPrompt = optimizedPrompt || textToUse;
      }

      const generatedImage = await generateImage(finalPrompt, aspectRatio.apiValue);
      setCurrentImage(generatedImage);
      
      // Add to history
      const newItem: HistoryItem = {
        id: Math.random().toString(36).substring(7),
        prompt: textToUse,
        optimizedPrompt: finalPrompt,
        type: resourceType,
        aspectRatio: aspectRatio.label,
        style,
        date: new Date(),
        imageUrl: generatedImage
      };
      setHistory(prev => [newItem, ...prev].slice(0, 10)); // Keep last 10
      
    } catch (error) {
      console.error(error);
      alert('Error al generar la imagen. Asegúrate de tener configurada correctamente la API Key con facturación.');
    } finally {
      setLoading(false);
      setOptimizing(false);
    }
  };

  const handleClear = () => {
    setPrompt('');
    setOptimizedPrompt('');
    setCurrentImage(null);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(optimizedPrompt || prompt);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        {/* Prompt Input */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-slate-700">
              ¿Qué deseas generar?
            </label>
            <button 
              onClick={handleClear}
              className="text-xs text-slate-400 hover:text-slate-600 flex items-center space-x-1 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Limpiar</span>
            </button>
          </div>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe detalladamente la imagen, algoritmo o esquema que necesitas..."
            className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm resize-none"
          />
          
          {/* Quick Examples */}
          <div className="mt-3 flex flex-wrap gap-2">
            {QUICK_EXAMPLES.map((ex, i) => (
              <button
                key={i}
                onClick={() => setPrompt(ex)}
                className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-full transition-colors"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        {/* Resource Type Selector */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">
            Tipo de Recurso
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {RESOURCE_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => setResourceType(type)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all text-left ${
                  resourceType === type
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Aspect Ratio Selector */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">
            Formato / Aspect Ratio
          </label>
          <div className="flex flex-wrap gap-3">
            {ASPECT_RATIOS.map((ratio) => (
              <button
                key={ratio.id}
                onClick={() => setAspectRatio(ratio)}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all w-24 ${
                  aspectRatio.id === ratio.id
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                }`}
              >
                <div className="text-sm font-bold mb-1">{ratio.label}</div>
                <div className="text-[10px] text-center leading-tight opacity-80">{ratio.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Advanced Options Toggle */}
        <div>
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center space-x-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
          >
            <Settings2 className="w-4 h-4" />
            <span>{showAdvanced ? 'Ocultar opciones avanzadas' : 'Mostrar opciones avanzadas'}</span>
          </button>
          
          <AnimatePresence>
            {showAdvanced && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-4 p-5 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Estilo Visual</label>
                    <select value={style} onChange={e => setStyle(e.target.value)} className="w-full text-sm p-2 rounded-lg border border-slate-200 bg-white">
                      {STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Nivel de Detalle</label>
                    <select value={detail} onChange={e => setDetail(e.target.value)} className="w-full text-sm p-2 rounded-lg border border-slate-200 bg-white">
                      {DETAILS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Idioma de Salida</label>
                    <select value={language} onChange={e => setLanguage(e.target.value)} className="w-full text-sm p-2 rounded-lg border border-slate-200 bg-white">
                      {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Público Objetivo</label>
                    <select value={audience} onChange={e => setAudience(e.target.value)} className="w-full text-sm p-2 rounded-lg border border-slate-200 bg-white">
                      {AUDIENCES.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Uso Previsto</label>
                    <select value={useCase} onChange={e => setUseCase(e.target.value)} className="w-full text-sm p-2 rounded-lg border border-slate-200 bg-white">
                      {USE_CASES.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Generate Button */}
        <button
          onClick={() => handleGenerate(false)}
          disabled={loading || !prompt}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white px-4 py-4 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] shadow-sm"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{optimizing ? 'Optimizando prompt...' : 'Generando imagen...'}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Generar Recurso Visual</span>
            </>
          )}
        </button>

        {/* Optimized Prompt Toggle */}
        {optimizedPrompt && !loading && (
          <div className="mt-4">
            <button
              onClick={() => setShowOptimized(!showOptimized)}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              {showOptimized ? 'Ocultar prompt optimizado' : 'Ver prompt optimizado interno'}
            </button>
            {showOptimized && (
              <div className="mt-2 p-3 bg-indigo-50 border border-indigo-100 rounded-lg text-xs font-mono text-indigo-900 relative">
                {optimizedPrompt}
                <button onClick={handleCopyPrompt} className="absolute top-2 right-2 p-1 text-indigo-400 hover:text-indigo-700">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Result Area */}
        {currentImage && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 pt-8 border-t border-slate-200"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h3 className="text-lg font-semibold text-slate-900">Resultado Generado</h3>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={currentImage}
                  download={`recurso-${resourceType.toLowerCase().replace(/\s+/g, '-')}.png`}
                  className="flex items-center space-x-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors px-4 py-2 rounded-lg shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar</span>
                </a>
                <button
                  onClick={() => handleGenerate(true)} // Skip optimization to regenerate same prompt
                  className="flex items-center space-x-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors px-4 py-2 rounded-lg"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span className="hidden sm:inline">Regenerar</span>
                </button>
                <button
                  onClick={() => handleGenerate(false)} // Re-optimize for a variant
                  className="flex items-center space-x-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors px-4 py-2 rounded-lg"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Crear Variante</span>
                </button>
              </div>
            </div>
            
            <div className="bg-slate-100 p-4 rounded-2xl border border-slate-200 flex justify-center items-center min-h-[300px] overflow-hidden">
              <img 
                src={currentImage} 
                alt="Generada por IA" 
                className="max-w-full max-h-[70vh] object-contain rounded-xl shadow-md"
                referrerPolicy="no-referrer"
              />
            </div>
          </motion.div>
        )}

        {/* History Area */}
        {history.length > 0 && (
          <div className="mt-12 pt-8 border-t border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900 mb-4 uppercase tracking-wider">Historial Reciente</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {history.map((item) => (
                <div key={item.id} className="group relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50 cursor-pointer" onClick={() => {
                  setPrompt(item.prompt);
                  setResourceType(item.type);
                  setCurrentImage(item.imageUrl);
                  setOptimizedPrompt(item.optimizedPrompt);
                  // Find aspect ratio
                  const ratio = ASPECT_RATIOS.find(r => r.label === item.aspectRatio);
                  if (ratio) setAspectRatio(ratio);
                }}>
                  <img src={item.imageUrl} alt={item.prompt} className="w-full h-32 object-cover group-hover:opacity-75 transition-opacity" referrerPolicy="no-referrer" />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-8">
                    <p className="text-white text-xs font-medium truncate">{item.type}</p>
                    <p className="text-white/80 text-[10px] truncate">{item.prompt}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
