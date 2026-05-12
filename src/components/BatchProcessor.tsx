import { useState } from 'react';
import { formatBatch, runBatch, type ParsedLine } from '@/lib/batch';

const SAMPLE = `1000,3000,1,1000
1500,3000,1,1000
1000,4000,1,1000
100,500,1,1000
1000,500,1,1000
0,1000,1,1000
10,100,1,10
20,200,1,10
1000,3000,0,1000`;

function ResultLine({ line }: { line: ParsedLine }) {
  if (line.kind === 'blank') {
    return <div className="result-line result-blank">&nbsp;</div>;
  }
  if (line.kind === 'error') {
    return (
      <div className="result-line result-error">
        <code>{line.raw}</code>
        <span className="arrow"> → </span>
        <span className="error-msg">{line.reason}</span>
      </div>
    );
  }
  return (
    <div className="result-line result-ok">
      <code>{line.raw}</code>
      <span className="arrow"> → </span>
      <strong>{line.delivered}</strong>
    </div>
  );
}

export function BatchProcessor() {
  const [text, setText] = useState(SAMPLE);
  const [copied, setCopied] = useState(false);

  const results = runBatch(text);
  const hasResults = results.length > 0;

  function handleCopy() {
    const formatted = formatBatch(results);
    void navigator.clipboard.writeText(formatted).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <div className="batch-processor">
      <div className="batch-layout">
        <div className="batch-input-col">
          <div className="col-header">
            <span>Input</span>
            <span className="col-hint">
              one D,N,F,C per line (integers in decimal notation)
            </span>
          </div>
          <textarea
            rows={12}
            value={text}
            onChange={e => setText(e.target.value)}
            spellCheck={false}
            placeholder="1000,3000,1,1000"
          />
        </div>

        <div className="batch-output-col">
          <div className="col-header">
            <span>Output</span>
            {hasResults && (
              <button className="copy-btn" onClick={handleCopy}>
                {copied ? 'Copied!' : 'Copy'}
              </button>
            )}
          </div>
          <div className="results-box">
            {!hasResults ? (
              <p className="empty-msg">No input yet.</p>
            ) : (
              results.map((r, i) => <ResultLine key={i} line={r} />)
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
