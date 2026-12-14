import { useState } from 'react'
import type { FormEvent } from 'react'
import { calculateZTest } from './zTest'
import type { Alternative, ZTestInput } from './zTest'
import './App.css'

type Fields = {
  sampleMean: string
  hypothesizedMean: string
  populationSD: string
  sampleSize: string
  alpha: string
  alternative: Alternative
}

const initialFields: Fields = {
  sampleMean: '',
  hypothesizedMean: '',
  populationSD: '',
  sampleSize: '',
  alpha: '0.05',
  alternative: 'two-sided',
}

type Result = ReturnType<typeof calculateZTest> & { input: ZTestInput }

function formatNumber(value: number) {
  if (!Number.isFinite(value)) return value < 0 ? '−∞' : '∞'
  if (value !== 0 && Math.abs(value) < 0.0001) return value.toExponential(3)
  return Number(value.toFixed(4)).toString()
}

function App() {
  const [fields, setFields] = useState(initialFields)
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState('')

  function updateField(name: keyof Fields, value: string) {
    setFields((current) => ({ ...current, [name]: value }))
    setResult(null)
    setError('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const number = (value: string) => value.trim() === '' ? NaN : Number(value)
    const input: ZTestInput = {
      sampleMean: number(fields.sampleMean),
      hypothesizedMean: number(fields.hypothesizedMean),
      populationSD: number(fields.populationSD),
      sampleSize: number(fields.sampleSize),
      alpha: number(fields.alpha),
      alternative: fields.alternative,
    }
    try {
      setResult({ ...calculateZTest(input), input })
      setError('')
    } catch (err) {
      setResult(null)
      setError(err instanceof Error ? err.message : 'Please check your inputs.')
    }
  }

  const symbol = result?.input.alternative === 'less' ? '<' : result?.input.alternative === 'greater' ? '>' : '≠'

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="/">Stat <span>Calc</span></a>
          <span className="header-note">Statistics, made approachable</span>
        </div>
      </header>
      <main className="page">
        <div className="intro">
          <p className="eyebrow">HYPOTHESIS TESTING / MEANS</p>
          <h1>One-sample z-test</h1>
          <p>Test a claim about a population mean when the population standard deviation is known.</p>
        </div>

        <div className="layout">
          <section className="card calculator" aria-labelledby="calculator-heading">
            <div className="section-heading">
              <div><span className="step">01</span><h2 id="calculator-heading">Enter your data</h2></div>
              <p>Use summary statistics from your sample.</p>
            </div>
            <form onSubmit={handleSubmit} noValidate>
              <div className="fields">
                <label>Sample mean <span className="notation">x̄</span>
                  <input type="number" step="any" placeholder="e.g. 52" value={fields.sampleMean} onChange={(e) => updateField('sampleMean', e.target.value)} />
                </label>
                <label>Hypothesized mean <span className="notation">μ₀</span>
                  <input type="number" step="any" placeholder="e.g. 50" value={fields.hypothesizedMean} onChange={(e) => updateField('hypothesizedMean', e.target.value)} />
                </label>
                <label>Population standard deviation <span className="notation">σ</span>
                  <input type="number" step="any" min="0" placeholder="e.g. 10" value={fields.populationSD} onChange={(e) => updateField('populationSD', e.target.value)} />
                </label>
                <label>Sample size <span className="notation">n</span>
                  <input type="number" step="1" min="1" placeholder="e.g. 100" value={fields.sampleSize} onChange={(e) => updateField('sampleSize', e.target.value)} />
                </label>
                <label>Alternative hypothesis <span className="notation">Hₐ</span>
                  <select value={fields.alternative} onChange={(e) => updateField('alternative', e.target.value)}>
                    <option value="two-sided">μ ≠ μ₀ (two-sided)</option>
                    <option value="less">μ &lt; μ₀ (left-tailed)</option>
                    <option value="greater">μ &gt; μ₀ (right-tailed)</option>
                  </select>
                </label>
                <label>Significance level <span className="notation">α</span>
                  <input type="number" step="any" min="0" max="1" value={fields.alpha} onChange={(e) => updateField('alpha', e.target.value)} />
                </label>
              </div>
              {error && <p className="error" role="alert">{error}</p>}
              <button type="submit">Calculate z-test <span aria-hidden="true">→</span></button>
            </form>
          </section>

          <aside className="sidebar">
            <section className="card result-card" aria-labelledby="result-heading" aria-live="polite">
              <div className="section-heading">
                <div><span className="step">02</span><h2 id="result-heading">Your results</h2></div>
              </div>
              {result ? (
                <div className="result-content">
                  <p className="hypotheses">H₀: μ = {formatNumber(result.input.hypothesizedMean)}<br />Hₐ: μ {symbol} {formatNumber(result.input.hypothesizedMean)}</p>
                  <div className="metrics">
                    <div><span>z statistic</span><strong>{formatNumber(result.z)}</strong></div>
                    <div><span>p-value</span><strong>{result.pValue === 0 ? '< 1e-300' : formatNumber(result.pValue)}</strong></div>
                  </div>
                  <p className="standard-error">Standard error: {formatNumber(result.standardError)}</p>
                  <div className="decision">
                    <strong>{result.reject ? 'Reject the null hypothesis' : 'Fail to reject the null hypothesis'}</strong>
                    <p>At α = {formatNumber(result.input.alpha)}, there is {result.reject ? 'sufficient' : 'insufficient'} evidence to support the alternative hypothesis.</p>
                  </div>
                  <p className="result-note">The p-value is the probability, assuming H₀ is true, of a result at least as extreme as the one observed in the direction of Hₐ.</p>
                </div>
              ) : (
                <div className="empty-result"><span aria-hidden="true">∑</span><p>Your results will appear here.</p><small>Enter your sample information and select calculate.</small></div>
              )}
            </section>
            <section className="guide" aria-labelledby="guide-heading">
              <h2 id="guide-heading">Before you begin</h2>
              <p>Use this test when the population standard deviation is known, observations are independent, and the population is approximately normal or the sample is sufficiently large.</p>
              <p>The sample should be randomly selected or representative of the population.</p>
            </section>
          </aside>
        </div>
        <footer>Built for learning statistics, one step at a time.</footer>
      </main>
    </>
  )
}

export default App
