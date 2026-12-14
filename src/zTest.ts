export type Alternative = 'two-sided' | 'less' | 'greater'

export interface ZTestInput {
  sampleMean: number
  hypothesizedMean: number
  populationSD: number
  sampleSize: number
  alpha: number
  alternative: Alternative
}

function normalUpperTail(z: number): number {
  if (z === 0) return 0.5
  const t = 1 / (1 + 0.2316419 * z)
  const polynomial = t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  return Math.min(0.5, Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * polynomial)
}

export function calculateZTest(input: ZTestInput) {
  const { sampleMean, hypothesizedMean, populationSD, sampleSize, alpha, alternative } = input
  if (
    !Number.isFinite(sampleMean) || !Number.isFinite(hypothesizedMean) ||
    !Number.isFinite(populationSD) || populationSD <= 0 ||
    !Number.isSafeInteger(sampleSize) || sampleSize < 1 ||
    !Number.isFinite(alpha) || alpha <= 0 || alpha >= 1
  ) {
    throw new Error('Enter valid numbers: standard deviation and sample size must be positive, sample size must be a whole number, and α must be between 0 and 1.')
  }

  const standardError = populationSD / Math.sqrt(sampleSize)
  const z = (sampleMean - hypothesizedMean) / standardError
  if (standardError === 0 || !Number.isFinite(z)) {
    throw new Error('These values are outside the calculator’s numerical range. Please check your inputs.')
  }
  const tail = normalUpperTail(Math.abs(z))
  const pValue = alternative === 'two-sided'
    ? 2 * tail
    : alternative === 'less'
      ? (z < 0 ? tail : 1 - tail)
      : (z > 0 ? tail : 1 - tail)

  return { standardError, z, pValue, reject: pValue <= alpha }
}
