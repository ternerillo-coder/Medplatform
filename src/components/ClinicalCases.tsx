import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ClinicalCaseConfig, ClinicalCaseProject, InteractiveLevel } from '../types/clinicalCase';
import { useClinicalCaseStore } from '../store/clinicalCaseStore';
import { generateStructuredCase, generateInteractiveCase } from '../services/clinicalCaseAi';
import { Loader2, Play, Settings2, FileText, CheckCircle2, AlertTriangle, ChevronDown, ChevronUp, RefreshCw, Lightbulb, BookOpen, AlertCircle, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const AUDIENCES = ['estudiantes', 'residentes', 'urólogos', 'oncólogos', 'médicos generales', 'comité multidisciplinar', 'pacientes'];
const DIFFICULTIES = ['básica', 'intermedia', 'avanzada', 'experta'];
const EXPERIENCE_TYPES = ['caso clínico con evaluación final', 'escape room clínico'];
const QUESTION_COUNTS = ['automático', '3', '5', '7', '10'];
const CASE_FORMATS = ['consulta programada', 'urgencias', 'interconsulta hospitalaria', 'sesión clínica', 'comité de tumores', 'seguimiento postoperatorio'];
const REALISM_LEVELS = ['estándar', 'alto realismo clínico', 'alta ambigüedad diagnóstica', 'con errores frecuentes incorporados'];
const CASE_STYLES = ['académico clásico', 'clínico-práctico', 'estilo examen MIR', 'estilo residente', 'estilo sesión de adjuntos', 'estilo comité'];
const QUESTION_TYPES = ['opción múltiple', 'verdadero/falso', 'respuesta secuencial', 'decisión clínica entre alternativas', 'interpretación de imagen o informe', 'mixto'];
const FEEDBACK_LEVELS = ['breve', 'razonado', 'muy detallado con explicación docente'];
const TRAP_LEVELS = ['no', 'moderado', 'alto'];
const GUIDELINE_COMPARISONS = ['sin comparación', 'EAU', 'AUA', 'EAU vs AUA', 'EAU vs AUA vs NCCN'];
const LANGUAGES = ['español', 'inglés'];

const QUICK_TOPICS = [
  'hematuria macroscópica', 'cáncer de próstata', 'cólico nefrítico', 'ITU complicada', 
  'torsión testicular', 'tumor renal incidental', 'retención aguda de orina', 
  'toxicidad por BCG', 'elevación de PSA', 'estenosis ureteral'
];

export default function ClinicalCases() {
  const { currentProject, setCurrentProject, addProject } = useClinicalCaseStore();
  const [loading, setLoading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  // Interactive Case State
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showFeedback, setShowFeedback] = useState<Record<number, boolean>>({});

  const { register, handleSubmit, setValue, watch } = useForm<ClinicalCaseConfig>({
    defaultValues: {
      topic: '',
      audience: AUDIENCES[1],
      difficulty: DIFFICULTIES[1],
      experienceType: EXPERIENCE_TYPES[0],
      teachingObjective: 'razonamiento integral',
      language: LANGUAGES[0],
      questionCount: QUESTION_COUNTS[2],
      caseFormat: CASE_FORMATS[1],
      realismLevel: REALISM_LEVELS[1],
      caseStyle: CASE_STYLES[1],
      questionType: QUESTION_TYPES[0],
      feedbackLevel: FEEDBACK_LEVELS[1],
      useTraps: TRAP_LEVELS[1],
      includeBibliography: true,
      guidelineComparison: GUIDELINE_COMPARISONS[3]
    }
  });

  const experienceType = watch('experienceType');

  const onSubmit = async (data: ClinicalCaseConfig) => {
    setLoading(true);
    setCurrentLevelIndex(0);
    setSelectedAnswers({});
    setShowFeedback({});
    
    try {
      let structuredCase;
      let interactiveCase;

      if (data.experienceType === 'escape room clínico') {
        interactiveCase = await generateInteractiveCase(data);
      } else {
        structuredCase = await generateStructuredCase(data);
      }
      
      const newProject: ClinicalCaseProject = {
        id: Math.random().toString(36).substring(7),
        config: data,
        structuredCase,
        interactiveCase,
        createdAt: new Date(),
        updatedAt: new Date(),
        version: 1
      };
      
      addProject(newProject);
      setCurrentProject(newProject);
    } catch (error) {
      console.error(error);
      alert('Error al generar el caso clínico.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (levelIndex: number, optionIndex: number) => {
    setSelectedAnswers(prev => ({ ...prev, [levelIndex]: optionIndex }));
  };

  const handleConfirmAnswer = (levelIndex: number) => {
    setShowFeedback(prev => ({ ...prev, [levelIndex]: true }));
  };

  const handleNextLevel = () => {
    setCurrentLevelIndex(prev => prev + 1);
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col md:flex-row gap-6">
      {/* Left Panel: Configuration */}
      <div className="w-full md:w-80 flex-shrink-0 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-y-auto p-5">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Settings2 className="w-5 h-5 text-indigo-600" />
          Configuración del Caso
        </h2>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Temática / Patología</label>
            <input 
              {...register('topic', { required: true })} 
              placeholder="Ej.: Cólico nefrítico complicado"
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
            <div className="mt-2 flex flex-wrap gap-1">
              {QUICK_TOPICS.slice(0, 5).map(topic => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setValue('topic', topic)}
                  className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded-full transition-colors"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Audiencia</label>
              <select {...register('audience')} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm">
                {AUDIENCES.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Dificultad</label>
              <select {...register('difficulty')} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm">
                {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Tipo de Experiencia</label>
            <select {...register('experienceType')} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm">
              {EXPERIENCE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Objetivo Docente</label>
            <input 
              {...register('teachingObjective')} 
              placeholder="Ej.: diagnóstico diferencial, tratamiento..."
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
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
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Preguntas/Niveles</label>
                    <select {...register('questionCount')} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs">
                      {QUESTION_COUNTS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Formato</label>
                    <select {...register('caseFormat')} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs">
                      {CASE_FORMATS.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Realismo / Ambigüedad</label>
                  <select {...register('realismLevel')} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs">
                    {REALISM_LEVELS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Estilo del Caso</label>
                  <select {...register('caseStyle')} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs">
                    {CASE_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Comparación Guías</label>
                  <select {...register('guidelineComparison')} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs">
                    {GUIDELINE_COMPARISONS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white px-4 py-3 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 disabled:opacity-50 mt-4"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Generando Caso...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span className="text-sm">Generar Experiencia</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Center Panel: Content */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        {currentProject ? (
          <div className="flex-1 overflow-y-auto p-6">
            {currentProject.structuredCase && (
              <div className="space-y-8 max-w-3xl mx-auto">
                <div className="text-center pb-6 border-b border-slate-100">
                  <h1 className="text-2xl font-bold text-slate-900">{currentProject.structuredCase.title}</h1>
                  {currentProject.structuredCase.subtitle && (
                    <p className="text-slate-500 mt-2">{currentProject.structuredCase.subtitle}</p>
                  )}
                  <div className="flex justify-center gap-3 mt-4">
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium uppercase tracking-wider">
                      {currentProject.structuredCase.difficulty}
                    </span>
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium uppercase tracking-wider">
                      {currentProject.structuredCase.audience}
                    </span>
                  </div>
                </div>

                <div className="space-y-6">
                  <section>
                    <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2 mb-3">
                      <FileText className="w-5 h-5 text-indigo-500" />
                      Presentación del Caso
                    </h2>
                    <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 space-y-4 text-sm text-slate-700">
                      <p><strong>Motivo de consulta:</strong> {currentProject.structuredCase.presentation.chiefComplaint}</p>
                      <p><strong>Anamnesis:</strong> {currentProject.structuredCase.presentation.anamnesis}</p>
                      <p><strong>Antecedentes:</strong> {currentProject.structuredCase.presentation.background}</p>
                      <p><strong>Exploración física:</strong> {currentProject.structuredCase.presentation.examination}</p>
                      <p><strong>Pruebas iniciales:</strong> {currentProject.structuredCase.presentation.initialTests}</p>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2 mb-3">
                      <RefreshCw className="w-5 h-5 text-indigo-500" />
                      Evolución Clínica
                    </h2>
                    <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 space-y-4 text-sm text-slate-700">
                      <p>{currentProject.structuredCase.development.evolution}</p>
                      <p><strong>Nuevas pruebas:</strong> {currentProject.structuredCase.development.newTests}</p>
                      <p><strong>Hallazgos:</strong> {currentProject.structuredCase.development.findings}</p>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2 mb-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      Resolución
                    </h2>
                    <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100 space-y-4 text-sm text-slate-700">
                      <p><strong>Diagnóstico final:</strong> {currentProject.structuredCase.resolution.finalDiagnosis}</p>
                      <p><strong>Razonamiento clínico:</strong> {currentProject.structuredCase.resolution.clinicalReasoning}</p>
                      <p><strong>Plan terapéutico:</strong> {currentProject.structuredCase.resolution.therapeuticPlan}</p>
                    </div>
                  </section>

                  <section className="pt-6 border-t border-slate-200">
                    <h2 className="text-xl font-bold text-slate-900 mb-6">Evaluación Final</h2>
                    <div className="space-y-8">
                      {currentProject.structuredCase.questions.map((q, qIndex) => (
                        <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                          <p className="font-medium text-slate-900 mb-4">{qIndex + 1}. {q.text}</p>
                          <div className="space-y-2">
                            {q.options.map((opt, oIndex) => {
                              const isSelected = selectedAnswers[qIndex] === oIndex;
                              const isConfirmed = showFeedback[qIndex];
                              const isCorrect = oIndex === q.correctOptionIndex;
                              
                              let btnClass = "w-full text-left p-3 rounded-lg border text-sm transition-all ";
                              if (!isConfirmed) {
                                btnClass += isSelected ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700";
                              } else {
                                if (isCorrect) btnClass += "border-emerald-500 bg-emerald-50 text-emerald-700 font-medium";
                                else if (isSelected) btnClass += "border-rose-500 bg-rose-50 text-rose-700";
                                else btnClass += "border-slate-200 opacity-50";
                              }

                              return (
                                <button
                                  key={oIndex}
                                  onClick={() => !isConfirmed && handleAnswerSelect(qIndex, oIndex)}
                                  disabled={isConfirmed}
                                  className={btnClass}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          
                          {!showFeedback[qIndex] && selectedAnswers[qIndex] !== undefined && (
                            <button
                              onClick={() => handleConfirmAnswer(qIndex)}
                              className="mt-4 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
                            >
                              Confirmar Respuesta
                            </button>
                          )}

                          {showFeedback[qIndex] && (
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className={`mt-4 p-4 rounded-lg border ${selectedAnswers[qIndex] === q.correctOptionIndex ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}
                            >
                              <p className="text-sm font-medium mb-2">
                                {selectedAnswers[qIndex] === q.correctOptionIndex ? '✅ ¡Correcto!' : '❌ Incorrecto'}
                              </p>
                              <p className="text-sm text-slate-700 mb-2">{q.explanation}</p>
                              <p className="text-xs text-slate-500 border-t border-slate-200/50 pt-2 mt-2">
                                <strong>Fundamento:</strong> {q.clinicalFoundation}
                              </p>
                            </motion.div>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            )}

            {currentProject.interactiveCase && (
              <div className="max-w-3xl mx-auto">
                <div className="text-center pb-6 border-b border-slate-100 mb-8">
                  <h1 className="text-2xl font-bold text-slate-900">{currentProject.interactiveCase.title}</h1>
                  <p className="text-sm text-slate-500 mt-2 uppercase tracking-wider font-medium">Escape Room Clínico</p>
                </div>

                {currentLevelIndex < currentProject.interactiveCase.levels.length ? (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                        Nivel {currentLevelIndex + 1} de {currentProject.interactiveCase.levels.length}
                      </span>
                      <div className="flex gap-1">
                        {currentProject.interactiveCase.levels.map((_, i) => (
                          <div key={i} className={`w-2 h-2 rounded-full ${i === currentLevelIndex ? 'bg-indigo-600' : i < currentLevelIndex ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                        ))}
                      </div>
                    </div>

                    {(() => {
                      const level = currentProject.interactiveCase.levels[currentLevelIndex];
                      const qIndex = currentLevelIndex;
                      const isConfirmed = showFeedback[qIndex];
                      const isCorrect = selectedAnswers[qIndex] === level.question.correctOptionIndex;

                      return (
                        <motion.div
                          key={currentLevelIndex}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"
                        >
                          <h2 className="text-xl font-bold text-slate-900 mb-4">{level.title}</h2>
                          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm text-slate-700 mb-6">
                            {level.narrativeContext}
                          </div>

                          <p className="font-medium text-slate-900 mb-4">{level.question.text}</p>
                          <div className="space-y-3">
                            {level.question.options.map((opt, oIndex) => {
                              const isSelected = selectedAnswers[qIndex] === oIndex;
                              let btnClass = "w-full text-left p-4 rounded-xl border text-sm transition-all ";
                              
                              if (!isConfirmed) {
                                btnClass += isSelected ? "border-indigo-500 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-500" : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700";
                              } else {
                                if (oIndex === level.question.correctOptionIndex) btnClass += "border-emerald-500 bg-emerald-50 text-emerald-700 font-medium";
                                else if (isSelected) btnClass += "border-rose-500 bg-rose-50 text-rose-700";
                                else btnClass += "border-slate-200 opacity-40";
                              }

                              return (
                                <button
                                  key={oIndex}
                                  onClick={() => !isConfirmed && handleAnswerSelect(qIndex, oIndex)}
                                  disabled={isConfirmed}
                                  className={btnClass}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          {!isConfirmed && selectedAnswers[qIndex] !== undefined && (
                            <button
                              onClick={() => handleConfirmAnswer(qIndex)}
                              className="mt-6 w-full py-3 bg-slate-900 text-white text-sm font-medium rounded-xl hover:bg-slate-800 transition-colors"
                            >
                              Tomar Decisión
                            </button>
                          )}

                          {isConfirmed && (
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className={`mt-6 p-5 rounded-xl border ${isCorrect ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}
                            >
                              <div className="flex items-start gap-3">
                                {isCorrect ? <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5" /> : <XCircle className="w-5 h-5 text-rose-600 mt-0.5" />}
                                <div>
                                  <p className={`text-sm font-bold mb-1 ${isCorrect ? 'text-emerald-800' : 'text-rose-800'}`}>
                                    {isCorrect ? '¡Decisión Correcta!' : 'Decisión Subóptima'}
                                  </p>
                                  <p className="text-sm text-slate-700 mb-3">{level.question.explanation}</p>
                                  
                                  {isCorrect ? (
                                    <button
                                      onClick={handleNextLevel}
                                      className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors"
                                    >
                                      Avanzar al siguiente nivel
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => {
                                        const newAnswers = {...selectedAnswers};
                                        delete newAnswers[qIndex];
                                        setSelectedAnswers(newAnswers);
                                        const newFeedback = {...showFeedback};
                                        delete newFeedback[qIndex];
                                        setShowFeedback(newFeedback);
                                      }}
                                      className="px-4 py-2 bg-rose-600 text-white text-sm font-medium rounded-lg hover:bg-rose-700 transition-colors"
                                    >
                                      Replantear decisión
                                    </button>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </motion.div>
                      );
                    })()}
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm text-center"
                  >
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">¡Caso Completado!</h2>
                    <p className="text-slate-600 mb-8">Has superado todas las fases del razonamiento clínico.</p>
                    
                    <div className="text-left bg-slate-50 p-6 rounded-xl border border-slate-100 space-y-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 mb-1">Diagnóstico Definitivo</h3>
                        <p className="text-sm text-slate-700">{currentProject.interactiveCase.finalResolution.diagnosis}</p>
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 mb-1">Manejo Correcto</h3>
                        <p className="text-sm text-slate-700">{currentProject.interactiveCase.finalResolution.management}</p>
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 mb-2">Lecciones Aprendidas</h3>
                        <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                          {currentProject.interactiveCase.finalResolution.lessonsLearned.map((l, i) => (
                            <li key={i}>{l}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center">
            <BookOpen className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-lg font-medium text-slate-600">No hay ningún caso activo</p>
            <p className="text-sm mt-2">Configura los parámetros a la izquierda y haz clic en Generar para comenzar.</p>
          </div>
        )}
      </div>

      {/* Right Panel: Resources & Assistance */}
      <div className="w-full md:w-80 flex-shrink-0 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-y-auto flex flex-col">
        {currentProject ? (
          <div className="p-5 space-y-6">
            {/* Objectives */}
            <section>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Settings2 className="w-4 h-4" /> Objetivos Docentes
              </h3>
              <ul className="space-y-2">
                {(currentProject.structuredCase?.teachingObjectives || currentProject.interactiveCase?.teachingObjectives || []).map((obj, i) => (
                  <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                    <span className="text-indigo-400 mt-0.5">•</span> {obj}
                  </li>
                ))}
              </ul>
            </section>

            {/* Pearls */}
            <section>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500" /> Perlas Clínicas
              </h3>
              <div className="space-y-3">
                {(currentProject.structuredCase?.learningPearls || currentProject.interactiveCase?.learningPearls || []).map((pearl, i) => (
                  <div key={i} className="bg-amber-50 p-3 rounded-lg border border-amber-100 text-sm text-amber-900">
                    {pearl}
                  </div>
                ))}
              </div>
            </section>

            {/* Errors */}
            {currentProject.structuredCase?.resolution.commonErrors && (
              <section>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500" /> Errores Frecuentes
                </h3>
                <ul className="space-y-2">
                  {currentProject.structuredCase.resolution.commonErrors.map((err, i) => (
                    <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                      <span className="text-rose-400 mt-0.5">×</span> {err}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Guidelines */}
            {(currentProject.structuredCase?.guidelineComparison || currentProject.interactiveCase?.guidelineComparison) && (
              <section>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-blue-500" /> Comparación de Guías
                </h3>
                <div className="space-y-3 text-sm">
                  {(() => {
                    const guides = currentProject.structuredCase?.guidelineComparison || currentProject.interactiveCase?.guidelineComparison;
                    if (!guides) return null;
                    return (
                      <>
                        {guides.eau && (
                          <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                            <strong className="text-blue-900 block mb-1">EAU:</strong>
                            <span className="text-blue-800">{guides.eau}</span>
                          </div>
                        )}
                        {guides.aua && (
                          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                            <strong className="text-slate-900 block mb-1">AUA:</strong>
                            <span className="text-slate-700">{guides.aua}</span>
                          </div>
                        )}
                        {guides.differences && (
                          <div className="p-3 border border-slate-200 rounded-lg">
                            <strong className="text-slate-900 block mb-1">Diferencias clave:</strong>
                            <span className="text-slate-700">{guides.differences}</span>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </section>
            )}
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400 p-8 text-center">
            <p className="text-sm">Los objetivos, perlas clínicas y guías aparecerán aquí una vez generado el caso.</p>
          </div>
        )}
      </div>
    </div>
  );
}
