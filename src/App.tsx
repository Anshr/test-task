import { useState, type ReactNode } from 'react';
import { Calculator } from '@/components/Calculator';
import { BatchProcessor } from '@/components/BatchProcessor';
import { MarkdownView } from '@/components/MarkdownView';
import presentationMd from '@/content/presentation.md?raw';
import fullstackProcessAnswerMd from '@/content/fullstack-process-answer.md?raw';

interface TabDef {
  id: string;
  label: string;
  render: () => ReactNode;
}

const TABS: TabDef[] = [
  { id: 'calculator',   label: 'Calculator',         render: () => <Calculator /> },
  { id: 'batch',        label: 'Batch',              render: () => <BatchProcessor /> },
  { id: 'presentation', label: 'Code I’m proud of',  render: () => <MarkdownView source={presentationMd} /> },
  { id: 'q3-answer',    label: 'Q3 Answer',          render: () => <MarkdownView source={fullstackProcessAnswerMd} /> },
];

export default function App() {
  const [activeId, setActiveId] = useState<string>(TABS[0]!.id);
  const active = TABS.find(t => t.id === activeId) ?? TABS[0]!;

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>Nuts Across the Desert</h1>
          <p className="subtitle">
            Given a pile of <code>N</code> kg of nuts in an oasis{' '}
            <code>D</code> km from town, a cart of capacity <code>C</code> kg,
            and a horse that consumes <code>F</code> kg of nuts per km,
            compute <code>X</code> — the maximum kg of nuts deliverable to town.
          </p>
        </div>
      </header>

      <main className="app-main">
        <nav className="tabs" role="tablist">
          {TABS.map(tab => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={tab.id === activeId}
              className={tab.id === activeId ? 'tab tab--active' : 'tab'}
              onClick={() => setActiveId(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <section className="tab-panel" role="tabpanel">
          {active.render()}
        </section>
      </main>
    </div>
  );
}
