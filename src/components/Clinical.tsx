import { useState, useRef, useEffect } from 'react';
import { FileText, Copy, Check, RotateCcw, PlusCircle, PenTool, Save, Trash2, Download, Maximize2, Minimize2, Bell, Stethoscope, ChevronDown, ChevronUp, FilePlus, RefreshCw, AlignLeft, AlignJustify, Loader2 } from 'lucide-react';
import { generateClinicalDocument, appendClinicalDocument, rewriteClinicalDocument } from '../services/ai';
import { motion, AnimatePresence } from 'motion/react';
import ClinicalReminders from './ClinicalReminders';

const DOCUMENT_TYPES = [
  'Nota clínica (SOAP)',
  'Informe de Alta',
  'Protocolo Quirúrgico',
  'Control en Consulta',
  'Evolución',
  'Interconsulta',
  'Procedimiento',
  'Consentimiento resumido',
  'Informe de pruebas complementarias'
];

const QUICK_TEMPLATES = [
  'Hematuria', 'PSA elevado', 'Cólico nefrítico', 'Infección urinaria', 
  'Masa renal', 'Seguimiento oncológico', 'Revisión postoperatoria', 
  'LUTS/HBP', 'Escroto agudo', 'Litiasis', 'Cistoscopia', 'Ecografía urológica', 'Sondaje'
];

const QUICK_CHIPS = [
  'No fiebre', 'No síndrome miccional', 'Orina clara', 'Buen estado general', 
  'Sin dolor lumbar', 'Tacto rectal anodino', 'Eco sin hidronefrosis', 
  'Residuo postmiccional bajo', 'Se informa al paciente', 'Se explican signos de alarma'
];

const QUICK_BLOCKS = [
  'Ecografía', 'Cistoscopia', 'Tacto rectal', 'Uroflujometría', 
  'Estudio urodinámico', 'TAC', 'AP', 'RM', 'PET', 'Analítica', 
  'Complicación', 'Plan de seguimiento'
];

const TEXT_STYLES = [
  'texto plano estándar',
  'ultracompacto',
  'SOAP clásico',
  'narrativo clínico',
  'informe estructurado',
  'protocolo técnico'
];

