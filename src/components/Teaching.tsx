import { useState } from 'react';
import { BookOpen, Loader2, Volume2, Search, RotateCcw, Image as ImageIcon, Presentation, Stethoscope } from 'lucide-react';
import { generateTeachingMaterial, generateSpeech } from '../services/ai';
import Markdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import VisualGenerator from './VisualGenerator';
import Presentations from './Presentations';
import ClinicalCases from './ClinicalCases';

const MATERIAL_TYPES = [
  'Caso Clínico de Estudio',
  'Preguntas de Opción Múltiple (Test)',
  'Guía de Estudio Resumida'
];

export default function Teaching() {
  const [activeTab, setActiveTab] = useState<'text' | 'visual' | 'presentations' | 'cases'>('text');
  
  // Text state
  const [materialType, setMaterialType] = useState(MATERIAL_TYPES[0]);
  const [topic, setTopic] = useState('');
  const [useSearch, setUseSearch] = useState(false);
  const [textResult, setTextResult] = useState('');
  const [loadingText, setLoadingText] = useState(false);
  const [playing, setPlaying] = useState(false);

  const handleGenerateText = async () => {
    if (!topic) return;
    setLoadingText(true);
    setTextResult('');
    try {
      const generatedText = await generateTeachingMaterial(materialType, topic, useSearch);
      setTextResult(generatedText || '');
    } catch (error) {
      console.error(error);
      setTextResult('Error al generar el material docente.');
    } finally {
      setLoadingText(false);
    }
  };

  const handleTTS = async () => {
    if (!textResult || playing) return;
    setPlaying(true);
    try {
      const base64Audio = await generateSpeech(textResult.substring(0, 1000));
      if (base64Audio) {
        const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
        audio.onended = () => setPlaying(false);
        audio.play();
      } else {
        setPlaying(false);
      }
    } catch (error) {
      console.error('TTS error:', error);
      setPlaying(false);
    }
  };

  const handleClearText = () => {
    setTopic('');
    setTextResult('');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 space-y-8 max-w-7xl mx-auto"
    >
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Área Docente</h1>
        <p className="text-slate-500 mt-1">Generación de material educativo, casos clínicos e imágenes con IA.</p>
      </div>

      <div className="flex space-x-2 p-1 bg-slate-200/50 rounded-xl w-fit">
        <button
          onClick={() => setActiveTab('text')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
            activeTab === 'text' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Generador de Texto</span>
        </button>
        <button
          onClick={() => setActiveTab('visual')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
            activeTab === 'visual' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>Generador Visual</span>
        </button>
        <button
          onClick={() => setActiveTab('presentations')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
            activeTab === 'presentations' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Presentation className="w-4 h-4" />
          <span>Presentaciones</span>
        </button>
        <button
          onClick={() => setActiveTab('cases')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
            activeTab === 'cases' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Stethoscope className="w-4 h-4" />
          <span>Casos Clínicos</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
        <AnimatePresence mode="wait">
          {activeTab === 'text' ? (
            <motion.div 
              key="text"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-4 max-w-4xl mx-auto"
            >
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-700">
                  Tipo de Material
                </label>
                <button 
                  onClick={handleClearText}
                  className="text-xs text-slate-400 hover:text-slate-600 flex items-center space-x-1 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Limpiar</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {MATERIAL_TYPES.map((type) => (
                  <button
                    key={type}
                    onClick={() => setMaterialType(type)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      materialType === type
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2 mt-4">
                  Tema o patología
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Ej: Infarto agudo de miocardio, Fisiología renal..."
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all text-sm"
                />
              </div>

              <div className="flex items-center space-x-2 py-2">
                <button
                  onClick={() => setUseSearch(!useSearch)}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                    useSearch 
                      ? 'bg-blue-50 text-blue-700 border-blue-200' 
                      : 'bg-slate-50 text-slate-500 border-slate-200'
                  }`}
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Usar Google Search para datos actualizados</span>
                </button>
              </div>
              
              <button
                onClick={handleGenerateText}
                disabled={loadingText || !topic}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white px-4 py-3 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
              >
                {loadingText ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <BookOpen className="w-5 h-5" />
                    <span>Generar {materialType}</span>
                  </>
                )}
              </button>

              {textResult && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-8 pt-6 border-t border-slate-200"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Material Generado</h3>
                    <button
                      onClick={handleTTS}
                      disabled={playing}
                      className={`flex items-center space-x-2 text-sm font-medium transition-colors px-3 py-1.5 rounded-lg ${
                        playing ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-600 hover:bg-amber-50 hover:text-amber-600'
                      }`}
                    >
                      <Volume2 className={`w-4 h-4 ${playing ? 'animate-pulse' : ''}`} />
                      <span>{playing ? 'Escuchando...' : 'Escuchar'}</span>
                    </button>
                  </div>
                  <div className="prose prose-slate prose-sm max-w-none bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-inner overflow-y-auto max-h-[500px]">
                    <Markdown>{textResult}</Markdown>
                  </div>
                </motion.div>
              )}
            </motion.div>
          ) : activeTab === 'visual' ? (
            <motion.div 
              key="visual"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="max-w-4xl mx-auto"
            >
              <VisualGenerator />
            </motion.div>
          ) : activeTab === 'presentations' ? (
            <motion.div 
              key="presentations"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="w-full"
            >
              <Presentations />
            </motion.div>
          ) : (
            <motion.div 
              key="cases"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="w-full"
            >
              <ClinicalCases />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
