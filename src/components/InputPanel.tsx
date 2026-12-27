interface InputPanelProps {
  value: string;
  onChange: (value: string) => void;
  onValidate: () => void;
  onLoadSample: () => void;
  onClear: () => void;
  error: string | null;
  isReady: boolean;
}

export function InputPanel({ value, onChange, onValidate, onLoadSample, onClear, error, isReady }: InputPanelProps) {
  const lineCount = value.split(/\r?\n/).filter((line) => line.trim()).length;

  return (
    <section className="input-panel" aria-labelledby="input-heading">
      <div className="panel-heading">
        <span className="step-number">01</span>
        <div>
          <h2 id="input-heading">Your identifiers</h2>
          <p>Paste one or more numbers. One per line.</p>
        </div>
        <button className="text-button sample-button" type="button" onClick={onLoadSample}>Try sample</button>
      </div>

      <label className="sr-only" htmlFor="identifier-input">CINs and LLPINs, one per line</label>
      <div className={`textarea-wrap${error ? ' textarea-wrap-error' : ''}`}>
        <textarea
          id="identifier-input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={'L17110MH1973PLC019786\nAAA-1234'}
          spellCheck={false}
          autoCapitalize="characters"
          aria-describedby={error ? 'input-error' : 'input-hint'}
        />
        <span className="input-counter">{lineCount}/500</span>
      </div>
      {error ? <p className="input-error" id="input-error" role="alert">{error}</p> : (
        <p className="input-hint" id="input-hint">
          CINs are 21 characters · LLPINs: 3 letters + 4 digits (hyphen optional) ·{' '}
          <a href="https://www.mca.gov.in/content/mca/global/en/mca/master-data/MDS.html" target="_blank" rel="noreferrer">FLLPINs are separate MCA identifiers</a>
        </p>
      )}
      <div className="input-actions">
        <button className="primary-button" type="button" onClick={onValidate} disabled={!isReady}>
          <span>Check identifiers</span>
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button className="clear-button" type="button" onClick={onClear} disabled={!value}>Clear</button>
        <span className="local-note"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="3.3" y="7" width="9.4" height="6.4" rx="1.5" stroke="currentColor" strokeWidth="1.3" /><path d="M5.3 7V5a2.7 2.7 0 0 1 5.4 0v2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg>Stays in your browser</span>
      </div>
    </section>
  );
}