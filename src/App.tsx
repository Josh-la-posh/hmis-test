import { useEffect, useMemo, useState } from 'react';

type View = 'collection' | 'acknowledgement' | 'preparation' | 'verification' | 'sheet';
type PromptKind = 'afterAck' | 'afterPrep' | null;
type SmearStain = 'Gram' | 'Giemsa' | 'Zeihl-Neelsen' | 'Others';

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
  duration: string;
  atmosphere: string;
  plate: string;
  lineOrganism: string;
  labNote: string;
  appearance: string;
  colour: string;
  volumeSize: string;
  consistency: string;
  plateletCount: string;
  parasitemiaLevel: string;
  protein: string;
  microscopy: string;
  smearStain: SmearStain;
  casts: string;
  crystals: string;
  serology: string;
  bacteriology: string;
  verifiedBy: string;
  verificationComment: string;
};

const growthOptions = ['Significant', 'Heavy', 'Moderate', 'Scanty'];
const incubationOptions = ['Overnight', '24hrs', '48hrs', '72hrs'];
const appearanceOptions = [
  'Pale Yellow & Clear',
  'Pale Yellow & Cloudy',
  'Amber & Clear',
  'Amber & Clear',
  'Yellow & Clear',
];
const castOptions = ['Hyaline Cast', 'Granula Cast', 'Cellular Cast'];
const crystalOptions = ['Calcium Oxalate', 'Uric Acid', 'Amorphous phosphate'];

const initialResult: ResultState = {
  labName: 'Urine Culture',
  organism: 'Staphylococcus spp',
  growth: 'Heavy',
  incubation: '24hrs',
  temperature: '',
  duration: '',
  atmosphere: '',
  plate: '',
  lineOrganism: '',
  labNote: '',
  appearance: 'Pale Yellow & Clear',
  colour: '',
  volumeSize: '',
  consistency: '',
  plateletCount: '',
  parasitemiaLevel: '',
  protein: '',
  microscopy: 'SMEAR',
  smearStain: 'Giemsa',
  casts: 'Hyaline Cast',
  crystals: 'Calcium Oxalate',
  serology: 'Widal agglutination: Negative',
  bacteriology: 'No pus cells seen on microscopy',
  verifiedBy: 'Kennedy Anyanwu',
  verificationComment: 'Result reviewed and verified for release.',
};

