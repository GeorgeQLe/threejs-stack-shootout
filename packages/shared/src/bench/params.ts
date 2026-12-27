export interface CountParamOptions {
  fallback: number;
  min: number;
  max: number;
}

/** Reads a whole-number query parameter. Missing or non-numeric values use the fallback; zero is a value. */
export function readCountParam(params: URLSearchParams, name: string, options: CountParamOptions): number {
  const raw = params.get(name)?.trim();
  const value = raw ? Math.trunc(Number(raw)) : Number.NaN;
  if (Number.isNaN(value)) {
    return options.fallback;
  }
  return Math.min(Math.max(options.min, value), options.max);
}
