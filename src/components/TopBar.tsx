import { UserCircle } from 'lucide-react';

export default function TopBar() {
  return (
    <div className="h-16 bg-white border-b border-slate-200 flex items-center justify-end px-8 shrink-0">
      <div className="flex items-center space-x-3">
        <div className="text-right">
          <p className="text-sm font-medium text-slate-900">Doctor/a</p>
          <p className="text-xs text-slate-500">Medicina Interna</p>
        </div>
        <UserCircle className="w-8 h-8 text-slate-400" />
      </div>
    </div>
  );
}
