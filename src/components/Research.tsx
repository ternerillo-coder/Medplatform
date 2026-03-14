import { useState } from 'react';
import { Microscope, Loader2, Volume2, Search, RotateCcw } from 'lucide-react';
import { analyzeResearchText, generateSpeech } from '../services/ai';
import Markdown from 'react-markdown';
import { motion } from 'motion/react';

const RESEARCH_TASKS = [
  'Resumen de Abstract',
  'Traducción Médica (a Español)',
  'Extracción de Metodología y Resultados',
  'Análisis Crítico de Evidencia'
];

export default function Research() {
  const [taskType, setTaskType] = useState(RESEARCH_TASKS[0]);
  const [text, setText] = useState('');
  const [useSearch, setUseSearch] = useState(false);
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);

  const handleAnalyze = async () => {
    if (!text) return;
    setLoading(true);
    setResult('');
    try {
      const generatedText = await analyzeResearchText(taskType, text, useSearch);
      setResult(generatedText || '');
    } catch (error) {
      console.error(error);
      setResult('Error al analizar el texto de investigación.');
    } finally {
      setLoading(false);
    }
  };

  const handleTTS = async () => {
    if (!result || playing) return;
    setPlaying(true);
    try {
      const base64Audio = await generateSpeech(result.substring(0, 1000));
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

  const handleClear = () => {
    setText('');
    setResult('');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 space-y-8 max-w-4xl mx-auto"
    >
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Área Investigadora</h1>
        <p className="text-slate-500 mt-1">Análisis de literatura científica y gestión de datos con IA.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-slate-700">
              Tipo de Análisis
            </label>
            <button 
              onClick={handleClear}
              className="text-xs text-slate-400 hover:text-slate-600 flex items-center space-x-1 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Limpiar</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {RESEARCH_TASKS.map((task) => (
              <button
                key={task}
                onClick={() => setTaskType(task)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  taskType === task
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {task}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2 mt-4">
              Texto del artículo / Abstract
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Pega aquí el texto que deseas analizar..."
              className="w-full h-40 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all resize-none text-sm"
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
              <span>Usar Google Search para contrastar datos</span>
            </button>
          </div>
          
          <button
            onClick={handleAnalyze}
            disabled={loading || !text}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white px-4 py-3 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Microscope className="w-5 h-5" />
                <span>Ejecutar {taskType}</span>
              </>
            )}
          </button>
        </div>

        {result && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-8 pt-6 border-t border-slate-200"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Análisis Generado</h3>
              <button
                onClick={handleTTS}
                disabled={playing}
                className={`flex items-center space-x-2 text-sm font-medium transition-colors px-3 py-1.5 rounded-lg ${
                  playing ? 'bg-purple-50 text-purple-600' : 'bg-slate-100 text-slate-600 hover:bg-purple-50 hover:text-purple-600'
                }`}
              >
                <Volume2 className={`w-4 h-4 ${playing ? 'animate-pulse' : ''}`} />
                <span>{playing ? 'Escuchando...' : 'Escuchar'}</span>
              </button>
            </div>
            <div className="prose prose-slate prose-sm max-w-none bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-inner overflow-y-auto max-h-[500px]">
              <Markdown>{result}</Markdown>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