const patient = {
  name: 'Test139, Patient',
  patientNo: 'PT139',
  age: '37 yrs 5 mths 13 dys',
  category: 'N/A (N/A)',
  gender: 'Female',
  organization: 'N/A',
  maritalStatus: 'Married',
  visitId: 'VST31748',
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

const microscopyOptions = ['N/A', 'WET MOUNT', 'SMEAR', 'SFA', 'URINALYSIS'];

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

function itemKey(item: NavItem, parentKey = '') {
  return parentKey ? `${parentKey}/${item.label}` : item.label;
}

function collectActiveBranchKeys(items: NavItem[], parentKey = ''): string[] {
  return items.flatMap(item => {
    const key = itemKey(item, parentKey);
    const childKeys = item.children ? collectActiveBranchKeys(item.children, key) : [];
    const hasActiveChild = childKeys.length > 0;

    if (item.children?.length && (item.active || hasActiveChild)) {
      return [key, ...childKeys];
    }

    return childKeys;
  });
}

function SidebarItem({
  expandedKeys,
  item,
  level = 0,
  onNavigate,
  onToggle,
  parentKey = '',
}: {
  expandedKeys: Set<string>;
  item: NavItem;
  level?: number;
  onNavigate: (view: View) => void;
  onToggle: (key: string) => void;
  parentKey?: string;
}) {
  const key = itemKey(item, parentKey);
  const isExpandable = Boolean(item.children?.length);
  const isOpen = isExpandable && expandedKeys.has(key);

  const handleClick = () => {
    if (isExpandable) {
      onToggle(key);
    }

    if (item.view) {
      onNavigate(item.view);
    }
  };

  return (
    <div className={['nav-branch', isOpen ? 'nav-branch-open' : ''].join(' ')}>
      <button
        aria-current={item.view && item.active ? 'page' : undefined}
        aria-expanded={isExpandable ? isOpen : undefined}
        className={[
          'nav-item',
          `nav-level-${Math.min(level, 3)}`,
          item.active ? 'nav-item-active' : '',
          isOpen ? 'nav-item-open' : '',
          isExpandable ? 'nav-item-parent' : '',
        ].join(' ')}
        onClick={handleClick}
        type="button"
      >
        <span>{item.label}</span>
        {isExpandable && <span className="chevron">{isOpen ? 'v' : '>'}</span>}
      </button>
      {isExpandable && isOpen && (
        <div className="nav-children">
          {item.children?.map(child => (
            <SidebarItem
              expandedKeys={expandedKeys}
              key={itemKey(child, key)}
              item={child}
              level={level + 1}
              onNavigate={onNavigate}
              onToggle={onToggle}
              parentKey={key}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Sidebar({ view, onNavigate }: { view: View; onNavigate: (view: View) => void }) {
  const labItems = useMemo(() => buildLabItems(view), [view]);
  const activeBranchKeys = useMemo(() => collectActiveBranchKeys(labItems), [labItems]);
  const [isLabOpen, setIsLabOpen] = useState(true);
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(() => new Set(activeBranchKeys));

  useEffect(() => {
    setExpandedKeys(current => new Set([...current, ...activeBranchKeys]));
  }, [activeBranchKeys]);

  const toggleBranch = (key: string) => {
    setExpandedKeys(current => {
      const next = new Set(current);

      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }

      return next;
    });
  };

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
        <button
          aria-expanded={isLabOpen}
          className="section-toggle"
          onClick={() => setIsLabOpen(isOpen => !isOpen)}
          type="button"
        >
          <span>
            <Icon name="lab" />
            Laboratory
          </span>
          <span className="chevron">{isLabOpen ? 'v' : '>'}</span>
        </button>

        {isLabOpen && (
          <div className="nav-section">
            {labItems.map(item => (
              <SidebarItem
                expandedKeys={expandedKeys}
                key={item.label}
                item={item}
                onNavigate={onNavigate}
                onToggle={toggleBranch}
              />
            ))}
          </div>
        )}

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
  const isPreparation = view === 'preparation';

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
          <span>{isPreparation ? 'Uchechi Uchechi' : 'Kennedy Anyanwu'}</span>
          <span>v</span>
        </button>
        <button className="language" type="button">
          <span className="flag">EN</span>
        </button>
        {isPreparation && (
          <button className="department" type="button">
            MICROBIOLOGY & PARASITOLOGY
          </button>
        )}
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

function ResultPrepModeBar() {
  return (
    <div className="prep-mode-bar">
      <div className="prep-mode-options">
        <label>
          <input defaultChecked name="prep-mode" type="radio" />
          New
        </label>
        <label>
          <input name="prep-mode" type="radio" />
          Edit/Declined
        </label>
      </div>
      <label className="show-filter">
        <input type="checkbox" />
        Show Filter
      </label>
    </div>
  );
}

function PrepPatientPanel() {
  return (
    <section className="prep-patient-panel">
      <div className="patient-avatar prep-avatar">
        <Icon name="person" />
      </div>
      <div className="prep-patient-details">
        <div className="prep-patient-title">
          <h2>{patient.name}</h2>
          <strong>@ GOPD CLINIC</strong>
        </div>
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

function PrepRequestStrip() {
  return (
    <section className="prep-request-strip">
      <div>
        <strong>Request No:</strong>
        <span>IN141164</span>
      </div>
      <div>
        <strong>Request Date:</strong>
        <span>Jun 14, 2026 9:57:31 AM</span>
      </div>
      <div>
        <strong>Requesting Physician:</strong>
      </div>
    </section>
  );
}

function LineInput({
  label,
  value,
  onChange,
  required = false,
  select = false,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  select?: boolean;
  options?: string[];
}) {
  const selectOptions = options ?? ['Staphylococcus spp', 'Escherichia coli', 'Klebsiella spp'];

  return (
    <label className="line-field">
      <span>
        {required && <em>*</em>}
        {label}
      </span>
      {select ? (
        <select value={value} onChange={event => onChange(event.target.value)}>
          <option value="" />
          {selectOptions.map((option, optionIndex) => (
            <option key={`${option}-${optionIndex}`}>{option}</option>
          ))}
        </select>
      ) : (
        <input value={value} onChange={event => onChange(event.target.value)} />
      )}
    </label>
  );
}

function DetailInput({
  label,
  onChange,
  options,
  select = false,
  value,
}: {
  label: string;
  onChange?: (value: string) => void;
  options?: string[];
  select?: boolean;
  value?: string;
}) {
  return (
    <label className="detail-field">
      <span>{label}</span>
      {select || options ? (
        <select value={value} onChange={event => onChange?.(event.target.value)}>
          <option value="" />
          {options?.map((option, optionIndex) => (
            <option key={`${option}-${optionIndex}`}>{option}</option>
          ))}
        </select>
      ) : (
        <input value={value} onChange={event => onChange?.(event.target.value)} />
      )}
    </label>
  );
}

function MicroscopyCountBar({
  left,
  right,
}: {
  left: string;
  right: string;
}) {
  return (
    <div className="microscopy-count-bar">
      <label>
        <input defaultChecked name={`microscopy-detail-${left}-${right}`} type="radio" />
        {left}
      </label>
      <label>
        <input name={`microscopy-detail-${left}-${right}`} type="radio" />
        {right}
      </label>
    </div>
  );
}

function WetMountDetails() {
  return (
    <div className="microscopy-detail-panel">
      <MicroscopyCountBar left="Stained" right="Unstained" />
      <div className="microscopy-detail-grid wetmount-grid">
        <DetailInput label="Morphology:" />
        <DetailInput label="Reaction :" select />
        <DetailInput label="Parasite:" />
        <DetailInput label="Stage:" />
        <DetailInput label="Quantification/Count:" />
        <DetailInput label="WBC:" />
        <DetailInput label="RBC:" />
        <DetailInput label="Cast:" options={castOptions} />
        <DetailInput label="WHIFF:" select />
        <DetailInput label="Epithelials:" />
        <DetailInput label="Fungi:" />
        <DetailInput label="Bacteria:" />
        <DetailInput label="Pus Cell:" />
        <DetailInput label="Crystal:" options={crystalOptions} />
        <DetailInput label="Yeast:" />
        <DetailInput label="Trichomonas Vaginalis:" />
        <DetailInput label="Others:" />
        <DetailInput label="Micro Filaria:" />
        <DetailInput label="Skin snip:" />
        <DetailInput label="Others:" />
      </div>
    </div>
  );
}

function SfaDetails() {
  return (
    <div className="microscopy-detail-panel">
      <MicroscopyCountBar left="Machine Count" right="Manual Count" />
      <div className="microscopy-detail-grid sfa-grid">
        <DetailInput label="Morphology:" />
        <DetailInput label="Reaction :" select />
        <DetailInput label="Abstinence:" />
        <DetailInput label="Col. To Test:" />
        <DetailInput label="Volume:" />
        <DetailInput label="Liquefaction:" />
        <DetailInput label="Viscosity:" />
        <DetailInput label="PH:" />
        <DetailInput label="WBC:" />
        <DetailInput label="RBC:" />
        <DetailInput label="Immature Cells:" />
        <DetailInput label="AntiSperm AB:" />
        <DetailInput label="Vitality:" />
        <DetailInput label="Odour:" />
        <DetailInput label="Appearance:" options={appearanceOptions} />
        <DetailInput label="WBC Cone:" />
        <DetailInput label="Agglutination:" />
        <DetailInput label="Aggregation:" />
        <DetailInput label="Acrosome T:" />
        <DetailInput label="Time of Production:" />
        <DetailInput label="Time Received:" />
        <DetailInput label="Time of Examination:" />
        <DetailInput label="Mode of production:" />
      </div>
    </div>
  );
}

function UrinalysisDetails() {
  return (
    <div className="microscopy-detail-panel">
      <div className="microscopy-detail-grid urinalysis-grid">
        <DetailInput label="Morphology:" />
        <DetailInput label="Reaction :" select />
        <DetailInput label="WBC:" />
        <DetailInput label="RBC:" />
        <DetailInput label="Cast:" options={castOptions} />
        <DetailInput label="Epithelials:" />
        <DetailInput label="PH:" />
        <DetailInput label="Appearance:" options={appearanceOptions} />
        <DetailInput label="Ketone:" />
        <DetailInput label="Urobilinogen:" />
        <DetailInput label="Nitrite:" />
        <DetailInput label="Trichomonas Vaginalis:" />
        <DetailInput label="Blood:" />
        <DetailInput label="Glucose:" />
        <DetailInput label="Specific Gravity:" />
        <DetailInput label="Crystal:" options={crystalOptions} />
        <DetailInput label="Bilirubin:" />
        <DetailInput label="Ascorbic Acid:" />
        <DetailInput label="Bacteria:" />
        <DetailInput label="Protein:" />
        <DetailInput label="Yeast:" />
        <DetailInput label="Leucocyte:" />
        <DetailInput label="Other:" />
      </div>
    </div>
  );
}

function MicroscopyDetails({
  result,
  onChange,
}: {
  result: ResultState;
  onChange: (next: Partial<ResultState>) => void;
}) {
  if (result.microscopy === 'WET MOUNT') {
    return <WetMountDetails />;
  }

  if (result.microscopy === 'SMEAR') {
    return (
      <SmearDetails
        cast={result.casts}
        onCastChange={casts => onChange({ casts })}
        stain={result.smearStain}
        onStainChange={smearStain => onChange({ smearStain })}
      />
    );
  }

  if (result.microscopy === 'SFA') {
    return <SfaDetails />;
  }

  if (result.microscopy === 'URINALYSIS') {
    return <UrinalysisDetails />;
  }

  return null;
}

function SmearStainBar({
  value,
  onChange,
}: {
  value: SmearStain;
  onChange: (value: SmearStain) => void;
}) {
  const options: SmearStain[] = ['Gram', 'Giemsa', 'Zeihl-Neelsen', 'Others'];

  return (
    <div className="smear-stain-bar">
      {options.map(option => (
        <label key={option}>
          <input
            checked={value === option}
            name="smear-stain"
            onChange={() => onChange(option)}
            type="radio"
          />
          {option}
        </label>
      ))}
    </div>
  );
}

function SmearDetails({
  cast,
  onCastChange,
  stain,
  onStainChange,
}: {
  cast: string;
  onCastChange: (value: string) => void;
  stain: SmearStain;
  onStainChange: (value: SmearStain) => void;
}) {
  return (
    <section className="smear-panel" aria-label="Smear microscopy details">
      <SmearStainBar value={stain} onChange={onStainChange} />
      <div className="smear-detail-grid">
        <DetailInput label="Morphology:" />
        <DetailInput label="Reaction :" select />
        <DetailInput label="Parasite:" />
        <DetailInput label="Stage:" />
        <DetailInput label="Quantification/Count:" />
        <DetailInput label="WBC:" />
        <DetailInput label="RBC:" />
        <DetailInput label="Cast:" options={castOptions} value={cast} onChange={onCastChange} />
        <DetailInput label="WHIFF:" select />
        <DetailInput label="Epithelials:" />
        <DetailInput label="Fungi:" />
        <DetailInput label="Bacteria:" />
        <DetailInput label="Pus Cell:" />
      </div>
    </section>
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
  return (
    <>
      <ResultPrepModeBar />
      <div className="prep-scroll-area">
        <PrepPatientPanel />
        <PrepRequestStrip />

        <fieldset className="legacy-fieldset macroscopy-fieldset">
          <legend>MACROSCOPY</legend>
          <div className="legacy-grid two-col">
            <LineInput
              label="Appearance:"
              select
              options={appearanceOptions}
              value={result.appearance}
              onChange={appearance => onChange({ appearance })}
            />
            <LineInput label="Colour:" value={result.colour} onChange={colour => onChange({ colour })} />
            <LineInput label="Volumn/Size:" value={result.volumeSize} onChange={volumeSize => onChange({ volumeSize })} />
            <LineInput label="Consistency:" value={result.consistency} onChange={consistency => onChange({ consistency })} />
            <LineInput label="Platelet count:" value={result.plateletCount} onChange={plateletCount => onChange({ plateletCount })} />
            <LineInput
              label="Level of parasitemia:"
              value={result.parasitemiaLevel}
              onChange={parasitemiaLevel => onChange({ parasitemiaLevel })}
            />
            <LineInput label="Protein:" value={result.protein} onChange={protein => onChange({ protein })} />
          </div>
        </fieldset>

        <fieldset className="legacy-fieldset microscopy-fieldset">
          <legend>MICROSCOPY</legend>
          <div className="microscopy-options">
            {microscopyOptions.map(option => (
              <label key={option}>
                <input
                  checked={result.microscopy === option}
                  name="microscopy"
                  onChange={() => onChange({ microscopy: option })}
                  type="radio"
                />
                {option}
              </label>
            ))}
          </div>
          <MicroscopyDetails result={result} onChange={onChange} />
        </fieldset>

        <fieldset className="legacy-fieldset culture-fieldset">
          <legend>CULTURE</legend>
          <div className="legacy-grid three-col">
            <LineInput label="Temperature:" value={result.temperature} onChange={temperature => onChange({ temperature })} />
            <LineInput label="Duration:" value={result.duration} onChange={duration => onChange({ duration })} />
            <LineInput label="Atmosphere:" value={result.atmosphere} onChange={atmosphere => onChange({ atmosphere })} />
            <LineInput label="Plate:" value={result.plate} onChange={plate => onChange({ plate })} />
            <LineInput
              label="Incubation:"
              select
              options={incubationOptions}
              value={result.incubation}
              onChange={incubation => onChange({ incubation })}
            />
            <LineInput
              label="Level of growth:"
              select
              options={growthOptions}
              value={result.growth}
              onChange={growth => onChange({ growth })}
            />
            <LineInput
              label="Line Organism:"
              required
              select
              value={result.lineOrganism}
              onChange={lineOrganism => onChange({ lineOrganism, organism: lineOrganism || result.organism })}
            />
          </div>

          <div className="organism-table">
            <strong>ORGANISM</strong>
            <strong>ANTIBIOTICS</strong>
          </div>

          <label className="lab-note-line">
            <span>New Lab Note:</span>
            <input value={result.labNote} onChange={event => onChange({ labNote: event.target.value })} />
          </label>
        </fieldset>

        <div className="submit-row prep-submit-row">
          <button onClick={onSubmit} type="button">
            SAVE
          </button>
        </div>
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
          <p><span className="result-value">{formatResult(result)}</span></p>
          <p>Appearance: <span className="result-value">{result.appearance}</span></p>
          <p>Casts: <span className="result-value">{result.casts}</span></p>
          <p>Crystals: <span className="result-value">{result.crystals}</span></p>
          <p>Serology: <span className="result-value">{result.serology}</span></p>
          <p>Bacteriology/Parasitology: <span className="result-value">{result.bacteriology}</span></p>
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
          <p><span className="result-value">{formatResult(result)}</span></p>
        </div>
        <div className="sheet-columns">
          <div className="sheet-section">
            <h2>Microscopy</h2>
            <p>Appearance: <span className="result-value">{result.appearance}</span></p>
            <p>Casts: <span className="result-value">{result.casts}</span></p>
            <p>Crystals: <span className="result-value">{result.crystals}</span></p>
          </div>
          <div className="sheet-section">
            <h2>Serology</h2>
            <p><span className="result-value">{result.serology}</span></p>
          </div>
          <div className="sheet-section">
            <h2>Bacteriology / Parasitology</h2>
            <p><span className="result-value">{result.bacteriology}</span></p>
          </div>
        </div>
        <div className="sheet-footer">
          <span>Verified By: <span className="result-value">{result.verifiedBy}</span></span>
          <span className="result-value">{result.verificationComment}</span>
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
  const [view, setView] = useState<View>('collection');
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
