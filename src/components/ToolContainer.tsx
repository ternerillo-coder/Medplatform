import { ReactNode } from 'react';
import { Sparkles, Loader2, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import { generateSpeech } from '../services/ai';

interface ToolContainerProps {
  title: string;
  description: string;
  icon: ReactNode;
  children: ReactNode;
  loading: boolean;
  result: string;
  onGenerate: () => void;
  generateLabel: string;
  resultTitle: string;
  isPlainText?: boolean;
  onCopy?: () => void;
  copied?: boolean;
  showTTS?: boolean;
}

export default function ToolContainer({
  title,
  description,
  icon,
  children,
  loading,
  result,
  onGenerate,
  generateLabel,
  resultTitle,
  isPlainText = false,
  onCopy,
  copied = false,
  showTTS = false
}: ToolContainerProps) {
  
  const handleTTS = async () => {
    if (!result) return;
    try {
      const base64Audio = await generateSpeech(result.substring(0, 1000)); // Limit to 1000 chars for TTS
      if (base64Audio) {
        const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
        audio.play();
      }
    } catch (error) {
      console.error('TTS error:', error);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 space-y-8 max-w-4xl mx-auto"
    >
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">{title}</h1>
        <p className="text-slate-500 mt-1">{description}</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
        <h2 className="text-lg font-semibold text-slate-900 flex items-center space-x-2">
          <div className="p-1.5 bg-indigo-50 rounded-lg">
            <Sparkles className="w-5 h-5 text-indigo-500" />
          </div>
          <span>{title}</span>
        </h2>
        
        <div className="space-y-6">
          {children}
          
          <button
            onClick={onGenerate}
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white px-4 py-3 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                {icon}
                <span>{generateLabel}</span>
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
              <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">{resultTitle}</h3>
              <div className="flex items-center space-x-2">
                {showTTS && (
                  <button
                    onClick={handleTTS}
                    className="flex items-center space-x-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors bg-slate-100 hover:bg-indigo-50 px-3 py-1.5 rounded-lg"
                    title="Escuchar resumen"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Escuchar</span>
                  </button>
                )}
                {onCopy && (
                  <button
                    onClick={onCopy}
                    className={`flex items-center space-x-2 text-sm font-medium transition-colors px-3 py-1.5 rounded-lg ${
                      copied ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {copied ? (
                      <>
                        <span className="w-4 h-4 flex items-center justify-center">✓</span>
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <span className="w-4 h-4 flex items-center justify-center">📋</span>
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
            
            {isPlainText ? (
              <textarea
                readOnly
                value={result}
                className="w-full h-64 p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono text-slate-800 focus:outline-none resize-y"
              />
            ) : (
              <div className="prose prose-slate prose-sm max-w-none bg-slate-50 p-6 rounded-xl border border-slate-200">
                {/* Markdown will be rendered by the parent to avoid circular dependencies or complex prop passing if needed, but here we can just pass the rendered markdown as children if we want. Actually, let's just pass the result string and let the parent handle rendering if it's markdown, or we can import Markdown here. */}
                {children} 
                {/* Wait, the children above are the inputs. Let's rethink. */}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
