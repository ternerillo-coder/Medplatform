import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './components/Dashboard';
import Clinical from './components/Clinical';
import Teaching from './components/Teaching';
import Research from './components/Research';
import { Tab } from './types';

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [hasKey, setHasKey] = useState(true);
  const [checkingKey, setCheckingKey] = useState(true);

  useEffect(() => {
    async function checkKey() {
      if (window.aistudio) {
        try {
          const has = await window.aistudio.hasSelectedApiKey();
          setHasKey(has);
        } catch (e) {
          console.error(e);
        }
      }
      setCheckingKey(false);
    }
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio) {
      try {
        await window.aistudio.openSelectKey();
        setHasKey(true);
      } catch (e) {
        console.error(e);
      }
    }
  };

  if (checkingKey) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">Cargando...</div>;
  }

  if (!hasKey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center max-w-md w-full">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">API Key Requerida</h1>
          <p className="text-slate-600 mb-6">
            Para utilizar las funciones avanzadas de generación de imágenes, necesitas seleccionar una API Key de un proyecto de Google Cloud con facturación habilitada.
            <br/><br/>
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline font-medium">Más información sobre facturación</a>
          </p>
          <button
            onClick={handleSelectKey}
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors w-full"
          >
            Seleccionar API Key
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <TopBar />
        
        <main className="flex-1 overflow-y-auto">
          {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
          {activeTab === 'clinical' && <Clinical />}
          {activeTab === 'teaching' && <Teaching />}
          {activeTab === 'research' && <Research />}
        </main>
      </div>
    </div>
  );
}
