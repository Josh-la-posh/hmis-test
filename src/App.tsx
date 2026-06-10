import { useMemo, useState } from 'react';

type View = 'collection' | 'acknowledgement' | 'preparation' | 'verification' | 'sheet';
type PromptKind = 'afterAck' | 'afterPrep' | null;

type NavItem = {
  label: string;
  view?: View;
  active?: boolean;
  children?: NavItem[];
};

type ResultState = {
  labName: string;
  organism: string;
  growth: string;
  incubation: string;
  temperature: string;
  appearance: string;
  casts: string;
  crystals: string;
  serology: string;
  bacteriology: string;
  verifiedBy: string;
  verificationComment: string;
};

const growthOptions = ['Significant', 'Heavy', 'Moderate', 'Scanty'];
const incubationOptions = ['Overnight', '24hrs', '48hrs', '72hrs', '7 days'];
const appearanceOptions = [
  'PALE YELLOW AND CLEAR',
  'PALE YELLOW AND CLOUDY',
  'AMBER AND CLEAR',
  'AMBER AND CLOUDY',
  'YELLOW AND CLEAR',
  'YELLOW AND CLOUDY',
  'BLOODY',
  'COLOURLESS AND CLEAR',
  'COLOURLESS AND CLOUDY',
  'DARK AMBER',
];
const castOptions = [
  'HYALINE CASTS',
  'GRANULAR CASTS',
  'CELLULAR CASTS',
  'WAXY CASTS',
  'FATTY CASTS',
];
const crystalOptions = [
  'CALCIUM OXALATE',
  'URIC ACID',
  'AMORPHOUS PHOSPHATE',
  'TRIPLE PHOSPHATE',
];

const initialResult: ResultState = {
  labName: 'Urine Culture',
  organism: 'Staphylococcus spp',
  growth: 'Heavy',
  incubation: '24hrs',
  temperature: '37.0 °C',
  appearance: 'PALE YELLOW AND CLEAR',
  casts: 'HYALINE CASTS',
  crystals: 'CALCIUM OXALATE',
  serology: 'Widal agglutination: Negative',
  bacteriology: 'No pus cells seen on microscopy',
  verifiedBy: 'Kennedy Anyanwu',
  verificationComment: 'Result reviewed and verified for release.',
};

const patient = {
  name: 'N/A',
  patientNo: 'N/A',
  age: '0',
  category: 'N/A (N/A)',
  gender: 'N/A',
  organization: 'N/A',
  maritalStatus: 'N/A',
  visitId: 'N/A',
  phone: 'N/A',
};

const patientColumns = [
  [
    ['Patient No', patient.patientNo],
    ['Age', patient.age],
  ],
  [
    ['Patient Category', patient.category],
    ['Gender', patient.gender],
  ],
  [
    ['Organization Name', patient.organization],
    ['Marital Status', patient.maritalStatus],
  ],
  [
    ['Visit ID', patient.visitId],
    ['Phone No', patient.phone],
  ],
];

const specimenRows = [
  {
    reqNo: 'MIC-00042',
    test: 'Urine Culture / Serology / Bacteriology',
    specimen: 'Urine',
    status: 'Pending acknowledgement',
  },
];

const acknowledgementRows = [
  {
    reqNo: 'IN140237',
    patientNo: 'PT011143',
    patientName: 'UGWU MART E.J',
    test: 'Semen m/c/s',
  },
  {
    reqNo: 'IN136864',
    patientNo: 'PT023035',
    patientName: 'EZE, PHILIP IZU',
    test: 'URINALYSIS',
  },
];

const noteLabels = [
  'Clinical Summary:',
  'Provisional Diagnosis:',
  'Other Information:',
  'New Lab Note:',
];

