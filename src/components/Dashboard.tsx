import { Activity, BookOpen, Microscope, ArrowRight } from 'lucide-react';
import { Tab } from '../types';
import { motion } from 'motion/react';

interface DashboardProps {
  setActiveTab: (tab: Tab) => void;
}

export default function Dashboard({ setActiveTab }: DashboardProps) {
  const tools = [
    {
      id: 'clinical',
      title: 'Área Asistencial',
      description: 'Generación de notas clínicas, informes de alta y protocolos en texto plano para HCE.',
      icon: Activity,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      border: 'hover:border-emerald-200'
    },
    {
      id: 'teaching',
      title: 'Área Docente',
      description: 'Creación de casos clínicos, guías de estudio e imágenes médicas (esquemas, algoritmos).',
      icon: BookOpen,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      border: 'hover:border-amber-200'
    },
    {
      id: 'research',
      title: 'Área Investigadora',
      description: 'Análisis de abstracts, traducción médica y extracción de datos clave de literatura.',
      icon: Microscope,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      border: 'hover:border-purple-200'
    }
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="p-8 space-y-8 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Bienvenido/a</h1>
        <p className="text-slate-500 mt-1">Selecciona una herramienta de IA para comenzar tu trabajo.</p>
      </motion.div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <motion.button
              key={tool.id}
              variants={item}
              onClick={() => setActiveTab(tool.id as Tab)}
              className={`text-left bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all hover:shadow-md ${tool.border} group flex flex-col h-full active:scale-[0.98]`}
            >
              <div className={`p-3 rounded-xl inline-flex w-fit ${tool.bg} mb-4 group-hover:scale-110 transition-transform`}>
                <Icon className={`w-6 h-6 ${tool.color}`} />
              </div>
              <h2 className="text-lg font-semibold text-slate-900 mb-2">{tool.title}</h2>
              <p className="text-sm text-slate-500 flex-1 leading-relaxed">{tool.description}</p>
              <div className="mt-6 flex items-center text-sm font-medium text-slate-400 group-hover:text-slate-900 transition-colors">
                <span>Acceder a la herramienta</span>
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}