export default function Clinical() {
  const [activeTab, setActiveTab] = useState<'document' | 'reminders'>('document');
  const [docType, setDocType] = useState(DOCUMENT_TYPES[0]);
  const [inputData, setInputData] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [textStyle, setTextStyle] = useState(TEXT_STYLES[0]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (result && (history.length === 0 || history[history.length - 1] !== result)) {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(result);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    }
  }, [result]);

  const handleGenerate = async () => {
    if (!inputData) return;
    setLoading(true);
    try {
      const generatedText = await generateClinicalDocument(docType, inputData, textStyle);
      setResult(generatedText || '');
    } catch (error) {
      console.error(error);
      alert('Error al generar el documento clínico.');
    } finally {
      setLoading(false);
    }
  };

  const handleAppend = async () => {
    if (!inputData || !result) return;
    setLoading(true);
    try {
      const updatedText = await appendClinicalDocument(result, inputData, textStyle);
      setResult(updatedText || '');
      setInputData(''); // Clear input after appending
    } catch (error) {
      console.error(error);
      alert('Error al anexar al documento clínico.');
    } finally {
      setLoading(false);
    }
  };

  const handleRewrite = async (style: string) => {
    if (!result) return;
    setLoading(true);
    try {
      const updatedText = await rewriteClinicalDocument(result, style);
      setResult(updatedText || '');
      setTextStyle(style);
    } catch (error) {
      console.error(error);
      alert('Error al reescribir el documento clínico.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([result], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `documento_clinico_${new Date().toISOString().slice(0,10)}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleClear = () => {
    setInputData('');
  };

  const handleNewNote = () => {
    setInputData('');
    setResult('');
    setHistory([]);
    setHistoryIndex(-1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setResult(history[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setResult(history[historyIndex + 1]);
    }
  };

  const insertTemplate = (template: string) => {
    setInputData(prev => prev ? `${prev}\n\n[Plantilla: ${template}]\n` : `[Plantilla: ${template}]\n`);
  };

  const insertChip = (chip: string) => {
    setInputData(prev => prev ? `${prev}, ${chip.toLowerCase()}` : chip);
  };

  const insertBlock = (block: string) => {
    setInputData(prev => prev ? `${prev}\n\n${block.toUpperCase()}:\n` : `${block.toUpperCase()}:\n`);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-4 md:p-8 space-y-6 mx-auto ${isExpanded ? 'max-w-full' : 'max-w-[1600px]'}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Área Asistencial</h1>
          <p className="text-slate-500 mt-1">Documentación clínica rápida y acumulativa en texto plano.</p>
        </div>
        <div className="flex space-x-2 p-1 bg-slate-200/50 rounded-xl">
          <button
            onClick={() => setActiveTab('document')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
              activeTab === 'document' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Documentación</span>
          </button>
          <button
            onClick={() => setActiveTab('reminders')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
              activeTab === 'reminders' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Recordatorios</span>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'document' ? (
          <motion.div 
            key="document"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className={`flex flex-col ${isExpanded ? '' : 'lg:flex-row'} gap-6 h-[calc(100vh-12rem)]`}
          >
            {/* Left Panel: Construction */}
            <div className={`${isExpanded ? 'hidden' : 'w-full lg:w-[400px] xl:w-[450px]'} flex-shrink-0 flex flex-col gap-4 overflow-y-auto pr-2`}>
              
              {/* Document Type */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Tipo de Documento
                </label>
                <select 
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                >
                  {DOCUMENT_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>

              {/* Input Area */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Entrada Clínica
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
                  value={inputData}
                  onChange={(e) => setInputData(e.target.value)}
                  placeholder="Escribe síntomas, hallazgos, diagnóstico o pega resultados de pruebas..."
                  className="w-full flex-1 min-h-[150px] p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none text-sm"
                />

                {/* Quick Adders */}
                <div className="mt-4 space-y-4">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Plantillas Rápidas</p>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_TEMPLATES.map(t => (
                        <button key={t} onClick={() => insertTemplate(t)} className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded-md transition-colors">
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Frases Frecuentes</p>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_CHIPS.map(c => (
                        <button key={c} onClick={() => insertChip(c)} className="text-[10px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-100 px-2 py-1 rounded-md transition-colors">
                          + {c}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Añadir Bloque</p>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_BLOCKS.map(b => (
                        <button key={b} onClick={() => insertBlock(b)} className="text-[10px] bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100 px-2 py-1 rounded-md transition-colors">
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Main Actions */}
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button
                    onClick={handleGenerate}
                    disabled={loading || !inputData}
                    className="col-span-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-3 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    {loading && !result ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                    <span>Generar Documento Inicial</span>
                  </button>
                  
                  <button
                    onClick={handleAppend}
                    disabled={loading || !inputData || !result}
                    className="col-span-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 disabled:opacity-50 shadow-sm"
                  >
                    {loading && result ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-5 h-5" />}
                    <span>Añadir al Documento Actual</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Panel: Live Document */}
            <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
              {/* Top Bar */}
              <div className="bg-slate-50 border-b border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <select 
                    value={textStyle}
                    onChange={(e) => setTextStyle(e.target.value)}
                    className="p-1.5 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  >
                    {TEXT_STYLES.map(style => <option key={style} value={style}>{style}</option>)}
                  </select>
                  <button 
                    onClick={() => handleRewrite('ultracompacto')}
                    disabled={!result || loading}
                    className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200 rounded-md transition-colors disabled:opacity-50"
                    title="Convertir a telegráfico"
                  >
                    <AlignLeft className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleRewrite('narrativo clínico')}
                    disabled={!result || loading}
                    className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200 rounded-md transition-colors disabled:opacity-50"
                    title="Convertir a narrativo"
                  >
                    <AlignJustify className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 mr-2 border-r border-slate-200 pr-3">
                    <button 
                      onClick={handleUndo} disabled={historyIndex <= 0}
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200 rounded-md transition-colors disabled:opacity-50"
                      title="Deshacer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={handleRedo} disabled={historyIndex >= history.length - 1}
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200 rounded-md transition-colors disabled:opacity-50"
                      title="Rehacer"
                      style={{ transform: 'scaleX(-1)' }}
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>

                  <button 
                    onClick={handleDownload} disabled={!result}
                    className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200 rounded-md transition-colors disabled:opacity-50"
                    title="Descargar TXT"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200 rounded-md transition-colors hidden lg:block"
                    title={isExpanded ? "Contraer" : "Expandir"}
                  >
                    {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={handleCopy}
                    disabled={!result}
                    className="flex items-center space-x-1.5 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 ml-2"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Copiado' : 'Copiar para HCE'}</span>
                  </button>
                </div>
              </div>

              {/* Editor */}
              <div className="flex-1 relative bg-white">
                {!result && !loading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 p-8 text-center pointer-events-none">
                    <FileText className="w-12 h-12 mb-4 opacity-20" />
                    <p className="text-lg font-medium text-slate-600">Documento Vacío</p>
                    <p className="text-sm mt-2 max-w-sm">Genera un documento inicial o pega texto aquí para empezar a editar.</p>
                  </div>
                )}
                <textarea
                  ref={textareaRef}
                  value={result}
                  onChange={(e) => setResult(e.target.value)}
                  placeholder="El texto generado aparecerá aquí. Puedes editarlo manualmente en cualquier momento..."
                  className="w-full h-full p-6 bg-transparent border-none focus:ring-0 text-sm font-mono text-slate-800 resize-none leading-relaxed"
                  spellCheck="false"
                />
              </div>

              {/* Bottom Bar */}
              <div className="bg-slate-50 border-t border-slate-200 p-3 flex justify-between items-center">
                <span className="text-xs text-slate-500 font-medium">
                  {result ? `${result.split(/\s+/).filter(w => w.length > 0).length} palabras` : '0 palabras'}
                </span>
                <div className="flex gap-2">
                  <button 
                    onClick={handleNewNote}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-md hover:bg-slate-200 transition-colors"
                  >
                    Nueva Nota
                  </button>
                  <button 
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-md hover:bg-slate-200 transition-colors flex items-center gap-1"
                  >
                    <Save className="w-3.5 h-3.5" /> Guardar Borrador
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="reminders"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6"
          >
            <ClinicalReminders />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
