
import React from 'react';
import { MethodType } from '../types';

interface SidebarProps {
  activeMethod: MethodType;
  onSelectMethod: (method: MethodType) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeMethod, onSelectMethod }) => {
  const methods = [
    { id: MethodType.NEWTON_RAPHSON, label: "Newton-Raphson", icon: "f'" },
    { id: MethodType.GAUSS_SEIDEL, label: "Gauss-Seidel", icon: "Ax" },
    { id: MethodType.GOLDEN_SECTION, label: "Golden Section", icon: "opt" },
    { id: MethodType.SIMPSONS_RULE, label: "Simpson's 1/3", icon: "∫" },
    { id: MethodType.RUNGE_KUTTA, label: "Runge-Kutta 4", icon: "dy" },
  ];

  return (
    <aside className="w-full lg:w-72 bg-white lg:min-h-screen flex flex-col border-r border-slate-100 z-20 sticky top-0">
      <div className="p-10 pb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
            <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
          </div>
          <span className="text-sm font-black tracking-tight uppercase text-slate-900">Numerical</span>
        </div>
      </div>
      
      <nav className="flex-1 px-6 py-4 space-y-2">
        {methods.map((m) => (
          <button
            key={m.id}
            onClick={() => onSelectMethod(m.id)}
            className={`w-full text-left px-5 py-4 rounded-2xl transition-all flex items-center gap-4 group ${
              activeMethod === m.id 
                ? 'bg-slate-900 text-white shadow-xl shadow-slate-200' 
                : 'hover:bg-slate-50 text-slate-500 hover:text-slate-900'
            }`}
          >
            <span className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold border transition-colors ${
              activeMethod === m.id ? 'bg-slate-800 border-slate-700 text-blue-400' : 'bg-slate-50 border-slate-100'
            }`}>
              {m.icon}
            </span>
            <span className="font-bold text-sm">{m.label}</span>
          </button>
        ))}
      </nav>
      
      <div className="p-8 border-t border-slate-50 mx-6 mb-6 rounded-2xl bg-slate-50/50">
        <div className="flex flex-col gap-1">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">AUST Engineering Tool</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
