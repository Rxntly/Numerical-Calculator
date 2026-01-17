
export enum MethodType {
  NEWTON_RAPHSON = 'newton-raphson',
  GAUSS_SEIDEL = 'gauss-seidel',
  GOLDEN_SECTION = 'golden-section',
  SIMPSONS_RULE = 'simpsons-rule',
  RUNGE_KUTTA = 'runge-kutta'
}

export interface IterationResult {
  step: number;
  [key: string]: number | string;
}

export interface CalculationResult {
  methodName: string;
  finalAnswer: number | number[];
  steps: IterationResult[];
  columns: string[];
}
