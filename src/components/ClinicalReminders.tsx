import { useState, useMemo } from 'react';
import { Bell, Calendar, Mail, CheckCircle2, Copy, Clock, AlertTriangle, Plus, Filter, ArrowUpDown } from 'lucide-react';

interface Reminder {
  id: string;
  patient: string;
  reason: string;
  date: string;
  time?: string;
  priority: 'baja' | 'media' | 'alta';
  notes: string;
  linkedDoc?: string;
  status: 'pending' | 'completed';
}

type SortOption = 'date_asc' | 'date_desc' | 'priority' | 'patient';
type FilterOption = 'all' | 'pending' | 'completed';

export default function ClinicalReminders() {
  const [reminders, setReminders] = useState<Reminder[]>([
    {
      id: '1',
      patient: 'Juan Pérez',
      reason: 'Revisar PSA en 6 meses',
      date: '2026-09-09',
      priority: 'media',
      notes: 'Paciente con PSA previo de 3.5. Control rutinario.',
      status: 'pending'
    },
    {
      id: '2',
      patient: 'María Gómez',
      reason: 'Llamar por resultado de AP',
      date: '2026-03-15',
      time: '12:00',
      priority: 'alta',
      notes: 'Biopsia vesical pendiente de resultado. Llamar en cuanto esté disponible.',
      status: 'pending'
    }
  ]);

  const [showForm, setShowForm] = useState(false);
  const [newReminder, setNewReminder] = useState<Partial<Reminder>>({
    priority: 'media',
    status: 'pending'
  });

  const [sortBy, setSortBy] = useState<SortOption>('date_asc');
  const [filterBy, setFilterBy] = useState<FilterOption>('all');

  const handleSave = () => {
    if (!newReminder.patient || !newReminder.reason || !newReminder.date) return;
    
    setReminders([{
      ...newReminder,
      id: Math.random().toString(36).substring(7),
    } as Reminder, ...reminders]);
    
    setNewReminder({ priority: 'media', status: 'pending' });
    setShowForm(false);
  };

  const toggleStatus = (id: string) => {
    setReminders(reminders.map(r => r.id === id ? { ...r, status: r.status === 'pending' ? 'completed' : 'pending' } : r));
  };

  const filteredAndSortedReminders = useMemo(() => {
    let result = [...reminders];

    // Filter
    if (filterBy !== 'all') {
      result = result.filter(r => r.status === filterBy);
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'date_asc') {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortBy === 'date_desc') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      } else if (sortBy === 'priority') {
        const priorityWeight = { alta: 3, media: 2, baja: 1 };
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      } else if (sortBy === 'patient') {
        return a.patient.localeCompare(b.patient);
      }
      return 0;
    });

    return result;
  }, [reminders, sortBy, filterBy]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Recordatorios y Seguimiento</h2>
          <p className="text-sm text-slate-500">Gestiona avisos, tareas y revisiones de pacientes.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Nuevo Recordatorio
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-3 rounded-xl border border-slate-200">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-600">Filtrar:</span>
          <select
            value={filterBy}
            onChange={(e) => setFilterBy(e.target.value as FilterOption)}
            className="p-1.5 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          >
            <option value="all">Todos</option>
            <option value="pending">Pendientes</option>
            <option value="completed">Completados</option>
          </select>
        </div>
        
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-600">Ordenar por:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="p-1.5 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          >
            <option value="date_asc">Fecha (más próximos)</option>
            <option value="date_desc">Fecha (más lejanos)</option>
            <option value="priority">Prioridad (alta primero)</option>
            <option value="patient">Paciente (A-Z)</option>
          </select>
        </div>
      </div>

      {showForm && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Paciente / Identificador</label>
              <input
                type="text"
                value={newReminder.patient || ''}
                onChange={e => setNewReminder({...newReminder, patient: e.target.value})}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm"
                placeholder="Ej. Juan Pérez / NHC 123456"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Motivo del recordatorio</label>
              <input
                type="text"
                value={newReminder.reason || ''}
                onChange={e => setNewReminder({...newReminder, reason: e.target.value})}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm"
                placeholder="Ej. Revisar PSA, Llamar por AP..."
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Fecha</label>
              <input
                type="date"
                value={newReminder.date || ''}
                onChange={e => setNewReminder({...newReminder, date: e.target.value})}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Hora (opcional)</label>
                <input
                  type="time"
                  value={newReminder.time || ''}
                  onChange={e => setNewReminder({...newReminder, time: e.target.value})}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Prioridad</label>
                <select
                  value={newReminder.priority || 'media'}
                  onChange={e => setNewReminder({...newReminder, priority: e.target.value as any})}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm"
                >
                  <option value="baja">Baja</option>
                  <option value="media">Media</option>
                  <option value="alta">Alta</option>
                </select>
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Notas adicionales</label>
            <textarea
              value={newReminder.notes || ''}
              onChange={e => setNewReminder({...newReminder, notes: e.target.value})}
              className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm h-20 resize-none"
              placeholder="Detalles adicionales..."
            />
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={!newReminder.patient || !newReminder.reason || !newReminder.date}
              className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50"
            >
              Guardar Recordatorio
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {filteredAndSortedReminders.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-sm">
            No se encontraron recordatorios con los filtros actuales.
          </div>
        ) : (
          filteredAndSortedReminders.map(reminder => (
            <div key={reminder.id} className={`bg-white border rounded-xl p-4 flex items-start gap-4 transition-all ${reminder.status === 'completed' ? 'border-slate-200 opacity-60' : reminder.priority === 'alta' ? 'border-rose-200 shadow-sm' : 'border-slate-200 shadow-sm'}`}>
              <button 
                onClick={() => toggleStatus(reminder.id)}
                className={`mt-1 flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${reminder.status === 'completed' ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 text-transparent hover:border-emerald-500'}`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
              </button>
              <div className="flex-1">
                <div className="flex items-start justify-between mb-1">
                  <h3 className={`font-medium ${reminder.status === 'completed' ? 'text-slate-500 line-through' : 'text-slate-900'}`}>{reminder.reason}</h3>
                  <div className="flex items-center gap-2">
                    {reminder.priority === 'alta' && <AlertTriangle className="w-4 h-4 text-rose-500" />}
                    <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {reminder.date} {reminder.time && `• ${reminder.time}`}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-slate-600 font-medium mb-1">{reminder.patient}</p>
                {reminder.notes && <p className="text-sm text-slate-500">{reminder.notes}</p>}
                
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-100">
                  <button className="text-xs font-medium text-slate-500 hover:text-indigo-600 flex items-center gap-1 transition-colors">
                    <Calendar className="w-3.5 h-3.5" /> Añadir a calendario
                  </button>
                  <button className="text-xs font-medium text-slate-500 hover:text-indigo-600 flex items-center gap-1 transition-colors">
                    <Mail className="w-3.5 h-3.5" /> Enviar aviso
                  </button>
                  <button className="text-xs font-medium text-slate-500 hover:text-indigo-600 flex items-center gap-1 transition-colors">
                    <Copy className="w-3.5 h-3.5" /> Duplicar
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