function buildLabItems(view: View): NavItem[] {
  return [
    { label: 'Specimen Collection', view: 'collection', active: view === 'collection' },
    {
      label: 'Specimen Collection Acknowledgement',
      view: 'acknowledgement',
      active: view === 'acknowledgement',
    },
    { label: 'Lab Walk-In Billing' },
    { label: 'Lab Request Tracker' },
    { label: 'Laboratory Billing' },
    { label: 'Parameter Registration' },
    { label: 'Re-Push Samples' },
    { label: 'Chemical Laboratory', children: [] },
    { label: 'Anatomical Laboratory', children: [] },
    { label: 'Haematology', children: [] },
    {
      label: 'Medical Microbiology',
      active: ['preparation', 'verification', 'sheet'].includes(view),
      children: [
        { label: 'Parameter Setup' },
        { label: 'Lab Result View', view: 'sheet', active: view === 'sheet' },
        { label: 'Original Lab Result View' },
        { label: 'Provisional Result', view: 'preparation', active: view === 'preparation' },
        { label: 'Provisional Result Control' },
        {
          label: 'Serology/Molecular',
          active: ['preparation', 'verification', 'sheet'].includes(view),
          children: [
            {
              label: 'Serology Result Preparation',
              view: 'preparation',
              active: view === 'preparation',
            },
            {
              label: 'Lab Result Verifications',
              view: 'verification',
              active: view === 'verification',
            },
            { label: 'Pathologist Verification' },
          ],
        },
        {
          label: 'Bacteriology/Parasitology',
          view: 'preparation',
          active: view === 'preparation',
          children: [],
        },
      ],
    },
    { label: 'Blood Bank', children: [] },
    { label: 'Export Lab Result to Excel' },
  ];
}

function Icon({ name }: { name: string }) {
  return <span className={`icon icon-${name}`} aria-hidden="true" />;
}

