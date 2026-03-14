import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { PresentationConfig, PresentationProject } from '../types/presentation';
import { usePresentationStore } from '../store/presentationStore';
import { generatePresentationOutline, generatePresentationSlides, reviewPresentationQuality } from '../services/presentationAi';
import { Loader2, Play, Settings2, FileText, Image as ImageIcon, CheckCircle2, AlertTriangle, XCircle, ChevronDown, ChevronUp, Copy, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const AUDIENCES = ['estudiantes', 'residentes', 'urólogos', 'oncólogos', 'anatomopatólogos', 'medicina nuclear', 'farmacia hospitalaria', 'comité multidisciplinar', 'médicos generales', 'pacientes', 'audiencia mixta'];
const DURATIONS = [5, 10, 15, 20, 30, 35, 45, 60];
const PRESENTATION_TYPES = ['sesión clínica', 'clase docente', 'revisión bibliográfica', 'actualización de guías', 'presentación de congreso', 'comité de tumores', 'propuesta institucional', 'caso clínico comentado', 'taller práctico', 'charla inspiracional', 'controversias', 'defensa de proyecto'];
const GENERATION_MODES = ['esquema', 'guion', 'diapositivas completas', 'premium', 'docente', 'comité', 'controversia', 'resumen de fuentes'];
const DEPTH_LEVELS = ['básico', 'intermedio', 'avanzado', 'experto'];
const NARRATIVE_STYLES = ['académico clásico', 'clínico-práctico', 'ejecutivo', 'persuasivo', 'didáctico', 'vanguardista', 'provocador elegante'];
const TONES = ['formal', 'formal dinámico', 'serio', 'serio con humor inteligente', 'neutro', 'inspirador'];
const LANGUAGES = ['español', 'inglés'];
const SLIDE_DENSITIES = ['muy visual', 'equilibrado', 'denso'];
const VISUAL_STYLES = ['académico limpio', 'corporativo hospitalario', 'dark mode elegante', 'minimalista blanco', 'tecnológico premium', 'keynote-style', 'revista científica'];
const VISUAL_INTENSITIES = ['mínima', 'media', 'alta'];
const BIBLIOGRAPHY_MODES = ['sin bibliografía', 'bibliografía final', 'bibliografía por bloques', 'referencias breves por diapositiva'];
const BASE_CONSTRUCTION_MODES = ['basada en guías', 'basada en evidencia', 'basada en caso clínico', 'híbrida'];

export default function Presentations() {
  const { currentProject, setCurrentProject, addProject, updateProject } = usePresentationStore();
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [activeSlide, setActiveSlide] = useState<number | null>(null);

  const { register, handleSubmit, watch } = useForm<PresentationConfig>({
    defaultValues: {
      topic: '',
      audience: AUDIENCES[1],
      durationMinutes: 15,
      presentationType: PRESENTATION_TYPES[0],
      generationMode: GENERATION_MODES[2],
      depthLevel: DEPTH_LEVELS[1],
      narrativeStyle: NARRATIVE_STYLES[1],
      tone: TONES[1],
      language: LANGUAGES[0],
      slideDensity: SLIDE_DENSITIES[1],
      visualStyle: VISUAL_STYLES[0],
      visualIntensity: VISUAL_INTENSITIES[1],
      bibliographyMode: BIBLIOGRAPHY_MODES[3],
      baseConstructionMode: BASE_CONSTRUCTION_MODES[1]
    }
  });

  const onSubmit = async (data: PresentationConfig) => {
    setLoading(true);
    try {
      setLoadingStep('Generando arquitectura narrativa...');
      const outline = await generatePresentationOutline(data);
      
      setLoadingStep('Generando diapositivas...');
      const slides = await generatePresentationSlides(data, outline);
      
      setLoadingStep('Analizando calidad...');
      const qualityReview = await reviewPresentationQuality(data, outline, slides);
      
      const newProject: PresentationProject = {
        id: Math.random().toString(36).substring(7),
        config: data,
        outline,
        slides,
        qualityReview,
        createdAt: new Date(),
        updatedAt: new Date(),
        version: 1
      };
      
      addProject(newProject);
      setCurrentProject(newProject);
      setActiveSlide(slides[0]?.slideNumber || null);
    } catch (error) {
      console.error(error);
      alert('Error al generar la presentación.');
    } finally {
      setLoading(false);
      setLoadingStep('');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col md:flex-row gap-6">
      {/* Left Panel: Configuration */}
      <div className="w-full md:w-80 flex-shrink-0 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-y-auto p-5">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Settings2 className="w-5 h-5 text-indigo-600" />
          Configuración
        </h2>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Tema Principal</label>
            <input 
              {...register('topic', { required: true })} 
              placeholder="Ej.: IA en el diagnóstico de cáncer de próstata"
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Audiencia</label>
            <select {...register('audience')} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm">
              {AUDIENCES.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Duración (min)</label>
              <select {...register('durationMinutes', { valueAsNumber: true })} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm">
                {DURATIONS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tipo</label>
              <select {...register('presentationType')} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm">
                {PRESENTATION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Modo de Generación</label>
            <select {...register('generationMode')} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm">
              {GENERATION_MODES.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center justify-between w-full py-2 text-xs font-medium text-slate-500 hover:text-indigo-600 transition-colors"
          >
            <span>Opciones Avanzadas</span>
            {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <AnimatePresence>
            {showAdvanced && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-3 overflow-hidden pt-2 border-t border-slate-100"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Nivel de Profundidad</label>
                  <select {...register('depthLevel')} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs">
                    {DEPTH_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Estilo Narrativo</label>
                  <select {...register('narrativeStyle')} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs">
                    {NARRATIVE_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Tono</label>
                  <select {...register('tone')} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs">
                    {TONES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Estilo Visual</label>
                  <select {...register('visualStyle')} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs">
                    {VISUAL_STYLES.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Base de Construcción</label>
                  <select {...register('baseConstructionMode')} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs">
                    {BASE_CONSTRUCTION_MODES.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 disabled:opacity-50 mt-4"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">{loadingStep}</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span className="text-sm">Generar Presentación</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Center Panel: Content */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        {currentProject ? (
          <>
            <div className="p-5 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-xl font-bold text-slate-900">{currentProject.outline?.title}</h2>
              <p className="text-sm text-slate-500 mt-1">{currentProject.outline?.subtitle}</p>
              <div className="flex gap-4 mt-3 text-xs text-slate-600">
                <span className="bg-slate-100 px-2 py-1 rounded-md">⏱ {currentProject.outline?.estimatedDuration} min</span>
                <span className="bg-slate-100 px-2 py-1 rounded-md">📄 {currentProject.outline?.recommendedSlideCount} slides</span>
                <span className="bg-slate-100 px-2 py-1 rounded-md">🎯 {currentProject.config.audience}</span>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-5">
              <div className="space-y-6">
                {currentProject.slides.map((slide) => (
                  <div 
                    key={slide.slideNumber}
                    id={`slide-${slide.slideNumber}`}
                    className={`p-5 rounded-xl border transition-all ${activeSlide === slide.slideNumber ? 'border-indigo-300 ring-1 ring-indigo-300 bg-indigo-50/10' : 'border-slate-200 hover:border-slate-300'}`}
                    onClick={() => setActiveSlide(slide.slideNumber)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 text-slate-600 font-bold text-sm">
                          {slide.slideNumber}
                        </span>
                        <h3 className="text-lg font-semibold text-slate-900">{slide.slideTitle}</h3>
                      </div>
                      <span className="text-xs font-medium px-2 py-1 bg-slate-100 text-slate-500 rounded-md uppercase tracking-wider">
                        {slide.slideType}
                      </span>
                    </div>
                    
                    <div className="pl-11 space-y-4">
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                        <ul className="list-disc list-inside space-y-2 text-sm text-slate-700">
                          {slide.onSlideText.map((text, i) => (
                            <li key={i}>{text}</li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="flex gap-4">
                        <div className="flex-1">
                          <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1 flex items-center gap-1">
                            <FileText className="w-3 h-3" /> Notas del Orador
                          </h4>
                          <p className="text-sm text-slate-600 bg-amber-50/50 p-3 rounded-lg border border-amber-100/50">
                            {slide.speakerNotes}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center">
            <Play className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-lg font-medium text-slate-600">No hay ninguna presentación activa</p>
            <p className="text-sm mt-2">Configura los parámetros a la izquierda y haz clic en Generar para comenzar.</p>
          </div>
        )}
      </div>

      {/* Right Panel: Resources & Assistance */}
      <div className="w-full md:w-80 flex-shrink-0 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-y-auto flex flex-col">
        {currentProject ? (
          <>
            {/* Quality Review */}
            {currentProject.qualityReview && (
              <div className="p-5 border-b border-slate-100">
                <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  Evaluación de Calidad
                  {currentProject.qualityReview.status === 'green' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  {currentProject.qualityReview.status === 'yellow' && <AlertTriangle className="w-4 h-4 text-amber-500" />}
                  {currentProject.qualityReview.status === 'red' && <XCircle className="w-4 h-4 text-rose-500" />}
                </h3>
                <div className="space-y-2">
                  {currentProject.qualityReview.suggestions.map((sug, i) => (
                    <p key={i} className="text-xs text-slate-600 flex items-start gap-2">
                      <span className="text-slate-400 mt-0.5">•</span> {sug}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* Active Slide Resources */}
            <div className="p-5 flex-1 overflow-y-auto bg-slate-50/50">
              {activeSlide ? (
                (() => {
                  const slide = currentProject.slides.find(s => s.slideNumber === activeSlide);
                  if (!slide) return null;
                  return (
                    <div className="space-y-5">
                      <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-200 pb-2">
                        Recursos Slide {activeSlide}
                      </h3>
                      
                      <div>
                        <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">Layout Recomendado</h4>
                        <p className="text-sm text-slate-700 bg-white p-3 rounded-lg border border-slate-200">
                          {slide.visualLayout}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2 flex items-center gap-1">
                          <ImageIcon className="w-3 h-3" /> Prompt Visual ({slide.recommendedVisualType})
                        </h4>
                        <div className="relative">
                          <p className="text-xs text-indigo-900 bg-indigo-50 p-3 rounded-lg border border-indigo-100 font-mono">
                            {slide.visualPrompt}
                          </p>
                          <button 
                            onClick={() => copyToClipboard(slide.visualPrompt)}
                            className="absolute top-2 right-2 p-1.5 text-indigo-400 hover:text-indigo-700 bg-white rounded-md shadow-sm border border-indigo-100"
                            title="Copiar prompt"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-2">
                          Copia este prompt y úsalo en el Generador Visual para crear el recurso gráfico de esta diapositiva.
                        </p>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="text-center text-slate-400 text-sm mt-10">
                  Selecciona una diapositiva en el panel central para ver sus recursos visuales.
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400 p-8 text-center">
            <p className="text-sm">Los recursos y sugerencias aparecerán aquí una vez generada la presentación.</p>
          </div>
        )}
      </div>
    </div>
  );
}
