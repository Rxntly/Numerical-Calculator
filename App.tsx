
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ResultsTable from './components/ResultsTable';
import { MethodType, CalculationResult } from './types';
import { solveNewtonRaphson, solveGaussSeidel, solveGoldenSection, solveSimpsons, solveRK4 } from './services/math-engine';

const App: React.FC = () => {
  const [activeMethod, setActiveMethod] = useState<MethodType>(MethodType.NEWTON_RAPHSON);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // States for inputs
  const [func, setFunc] = useState("x^2 - 4");
  const [x0, setX0] = useState(1);
  const [y0, setY0] = useState(1);
  const [tolerance, setTolerance] = useState(0.0001);
  const [maxIter, setMaxIter] = useState(25);
  const [intervalA, setIntervalA] = useState(0);
  const [intervalB, setIntervalB] = useState(2);
  const [matrixSize, setMatrixSize] = useState(3);
  const [matrixA, setMatrixA] = useState<number[][]>([]);
  const [matrixB, setMatrixB] = useState<number[]>([]);
  const [isMin, setIsMin] = useState(true);
  const [nSimpsons, setNSimpsons] = useState(4);
  const [xEndRK, setXEndRK] = useState(1);
  const [stepSizeRK, setStepSizeRK] = useState(0.1);

  useEffect(() => {
    if (activeMethod === MethodType.GAUSS_SEIDEL) {
      const newA = Array(matrixSize).fill(0).map(() => Array(matrixSize).fill(0));
      const newB = Array(matrixSize).fill(0);
      setMatrixA(newA);
      setMatrixB(newB);
    }
  }, [matrixSize, activeMethod]);

  const handleCalculate = () => {
    setError(null);
    setResult(null);
    try {
      let res: CalculationResult;
      switch (activeMethod) {
        case MethodType.NEWTON_RAPHSON:
          res = solveNewtonRaphson(func, x0, tolerance, maxIter);
          break;
        case MethodType.GAUSS_SEIDEL:
          for (let i = 0; i < matrixSize; i++) {
            if (matrixA[i][i] === 0) throw new Error(`Zero on diagonal at A[${i+1},${i+1}].`);
          }
          res = solveGaussSeidel(matrixA, matrixB, tolerance, maxIter);
          break;
        case MethodType.GOLDEN_SECTION:
          res = solveGoldenSection(func, intervalA, intervalB, tolerance, maxIter, isMin);
          break;
        case MethodType.SIMPSONS_RULE:
          res = solveSimpsons(func, intervalA, intervalB, nSimpsons);
          break;
        case MethodType.RUNGE_KUTTA:
          res = solveRK4(func, x0, y0, xEndRK, stepSizeRK);
          break;
        default:
          throw new Error("Selection not valid");
      }
      setResult(res);
    } catch (err: any) {
      setError(err.message || "Numerical failure occurred.");
    }
  };

  const loadExample = () => {
    switch (activeMethod) {
      case MethodType.NEWTON_RAPHSON:
        setFunc("cos(x) - x");
        setX0(0.5);
        setTolerance(0.000001);
        break;
      case MethodType.GAUSS_SEIDEL:
        setMatrixSize(3);
        setMatrixA([
          [4, 1, 2],
          [3, 5, 1],
          [1, 1, 3]
        ]);
        setMatrixB([9, 7, 5]);
        setTolerance(0.0001);
        setMaxIter(15);
        break;
      case MethodType.GOLDEN_SECTION:
        setFunc("x^2 - 4*x + 4");
        setIntervalA(0);
        setIntervalB(5);
        setIsMin(true);
        setTolerance(0.0001);
        break;
      case MethodType.SIMPSONS_RULE:
        setFunc("exp(-x^2)");
        setIntervalA(0);
        setIntervalB(1);
        setNSimpsons(10);
        break;
      case MethodType.RUNGE_KUTTA:
        setFunc("x + y");
        setX0(0);
        setY0(1);
        setXEndRK(2);
        setStepSizeRK(0.2);
        break;
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#FDFDFD]">
      <Sidebar activeMethod={activeMethod} onSelectMethod={(m) => { setActiveMethod(m); setResult(null); setError(null); }} />
      
      <main className="flex-1 p-8 lg:p-16 overflow-y-auto w-full">
        <div className="max-w-5xl mx-auto">
          <header className="mb-14 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter">
                {activeMethod.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')}
              </h2>
            </div>
            <button 
              onClick={loadExample}
              className="text-slate-500 text-[10px] font-black border border-slate-200 px-5 py-2.5 rounded-2xl hover:bg-slate-50 transition-all uppercase tracking-widest shadow-sm"
            >
              Load Example
            </button>
          </header>

          <div className="space-y-8">
            <section className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/40">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                
                {activeMethod !== MethodType.GAUSS_SEIDEL && (
                  <div className="col-span-full mb-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Mathematical Equation</label>
                    <div className="relative group">
                      <input
                        type="text"
                        value={func}
                        onChange={(e) => setFunc(e.target.value)}
                        className="w-full px-8 py-5 rounded-[1.5rem] bg-slate-50/50 border border-slate-100 focus:bg-white focus:border-blue-300 focus:ring-[12px] focus:ring-blue-50/50 transition-all font-mono text-xl outline-none shadow-inner"
                        placeholder="e.g. x^2 - 4"
                      />
                      <div className="absolute right-8 top-1/2 -translate-y-1/2 text-slate-300 font-mono text-[10px] font-black uppercase tracking-widest pointer-events-none group-focus-within:text-blue-300">
                        {`f(${activeMethod === MethodType.RUNGE_KUTTA ? 'x,y' : 'x'})`}
                      </div>
                    </div>
                  </div>
                )}

                {activeMethod === MethodType.GAUSS_SEIDEL && (
                  <div className="col-span-full">
                    <div className="mb-8 flex items-center justify-between">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Linear System [A][X] = [B]</label>
                      <div className="flex items-center gap-4 bg-slate-50 px-4 py-2 rounded-[1rem] border border-slate-100">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Dim</span>
                        <input
                          type="number"
                          value={matrixSize}
                          onChange={(e) => setMatrixSize(Math.max(2, Math.min(6, parseInt(e.target.value) || 2)))}
                          className="w-10 text-center bg-transparent border-none py-0 text-sm font-black text-blue-600 outline-none"
                        />
                      </div>
                    </div>
                    <div className="flex flex-col lg:flex-row gap-10 items-start">
                      <div className="flex-1 p-8 bg-slate-50/50 rounded-[2rem] border border-slate-100 shadow-inner">
                        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${matrixSize}, minmax(50px, 1fr))` }}>
                          {matrixA.map((row, rIdx) => 
                            row.map((val, cIdx) => (
                              <input
                                key={`${rIdx}-${cIdx}`}
                                type="number"
                                value={val}
                                onChange={(e) => {
                                  const newA = [...matrixA];
                                  newA[rIdx][cIdx] = parseFloat(e.target.value) || 0;
                                  setMatrixA(newA);
                                }}
                                className="w-full py-4 text-center bg-white border border-slate-100 rounded-2xl focus:border-blue-300 focus:ring-8 focus:ring-blue-50/50 outline-none font-mono text-[13px] shadow-sm transition-all"
                              />
                            ))
                          )}
                        </div>
                      </div>
                      <div className="w-full lg:w-24 p-8 bg-slate-900 rounded-[2rem] border border-slate-800 shadow-2xl">
                        <div className="flex flex-col gap-4">
                          {matrixB.map((val, idx) => (
                            <input
                              key={idx}
                              type="number"
                              value={val}
                              onChange={(e) => {
                                const newB = [...matrixB];
                                newB[idx] = parseFloat(e.target.value) || 0;
                                setMatrixB(newB);
                              }}
                              className="w-full py-4 text-center bg-slate-800 text-white border border-slate-700 rounded-2xl focus:border-blue-400 outline-none font-mono text-[13px] transition-all"
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-8">
                  {activeMethod === MethodType.NEWTON_RAPHSON && (
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Initial Estimate ($x_0$)</label>
                      <input type="number" value={x0} onChange={(e) => setX0(parseFloat(e.target.value))} className="w-full px-8 py-5 bg-slate-50/50 rounded-2xl border border-slate-100 focus:bg-white focus:border-blue-300 outline-none font-mono text-sm transition-all shadow-inner" />
                    </div>
                  )}

                  {(activeMethod === MethodType.GOLDEN_SECTION || activeMethod === MethodType.SIMPSONS_RULE) && (
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Range Min</label>
                        <input type="number" value={intervalA} onChange={(e) => setIntervalA(parseFloat(e.target.value))} className="w-full px-8 py-5 bg-slate-50/50 rounded-2xl border border-slate-100 focus:bg-white focus:border-blue-300 outline-none font-mono text-sm transition-all shadow-inner" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Range Max</label>
                        <input type="number" value={intervalB} onChange={(e) => setIntervalB(parseFloat(e.target.value))} className="w-full px-8 py-5 bg-slate-50/50 rounded-2xl border border-slate-100 focus:bg-white focus:border-blue-300 outline-none font-mono text-sm transition-all shadow-inner" />
                      </div>
                    </div>
                  )}

                  {activeMethod === MethodType.RUNGE_KUTTA && (
                    <div className="grid grid-cols-2 gap-6">
                       <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Starting $x$</label>
                        <input type="number" value={x0} onChange={(e) => setX0(parseFloat(e.target.value))} className="w-full px-8 py-5 bg-slate-50/50 rounded-2xl border border-slate-100 focus:bg-white focus:border-blue-300 outline-none font-mono text-sm transition-all shadow-inner" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Starting $y$</label>
                        <input type="number" value={y0} onChange={(e) => setY0(parseFloat(e.target.value))} className="w-full px-8 py-5 bg-slate-50/50 rounded-2xl border border-slate-100 focus:bg-white focus:border-blue-300 outline-none font-mono text-sm transition-all shadow-inner" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-8">
                  {(activeMethod === MethodType.NEWTON_RAPHSON || activeMethod === MethodType.GAUSS_SEIDEL || activeMethod === MethodType.GOLDEN_SECTION) && (
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Error Cap</label>
                        <input type="number" value={tolerance} onChange={(e) => setTolerance(parseFloat(e.target.value))} step="0.000001" className="w-full px-8 py-5 bg-slate-50/50 rounded-2xl border border-slate-100 focus:bg-white focus:border-blue-300 outline-none font-mono text-sm transition-all shadow-inner" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Max Loops</label>
                        <input type="number" value={maxIter} onChange={(e) => setMaxIter(parseInt(e.target.value) || 10)} className="w-full px-8 py-5 bg-slate-50/50 rounded-2xl border border-slate-100 focus:bg-white focus:border-blue-300 outline-none font-mono text-sm transition-all shadow-inner" />
                      </div>
                    </div>
                  )}

                  {activeMethod === MethodType.GOLDEN_SECTION && (
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Execution Goal</label>
                      <select value={isMin ? "min" : "max"} onChange={(e) => setIsMin(e.target.value === "min")} className="w-full px-8 py-5 bg-slate-50/50 rounded-2xl border border-slate-100 focus:bg-white focus:border-blue-300 outline-none text-[10px] font-black uppercase tracking-[0.2em] transition-all">
                        <option value="min">Locate Minimum</option>
                        <option value="max">Locate Maximum</option>
                      </select>
                    </div>
                  )}

                  {activeMethod === MethodType.SIMPSONS_RULE && (
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Segments ($n$)</label>
                      <input type="number" value={nSimpsons} onChange={(e) => setNSimpsons(parseInt(e.target.value) || 2)} step="2" min="2" className="w-full px-8 py-5 bg-slate-50/50 rounded-2xl border border-slate-100 focus:bg-white focus:border-blue-300 outline-none font-mono text-sm transition-all shadow-inner" />
                    </div>
                  )}

                  {activeMethod === MethodType.RUNGE_KUTTA && (
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Target $x$</label>
                        <input type="number" value={xEndRK} onChange={(e) => setXEndRK(parseFloat(e.target.value))} className="w-full px-8 py-5 bg-slate-50/50 rounded-2xl border border-slate-100 focus:bg-white focus:border-blue-300 outline-none font-mono text-sm transition-all shadow-inner" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Step ($h$)</label>
                        <input type="number" value={stepSizeRK} onChange={(e) => setStepSizeRK(parseFloat(e.target.value))} step="0.01" className="w-full px-8 py-5 bg-slate-50/50 rounded-2xl border border-slate-100 focus:bg-white focus:border-blue-300 outline-none font-mono text-sm transition-all shadow-inner" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-16">
                <button
                  onClick={handleCalculate}
                  className="w-full bg-slate-900 text-white font-black py-6 px-12 rounded-[1.5rem] hover:bg-slate-800 active:scale-[0.98] transition-all shadow-2xl shadow-slate-200 text-xs uppercase tracking-[0.3em] flex items-center justify-center gap-4"
                >
                  <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                  Calculate Results
                </button>
                {error && (
                  <div className="mt-8 p-5 bg-red-50 border border-red-100 text-red-600 rounded-[1.5rem] text-[10px] font-bold uppercase tracking-[0.1em] flex items-center gap-4 animate-fade-in shadow-sm">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"></path></svg>
                    </div>
                    {error}
                  </div>
                )}
              </div>
            </section>

            {result && <ResultsTable result={result} />}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