function SidebarItem({
  item,
  level = 0,
  onNavigate,
}: {
  item: NavItem;
  level?: number;
  onNavigate: (view: View) => void;
}) {
  const isExpandable = item.children !== undefined;
  const isOpen =
    item.label === 'Medical Microbiology' ||
    item.label === 'Serology/Molecular' ||
    item.active;

  return (
    <div className="nav-branch">
      <button
        className={['nav-item', `nav-level-${level}`, item.active ? 'nav-item-active' : ''].join(' ')}
        onClick={() => item.view && onNavigate(item.view)}
        type="button"
      >
        <span>{item.label}</span>
        {isExpandable && <span className="chevron">{isOpen ? 'v' : '>'}</span>}
      </button>
      {isExpandable && isOpen && (
        <div>
          {item.children?.map(child => (
            <SidebarItem
              key={`${item.label}-${child.label}`}
              item={child}
              level={level + 1}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Sidebar({ view, onNavigate }: { view: View; onNavigate: (view: View) => void }) {
  const labItems = useMemo(() => buildLabItems(view), [view]);

  return (
    <aside className="sidebar">
      <div className="brand-bar">
        <div className="brand-lockup">
          <div className="brand-mark">Martins</div>
          <div className="brand-name">Hmis</div>
        </div>
        <button className="menu-button" type="button" aria-label="Collapse sidebar">
          =
        </button>
      </div>

      <nav className="sidebar-scroll" aria-label="Laboratory navigation">
        <button className="section-toggle" type="button">
          <span>
            <Icon name="lab" />
            Laboratory
          </span>
          <span>v</span>
        </button>

        {labItems.map(item => (
          <SidebarItem key={item.label} item={item} onNavigate={onNavigate} />
        ))}

        <button className="module-link module-link-radiology" type="button">
          <span>
            <Icon name="radiology" />
            Radiology
          </span>
          <span>&gt;</span>
        </button>
        <button className="module-link" type="button">
          <span>
            <Icon name="mortuary" />
            Mortuary
          </span>
          <span>&gt;</span>
        </button>
        <button className="module-link" type="button">
          <span>
            <Icon name="others" />
            Others
          </span>
          <span>&gt;</span>
        </button>
      </nav>
    </aside>
  );
}

function viewTitle(view: View) {
  switch (view) {
    case 'acknowledgement':
      return 'Specimen Collection Acknowledgement';
    case 'preparation':
      return 'Result Preparation';
    case 'verification':
      return 'Result Verification';
    case 'sheet':
      return 'Lab Result View';
    default:
      return 'Specimen Collection';
  }
}

function Topbar({ view }: { view: View }) {
  return (
    <header className="topbar">
      <h1>{viewTitle(view)}</h1>
      <div className="top-actions">
        <button className="notification" type="button" aria-label="Notifications">
          <Icon name="bell" />
          <span>0</span>
        </button>
        <button className="user-menu" type="button">
          <span className="avatar-small">
            <Icon name="person" />
          </span>
          <span>Kennedy Anyanwu</span>
          <span>v</span>
        </button>
        <button className="language" type="button">
          <span className="flag">EN</span>
        </button>
      </div>
    </header>
  );
}

function SearchPanel() {
  return (
    <section className="search-panel">
      <label htmlFor="search-mode">Search by:</label>
      <select id="search-mode">
        <option>Invoice Number</option>
        <option>Patient No</option>
        <option>Visit ID</option>
      </select>
      <input aria-label="Search value" />
    </section>
  );
}

function PatientPanel() {
  return (
    <section className="patient-panel">
      <div className="patient-avatar">
        <Icon name="person" />
      </div>
      <div className="patient-details">
        <h2>{patient.name}</h2>
        <div className="patient-grid">
          {patientColumns.map((column, columnIndex) => (
            <div className="patient-column" key={columnIndex}>
              {column.map(([label, value]) => (
                <div className="patient-field" key={label}>
                  <strong>{label}</strong>
                  <span>{value}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RequestPanel() {
  return (
    <section className="request-panel">
      <div className="request-labels">
        <strong>Request Date:</strong>
        <strong>Requesting Physician:</strong>
      </div>
      <label className="ward-field">
        <strong>Ward/Clinic:</strong>
        <input placeholder="Search ...*" />
      </label>
    </section>
  );
}

function SpecimenTable({ status }: { status: string }) {
  return (
    <section className="specimen-table" aria-label="Specimen collection table">
      <div className="specimen-header">
        <strong>REQ NUMBER</strong>
        <strong>TEST</strong>
        <strong>SPECIMEN</strong>
        <strong>COLLECTION STATUS</strong>
      </div>
      {specimenRows.map(row => (
        <div className="specimen-row" key={row.reqNo}>
          <span>{row.reqNo}</span>
          <span>{row.test}</span>
          <span>{row.specimen}</span>
          <span className="status-pill">{status}</span>
        </div>
      ))}
    </section>
  );
}

function NotesPanel() {
  return (
    <section className="notes-panel">
      {noteLabels.map(label => (
        <label className="note-line" key={label}>
          <span>{label}</span>
          <input />
        </label>
      ))}
    </section>
  );
}

function BasePatientContext({ status }: { status: string }) {
  return (
    <>
      <SearchPanel />
      <PatientPanel />
      <RequestPanel />
      <SpecimenTable status={status} />
    </>
  );
}

function CollectionView({ onSubmit }: { onSubmit: () => void }) {
  const [mode, setMode] = useState<'new' | 'edit'>('new');

  return (
    <>
      <div className="mode-bar">
        {(['new', 'edit'] as const).map(option => (
          <label key={option}>
            <input
              checked={mode === option}
              name="mode"
              onChange={() => setMode(option)}
              type="radio"
            />
            {option === 'new' ? 'New' : 'Edit'}
          </label>
        ))}
      </div>
      <BasePatientContext status="Collected" />
      <NotesPanel />
      <div className="submit-row">
        <button onClick={onSubmit} type="button">
          SUBMIT COLLECTION
        </button>
      </div>
    </>
  );
}

function AcknowledgementView({ onAcknowledge }: { onAcknowledge: () => void }) {
  const [mode, setMode] = useState<'new' | 'edit'>('new');

  return (
    <>
      <div className="mode-bar">
        {(['new', 'edit'] as const).map(option => (
          <label key={option}>
            <input
              checked={mode === option}
              name="ack-mode"
              onChange={() => setMode(option)}
              type="radio"
            />
            {option === 'new' ? 'New' : 'Edit'}
          </label>
        ))}
      </div>
      <SearchPanel />
      <fieldset className="date-filter">
        <legend>Filter by date</legend>
        <div className="date-filter-fields">
          <label>
            <span className="required">*</span>
            Start Date:
            <input defaultValue="04/01/2026" type="text" />
            <span className="calendar-icon" aria-hidden="true" />
          </label>
          <label>
            <span className="required">*</span>
            End Date:
            <input defaultValue="06/03/2026" type="text" />
            <span className="calendar-icon" aria-hidden="true" />
          </label>
          <button type="button">VIEW</button>
        </div>
      </fieldset>
      <section className="ack-list-panel">
        <div className="ack-table-header">
          <strong>REQ NUMBER</strong>
          <strong>PATIENT NUMBER</strong>
          <strong>PATIENT NAME</strong>
          <strong>TEST</strong>
          <span />
        </div>
        {acknowledgementRows.map(row => (
          <div className="ack-table-row" key={row.reqNo}>
            <span>{row.reqNo}</span>
            <span>{row.patientNo}</span>
            <span>{row.patientName}</span>
            <span>{row.test}</span>
            <button onClick={onAcknowledge} type="button">
              ACKNOWLEDGE
            </button>
          </div>
        ))}
        <div className="ack-pagination">
          <span>Page:</span>
          <span>1 v</span>
          <span>Rows per page:</span>
          <span>10 v</span>
          <span>1 - 2 of 2</span>
          <button type="button" aria-label="Previous page">
            &lt;
          </button>
          <button type="button" aria-label="Next page">
            &gt;
          </button>
        </div>
      </section>
    </>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={event => onChange(event.target.value)}>
        {options.map(option => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function ResultPreparationView({
  result,
  onChange,
  onSubmit,
}: {
  result: ResultState;
  onChange: (next: Partial<ResultState>) => void;
  onSubmit: () => void;
}) {
  const resultSentence = formatResult(result);

  return (
    <>
      <div className="workflow-banner">
        <strong>Result Preparation</strong>
        <span>One preparation template covers serology, bacteriology, and parasitology results for this patient.</span>
      </div>
      <BasePatientContext status="Acknowledged" />
      <section className="result-panel">
        <div className="form-grid">
          <label>
            Lab Name
            <input value={result.labName} onChange={event => onChange({ labName: event.target.value })} />
          </label>
          <label>
            Organism
            <input value={result.organism} onChange={event => onChange({ organism: event.target.value })} />
          </label>
          <SelectField
            label="Level of Growth"
            value={result.growth}
            options={growthOptions}
            onChange={growth => onChange({ growth })}
          />
          <SelectField
            label="Incubation"
            value={result.incubation}
            options={incubationOptions}
            onChange={incubation => onChange({ incubation })}
          />
          <label>
            Temperature
            <input value={result.temperature} onChange={event => onChange({ temperature: event.target.value })} />
          </label>
          <SelectField
            label="Appearance"
            value={result.appearance}
            options={appearanceOptions}
            onChange={appearance => onChange({ appearance })}
          />
          <SelectField
            label="Casts"
            value={result.casts}
            options={castOptions}
            onChange={casts => onChange({ casts })}
          />
          <SelectField
            label="Crystals"
            value={result.crystals}
            options={crystalOptions}
            onChange={crystals => onChange({ crystals })}
          />
        </div>
        <div className="combined-results">
          <label>
            Serology Result
            <textarea value={result.serology} onChange={event => onChange({ serology: event.target.value })} />
          </label>
          <label>
            Bacteriology / Parasitology Result
            <textarea value={result.bacteriology} onChange={event => onChange({ bacteriology: event.target.value })} />
          </label>
        </div>
        <div className="result-preview">
          <strong>Generated culture statement</strong>
          <p>{resultSentence}</p>
        </div>
      </section>
      <div className="submit-row">
        <button onClick={onSubmit} type="button">
          SAVE RESULT PREPARATION
        </button>
      </div>
    </>
  );
}

function VerificationView({
  result,
  onChange,
  onSubmit,
}: {
  result: ResultState;
  onChange: (next: Partial<ResultState>) => void;
  onSubmit: () => void;
}) {
  return (
    <>
      <div className="workflow-banner">
        <strong>Result Verification</strong>
        <span>Verify the prepared microbiology result details before generating the final patient result sheet.</span>
      </div>
      <BasePatientContext status="Prepared" />
      <section className="verification-panel">
        <div className="result-preview verification-preview">
          <strong>Prepared result summary</strong>
          <p>{formatResult(result)}</p>
          <p>Appearance: {result.appearance}</p>
          <p>Casts: {result.casts}</p>
          <p>Crystals: {result.crystals}</p>
          <p>Serology: {result.serology}</p>
          <p>Bacteriology/Parasitology: {result.bacteriology}</p>
        </div>
        <div className="form-grid verification-grid">
          <label>
            Verified By
            <input value={result.verifiedBy} onChange={event => onChange({ verifiedBy: event.target.value })} />
          </label>
          <label>
            Verification Comment
            <textarea
              value={result.verificationComment}
              onChange={event => onChange({ verificationComment: event.target.value })}
            />
          </label>
        </div>
      </section>
      <div className="submit-row">
        <button onClick={onSubmit} type="button">
          VERIFY RESULT
        </button>
      </div>
    </>
  );
}

function ResultSheetView({ result }: { result: ResultState }) {
  return (
    <>
      <div className="workflow-banner">
        <strong>Final Result Sheet</strong>
        <span>Serology and bacteriology results are displayed together for the same patient.</span>
      </div>
      <PatientPanel />
      <section className="sheet-panel">
        <div className="sheet-heading">
          <div>
            <strong>Request Number</strong>
            <span>MIC-00042</span>
          </div>
          <div>
            <strong>Specimen</strong>
            <span>Urine</span>
          </div>
          <div>
            <strong>Status</strong>
            <span>Verified</span>
          </div>
        </div>
        <div className="sheet-section">
          <h2>Culture Result</h2>
          <p>{formatResult(result)}</p>
        </div>
        <div className="sheet-columns">
          <div className="sheet-section">
            <h2>Microscopy</h2>
            <p>Appearance: {result.appearance}</p>
            <p>Casts: {result.casts}</p>
            <p>Crystals: {result.crystals}</p>
          </div>
          <div className="sheet-section">
            <h2>Serology</h2>
            <p>{result.serology}</p>
          </div>
          <div className="sheet-section">
            <h2>Bacteriology / Parasitology</h2>
            <p>{result.bacteriology}</p>
          </div>
        </div>
        <div className="sheet-footer">
          <span>Verified By: {result.verifiedBy}</span>
          <span>{result.verificationComment}</span>
        </div>
      </section>
    </>
  );
}

function WorkflowPrompt({
  kind,
  onYes,
  onNo,
}: {
  kind: PromptKind;
  onYes: () => void;
  onNo: () => void;
}) {
  if (!kind) return null;

  const message =
    kind === 'afterAck'
      ? 'Would you like to proceed to Result Preparation?'
      : 'Would you like to proceed to Result Verification?';

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="workflow-modal" role="dialog" aria-modal="true" aria-label="Workflow prompt">
        <h2>{message}</h2>
        <p>
          Selecting Yes carries the same patient and test details into the next microbiology template.
          Selecting No saves the entry and ends the current process.
        </p>
        <div className="modal-actions">
          <button onClick={onYes} type="button">
            YES
          </button>
          <button className="secondary-button" onClick={onNo} type="button">
            NO
          </button>
        </div>
      </section>
    </div>
  );
}

function formatResult(result: ResultState) {
  return `${result.labName} yielded ${result.growth.toLowerCase()} growth of ${result.organism} after ${result.incubation} of incubation at ${result.temperature}.`;
}

export default function App() {
  const [view, setView] = useState<View>('acknowledgement');
  const [prompt, setPrompt] = useState<PromptKind>(null);
  const [savedNotice, setSavedNotice] = useState('');
  const [result, setResult] = useState<ResultState>(initialResult);

  const updateResult = (next: Partial<ResultState>) => {
    setResult(current => ({ ...current, ...next }));
  };

  const closeProcess = () => {
    setSavedNotice('Entry saved. The current microbiology process has ended.');
    setPrompt(null);
  };

  const renderView = () => {
    switch (view) {
      case 'collection':
        return <CollectionView onSubmit={() => setView('acknowledgement')} />;
      case 'preparation':
        return (
          <ResultPreparationView
            result={result}
            onChange={updateResult}
            onSubmit={() => setPrompt('afterPrep')}
          />
        );
      case 'verification':
        return (
          <VerificationView
            result={result}
            onChange={updateResult}
            onSubmit={() => setView('sheet')}
          />
        );
      case 'sheet':
        return <ResultSheetView result={result} />;
      default:
        return <AcknowledgementView onAcknowledge={() => setPrompt('afterAck')} />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        view={view}
        onNavigate={nextView => {
          setSavedNotice('');
          setView(nextView);
        }}
      />
      <main className="main">
        <Topbar view={view} />
        {savedNotice && <div className="saved-notice">{savedNotice}</div>}
        {renderView()}
        <button className="chat-button" aria-label="Open chat" type="button">
          #
        </button>
      </main>
      <WorkflowPrompt
        kind={prompt}
        onNo={closeProcess}
        onYes={() => {
          setSavedNotice('');
          if (prompt === 'afterAck') {
            setView('preparation');
          }
          if (prompt === 'afterPrep') {
            setView('verification');
          }
          setPrompt(null);
        }}
      />
    </div>
  );
}
