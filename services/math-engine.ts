
import * as math from 'mathjs';
import { IterationResult, CalculationResult } from '../types';

export const evaluateFunction = (expression: string, scope: Record<string, number>): number => {
  try {
    const res = math.evaluate(expression, scope);
    if (typeof res !== 'number' || !isFinite(res)) throw new Error("Result is non-numeric");
    return res;
  } catch (error) {
    throw new Error(`Invalid expression: ${expression}`);
  }
};

export const getDerivative = (expression: string): string => {
  try {
    return math.derivative(expression, 'x').toString();
  } catch (error) {
    throw new Error(`Derivative failure: ${expression}`);
  }
};

export const solveNewtonRaphson = (
  func: string,
  x0: number,
  tolerance: number,
  maxIter: number
): CalculationResult => {
  const derivativeStr = getDerivative(func);
  const steps: IterationResult[] = [];
  let x = x0;
  
  for (let i = 0; i < maxIter; i++) {
    const fx = evaluateFunction(func, { x });
    const fpx = evaluateFunction(derivativeStr, { x });
    
    if (Math.abs(fpx) < 1e-15) throw new Error("Divergence: Zero derivative at x=" + x);
    
    const nextX = x - fx / fpx;
    const error = Math.abs((nextX - x) / (nextX || 1));
    
    steps.push({
      step: i + 1,
      x: x.toFixed(10),
      fx: fx.toFixed(10),
      fpx: fpx.toFixed(10),
      nextX: nextX.toFixed(10),
      error: error.toExponential(4)
    });
    
    if (error < tolerance) {
       x = nextX;
       break;
    }
    x = nextX;
  }
  
  return {
    methodName: "Newton-Raphson",
    finalAnswer: x,
    steps,
    columns: ["step", "x", "fx", "fpx", "nextX", "error"]
  };
};

export const solveGaussSeidel = (
  A: number[][],
  B: number[],
  tolerance: number,
  maxIter: number
): CalculationResult => {
  const n = B.length;
  let X = new Array(n).fill(0);
  const steps: IterationResult[] = [];
  
  for (let k = 0; k < maxIter; k++) {
    const nextX = [...X];
    let maxRelError = 0;
    
    for (let i = 0; i < n; i++) {
      let sum = 0;
      for (let j = 0; j < n; j++) {
        if (i !== j) sum += A[i][j] * nextX[j];
      }
      nextX[i] = (B[i] - sum) / A[i][i];
      const relError = Math.abs((nextX[i] - X[i]) / (nextX[i] || 1));
      maxRelError = Math.max(maxRelError, relError);
    }
    
    const row: IterationResult = { step: k + 1 };
    nextX.forEach((val, idx) => row[`x${idx + 1}`] = val.toFixed(8));
    row.maxRelError = maxRelError.toExponential(4);
    steps.push(row);
    
    X = nextX;
    if (maxRelError < tolerance) break;
  }
  
  return {
    methodName: "Gauss-Seidel",
    finalAnswer: X,
    steps,
    columns: ["step", ...B.map((_, i) => `x${i + 1}`), "maxRelError"]
  };
};

export const solveGoldenSection = (
  func: string,
  xl: number,
  xu: number,
  tolerance: number,
  maxIter: number,
  isMin: boolean
): CalculationResult => {
  const R = (Math.sqrt(5) - 1) / 2;
  let d = R * (xu - xl);
  let x1 = xl + d;
  let x2 = xu - d;
  
  let f1 = evaluateFunction(func, { x: x1 });
  let f2 = evaluateFunction(func, { x: x2 });
  
  const steps: IterationResult[] = [];
  
  for (let i = 0; i < maxIter; i++) {
    const error = (1 - R) * Math.abs((xu - xl) / (x1 || 1));
    
    steps.push({
      step: i + 1,
      xl: xl.toFixed(6),
      xu: xu.toFixed(6),
      x1: x1.toFixed(6),
      x2: x2.toFixed(6),
      f1: f1.toFixed(6),
      f2: f2.toFixed(6),
      error: error.toExponential(4)
    });

    if (isMin ? f1 < f2 : f1 > f2) {
      xl = x2;
      x2 = x1;
      f2 = f1;
      d = R * (xu - xl);
      x1 = xl + d;
      f1 = evaluateFunction(func, { x: x1 });
    } else {
      xu = x1;
      x1 = x2;
      f1 = f2;
      d = R * (xu - xl);
      x2 = xu - d;
      f2 = evaluateFunction(func, { x: x2 });
    }
    
    if (Math.abs(xu - xl) < tolerance) break;
  }
  
  return {
    methodName: "Golden Section Search",
    finalAnswer: (xl + xu) / 2,
    steps,
    columns: ["step", "xl", "xu", "x1", "x2", "f1", "f2", "error"]
  };
};

export const solveSimpsons = (
  func: string,
  a: number,
  b: number,
  n: number
): CalculationResult => {
  if (n % 2 !== 0) throw new Error("Simpson's 1/3 requires an even number of segments.");
  
  const h = (b - a) / n;
  let sum = evaluateFunction(func, { x: a }) + evaluateFunction(func, { x: b });
  const steps: IterationResult[] = [];
  
  steps.push({ step: 0, x: a.toFixed(6), fx: evaluateFunction(func, { x: a }).toFixed(8), weight: 1 });
  
  for (let i = 1; i < n; i++) {
    const x = a + i * h;
    const fx = evaluateFunction(func, { x });
    const weight = i % 2 === 0 ? 2 : 4;
    sum += weight * fx;
    steps.push({ step: i, x: x.toFixed(6), fx: fx.toFixed(8), weight });
  }
  
  steps.push({ step: n, x: b.toFixed(6), fx: evaluateFunction(func, { x: b }).toFixed(8), weight: 1 });
  
  const finalVal = (h / 3) * sum;
  
  return {
    methodName: "Simpson's 1/3 Rule",
    finalAnswer: finalVal,
    steps,
    columns: ["step", "x", "fx", "weight"]
  };
};

export const solveRK4 = (
  dydx: string,
  x0: number,
  y0: number,
  xEnd: number,
  h: number
): CalculationResult => {
  const steps: IterationResult[] = [];
  let x = x0;
  let y = y0;
  const totalSteps = Math.round(Math.abs(xEnd - x0) / h);
  
  steps.push({ step: 0, x: x.toFixed(4), y: y.toFixed(8), k1: '-', k2: '-', k3: '-', k4: '-' });
  
  for (let i = 0; i < totalSteps; i++) {
    const k1 = evaluateFunction(dydx, { x, y });
    const k2 = evaluateFunction(dydx, { x: x + h/2, y: y + (k1 * h) / 2 });
    const k3 = evaluateFunction(dydx, { x: x + h/2, y: y + (k2 * h) / 2 });
    const k4 = evaluateFunction(dydx, { x: x + h, y: y + k3 * h });
    
    y = y + (h / 6) * (k1 + 2*k2 + 2*k3 + k4);
    x = x + h;
    
    steps.push({
      step: i + 1,
      x: x.toFixed(4),
      y: y.toFixed(8),
      k1: k1.toFixed(6),
      k2: k2.toFixed(6),
      k3: k3.toFixed(6),
      k4: k4.toFixed(6)
    });
  }
  
  return {
    methodName: "Runge-Kutta 4th Order",
    finalAnswer: y,
    steps,
    columns: ["step", "x", "y", "k1", "k2", "k3", "k4"]
  };
};
