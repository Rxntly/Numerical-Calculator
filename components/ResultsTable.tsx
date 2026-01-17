
import React from 'react';
import { CalculationResult } from '../types';
import { exportToPDF } from '../services/export-service';

interface ResultsTableProps { result: CalculationResult | null; }

const ResultsTable: React.FC<ResultsTableProps> = ({ result }) => {
  if (!result) return null;

  return (
    <div className="mt-10 space-y-10 animate-slide-up pb-20">
      {/* Result Hero Card */}
      <div className="bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl shadow-slate-300/50 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Calculated Outcome</h3>
            <div className="font-mono">
              {Array.isArray(result.finalAnswer) 
                ? <div className="space-y-3">
                    {result.finalAnswer.map((v, i) => (
                      <div key={i} className="flex items-center gap-6">
                        <span className="text-slate-500 text-xs font-bold w-10 uppercase tracking-widest">x{i+1}</span>
                        <span className="text-3xl font-medium text-blue-400">
                          {v.toFixed(10)}
                        </span>
                      </div>
                    ))}
                  </div>
                : <div className="flex items-baseline gap-4">
                    <span className="text-4xl font-medium text-blue-400">
                      {result.finalAnswer.toFixed(12)}
                    </span>
                  </div>}
            </div>
          </div>
          <button
            onClick={() => exportToPDF(result)}
            className="flex items-center justify-center gap-3 bg-slate-800 text-white px-6 py-3 rounded-2xl hover:bg-slate-700 transition-all text-[11px] font-black uppercase tracking-widest border border-slate-700"
          >
            <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
            Export Report
          </button>
        </div>
      </div>

      {/* Iteration Details Table */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/20 overflow-hidden">
        <div className="px-10 py-6 border-b border-slate-50 flex items-center justify-between">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Convergence Path</h4>
          <span className="bg-slate-50 text-[10px] font-black text-slate-400 px-3 py-1 rounded-full uppercase tracking-wider">
            {result.steps.length} Steps
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/30">
                {result.columns.map((col) => (
                  <th key={col} className="px-10 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] border-b border-slate-50">
                    {col === 'step' ? '#' : col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {result.steps.map((step, idx) => (
                <tr key={idx} className="hover:bg-slate-50/20 transition-colors">
                  {result.columns.map((col) => (
                    <td key={col} className={`px-10 py-4 text-[12px] font-mono ${col === 'step' ? 'font-black text-slate-300' : 'text-slate-600'}`}>
                      {step[col]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ResultsTable;
