import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { COMPANY, ENQUIRY_SCHEMA, NAV, SERVICES, STANDARDS, INDUSTRIES, PROCESS, FAQS } from './data.js';

/* ---------- 1. Firebase & Enquiry Database Process ---------- */
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);
const auth = getAuth(firebaseApp);
const googleProvider = new GoogleAuthProvider();
const ADMIN_EMAIL = 'onetapgod50@gmail.com';
const ENQUIRIES_COLLECTION = 'enquiries';

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo: (auth.currentUser?.providerData || []).map((p) => ({
        providerId: p.providerId,
        email: p.email,
      })),
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="wrap section">
          <div className="notice fail" role="alert">
            Something went wrong while communicating with the database. Please refresh the page and try again.
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ---------- 2. Routing (hash based, works anywhere) ---------- */
const PAGES = NAV.map((n) => n.id);
function useRoute() {
  const read = () => {
    const h = window.location.hash.replace('#/', '').replace('#', '');
    return PAGES.includes(h) ? h : 'home';
  };
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
const Link = ({ to, className, children, ...rest }) => (
  <a href={`#/${to}`} className={className} {...rest}>{children}</a>
);

const META = {
  home: ['ABLE International Testing Laboratory | Endurance Testing, Chennai', 'Endurance testing laboratory in Porur, Chennai. Cyclic, mechanical and robotic-assisted testing of door and window hardware.'],
  about: ['About | ABLE International Testing Laboratory', 'Learn about ABLE International Testing Laboratory, its mission, values and parent company Able Heat Engineering India Pvt. Ltd.'],
  services: ['Testing Services | ABLE International Testing Laboratory', 'Cyclic endurance, mechanical durability, operational performance, robotic-assisted testing and performance evaluation.'],
  standards: ['Testing Standards | ABLE International Testing Laboratory', 'Search the standards ABLE International Testing Laboratory tests to, including BS EN 13126, BS EN 1191, ISO 9379 and AS/NZS 4420.1.'],
  industries: ['Industries and Applications | ABLE International Testing Laboratory', 'Endurance testing for window and door hardware, hinges, handles, locking systems and stays.'],
  faq: ['FAQ | ABLE International Testing Laboratory', 'Answers about endurance testing, robotic-assisted testing, standards, sample submission and testing duration.'],
  contact: ['Contact and Enquiry | ABLE International Testing Laboratory', 'Contact ABLE International Testing Laboratory in Porur, Chennai and request a quotation for endurance testing.'],
};

/* ---------- small helpers ---------- */
function useReveal(ref) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.1 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  return shown;
}
const Reveal = ({ children, className = '' }) => {
  const ref = useRef(null);
  const shown = useReveal(ref);
  return <div ref={ref} className={`reveal ${shown ? 'in' : ''} ${className}`}>{children}</div>;
};

const Icon = ({ name }) => {
  const p = {
    cycle: 'M20 12a8 8 0 1 1-2.6-5.9M20 4v4h-4',
    gear: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M17.7 6.3l-1.4 1.4M7.7 16.3l-1.4 1.4',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    robot: 'M8 8h8a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM12 8V4M9.5 12.5h.01M14.5 12.5h.01M9.5 15.5h5',
    gauge: 'M4 16a8 8 0 1 1 16 0M12 16l4-5M7 19h10',
    doc: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h6M10 16h6',
    menu: 'M4 7h16M4 12h16M4 17h16',
    close: 'M6 6l12 12M18 6L6 18',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
    pin: 'M12 21s6-5.5 6-10a6 6 0 1 0-12 0c0 4.5 6 10 6 10zM12 8.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
    mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
    plus: 'M12 5v14M5 12h14',
  }[name];
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={p} />
    </svg>
  );
};
const SERVICE_ICON = { cyclic: 'cycle', mechanical: 'gear', operational: 'gauge', robotic: 'robot', evaluation: 'doc' };

/* ---------- layout ---------- */
function Header({ route }) {
  const [open, setOpen] = useState(false);
  const [markError, setMarkError] = useState(false);
  useEffect(() => setOpen(false), [route]);
  return (
    <header className="site-header">
      <div className="wrap bar">
        <Link to="home" className="brand" aria-label="ABLE International Testing Laboratory home">
          {!markError && (
            <img
              src="/assets/aistudio/able-mark.png"
              alt=""
              className="brand-mark"
              referrerPolicy="no-referrer"
              onError={() => setMarkError(true)}
            />
          )}
          <span className="brand-name">{COMPANY.name}</span>
        </Link>

        <button className="menu-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
          <Icon name={open ? 'close' : 'menu'} />
        </button>

        <nav className={`nav ${open ? 'open' : ''}`} aria-label="Main">
          {NAV.filter((n) => n.id !== 'contact').map((n) => (
            <Link key={n.id} to={n.id} className={route === n.id ? 'active' : ''} aria-current={route === n.id ? 'page' : undefined}>{n.label}</Link>
          ))}
          <div className="nav-cta-wrap">
            <Link to="contact" className="btn btn-navy nav-cta">Request a quotation</Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap foot-grid">
        <div>
          <strong className="foot-title">{COMPANY.name}</strong>
          <p>{COMPANY.tagline} — {COMPANY.parent}</p>
        </div>
        <div>
          <strong>Explore</strong>
          <ul>{NAV.map((n) => <li key={n.id}><Link to={n.id}>{n.label}</Link></li>)}</ul>
        </div>
        <div>
          <strong>Contact</strong>
          <ul>
            <li><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></li>
            <li>{COMPANY.address}</li>
            <li>{COMPANY.web}</li>
          </ul>
        </div>
      </div>
      <div className="wrap legal">
        <span>© {new Date().getFullYear()} {COMPANY.name}. All rights reserved.</span>
        <span>{COMPANY.parent}</span>
      </div>
    </footer>
  );
}

function PageHead({ title, lead }) {
  return (
    <section className="page-head">
      <div className="wrap">
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="cta-band">
      <div className="wrap cta-in">
        <div>
          <h2>Ready to test your hardware?</h2>
          <p>Tell us your product and the standard you need. We will reply with a quotation.</p>
        </div>
        <Link to="contact" className="btn btn-primary">Request a quotation</Link>
      </div>
    </section>
  );
}

/* ---------- hero: a hinge test rig that counts its own cycles ---------- */
function HingeRig() {
  const [cycles, setCycles] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setCycles((c) => c + 1), 2400);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="rig" role="img" aria-label="Animated door leaf swinging on a hinge while a cycle counter increases">
      <svg viewBox="0 0 360 300" className="rig-svg">
        <defs>
          <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#4D78B8" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect x="40" y="40" width="22" height="220" fill="url(#hatch)" opacity=".85" />
        <line x1="62" y1="40" x2="62" y2="260" stroke="#7EA8E0" strokeWidth="2" />
        <path d="M62 190 A 190 190 0 0 1 252 190" fill="none" stroke="#04A0F7" strokeWidth="1.7" strokeDasharray="4 6" opacity=".8" />
        <g className="leaf">
          <rect x="62" y="184" width="190" height="12" rx="2" fill="#F3F7FC" />
          <rect x="236" y="178" width="8" height="24" rx="3" fill="#04A0F7" />
        </g>
        <circle cx="62" cy="190" r="10" fill="#031742" stroke="#14D6F9" strokeWidth="3" />
        <circle cx="62" cy="190" r="4" fill="#DD171A" />
      </svg>
      <div className="counter">
        <span className="counter-label">Cycles completed on this rig</span>
        <span className="counter-num" aria-live="off">{String(cycles).padStart(6, '0')}</span>
      </div>
    </div>
  );
}

/* ---------- pages ---------- */
function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="hero-kicker">{COMPANY.name} · {COMPANY.tagline}</p>
            <h1>Proving Performance, Cycle After Cycle.</h1>
            <p className="lead light">
              {COMPANY.name} runs endurance tests on door and window hardware, so you know your product still works after the last cycle, not just the first.
            </p>
            <div className="btn-row">
              <Link to="contact" className="btn btn-primary">Request a quotation</Link>
              <Link to="services" className="btn btn-ghost">See testing services</Link>
            </div>
          </div>
          <HingeRig />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal>
            <h2>Key capabilities</h2>
            <p className="lead">Five ways we put your product through its paces.</p>
          </Reveal>
          <div className="cap-grid bento">
            {SERVICES.map((s) => (
              <Reveal key={s.id} className="cap-wrap">
                <Link to="services" className="cap">
                  <Icon name={SERVICE_ICON[s.id]} />
                  <h3>{s.title}</h3>
                  <p>{s.short}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap split">
          <Reveal>
            <h2>Why choose {COMPANY.short}</h2>
            <p className="lead">A laboratory that does one thing, endurance, and does it properly.</p>
          </Reveal>
          <Reveal>
            <ul className="ticks">
              <li><Icon name="check" /><span><strong>Focused on endurance.</strong> Repeated-use testing is the core of what we do.</span></li>
              <li><Icon name="check" /><span><strong>Robotic-assisted repeatability.</strong> The same motion, every cycle.</span></li>
              <li><Icon name="check" /><span><strong>Tested to recognised standards.</strong> BS EN, ISO, AS/NZS and EN.</span></li>
              <li><Icon name="check" /><span><strong>Straightforward process.</strong> Enquiry, quotation, samples, test, report.</span></li>
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal>
            <h2>Industries we serve</h2>
            <p className="lead">Hardware manufacturers, exporters and quality teams across building hardware.</p>
          </Reveal>
          <Reveal>
            <div className="ind-list">
              {INDUSTRIES.slice(0, 6).map((i) => (
                <div key={i.title} className="ind-item">
                  <h3>{i.title}</h3>
                  <p>{i.text}</p>
                </div>
              ))}
            </div>
            <Link to="industries" className="text-link">View all industries and applications</Link>
          </Reveal>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <Reveal><h2>How testing works</h2></Reveal>
          <ol className="steps">
            {PROCESS.map((p, i) => (
              <Reveal key={p.title}>
                <li><span className="step-n">{i + 1}</span><h3>{p.title}</h3><p>{p.text}</p></li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
      <CTA />
    </>
  );
}

function About() {
  const [logoError, setLogoError] = useState(false);
  return (
    <>
      <PageHead title={`About ${COMPANY.name}`} lead="An endurance testing laboratory in Porur, Chennai, built around one question: will it still work after the last cycle?" />
      <section className="section">
        <div className="wrap split">
          <Reveal>
            <h2>Our story</h2>
            <p>{COMPANY.name} was set up to give manufacturers, designers and exporters independent evidence of how their hardware performs over time. We test products by repeating real use thousands of times, and report what we see.</p>
            <p>Our laboratory is in Porur, Chennai, and our work is concentrated on door and window hardware.</p>
          </Reveal>
          <Reveal>
            <div className="panel">
              <h3>Mission</h3>
              <p>To give clear, dependable endurance test results that help our customers build better products.</p>
              <h3>Vision</h3>
              <p>To be the laboratory manufacturers trust for proof of long-term performance.</p>
            </div>
          </Reveal>
        </div>
      </section>
      <section className="section alt">
        <div className="wrap">
          <Reveal><h2>Values</h2></Reveal>
          <div className="cap-grid three">
            {[['Accuracy', 'Results are recorded as they happen and reported as they are.'], ['Repeatability', 'The same test, run the same way, gives results you can compare.'], ['Clarity', 'Reports and quotations say plainly what was tested and what was found.']].map(([t, d]) => (
              <Reveal key={t}><div className="cap static"><h3>{t}</h3><p>{d}</p></div></Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <Reveal>
            <h2>Laboratory identity</h2>
            <div className="brand-showcase">
              {!logoError ? (
                <img
                  src="/assets/aistudio/able-logo-full.png"
                  alt={`${COMPANY.name} — ${COMPANY.tagline}`}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <h3>{COMPANY.name}</h3>
              )}
              <div className="brand-meta">
                <span>{COMPANY.address}</span>
                <span aria-hidden="true">·</span>
                <span>{COMPANY.tagline}</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
      <section className="section alt">
        <div className="wrap">
          <Reveal>
            <div className="sister">
              <h2>{COMPANY.parent}</h2>
              <p>{COMPANY.name} operates as a unit of Able Heat Engineering India Pvt. Ltd. Contact us to learn more about our laboratory facilities and engineering group.</p>
            </div>
          </Reveal>
        </div>
      </section>
      <CTA />
    </>
  );
}

function Services() {
  return (
    <>
      <PageHead title="Testing services" lead="From a single endurance run to a full performance evaluation." />
      <section className="section">
        <div className="wrap">
          {SERVICES.map((s, i) => (
            <Reveal key={s.id}>
              <article className={`service ${i % 2 ? 'flip' : ''}`} id={s.id}>
                <div className="service-ico"><Icon name={SERVICE_ICON[s.id]} /></div>
                <div>
                  <h2>{s.title}</h2>
                  <p>{s.short}</p>
                  <ul className="dash">{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
      <CTA />
    </>
  );
}

function Standards() {
  const [q, setQ] = useState('');
  const list = useMemo(() => STANDARDS.filter((s) => (s.code + ' ' + s.clauses).toLowerCase().includes(q.trim().toLowerCase())), [q]);
  return (
    <>
      <PageHead title="Testing standards" lead="Search the standards we test to. Not listed? Ask us; we will tell you whether we can help." />
      <section className="section">
        <div className="wrap">
          <label className="search">
            <Icon name="search" />
            <span className="sr">Search standards</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, for example 13126 or ISO" />
          </label>
          <p className="count" role="status">{list.length} of {STANDARDS.length} standards</p>
          <div className="std-grid">
            {list.map((s) => (
              <div key={s.code} className="std">
                <h3>{s.code}</h3>
                <p>{s.clauses || 'Clause references available on request.'}</p>
                <Link to="contact" className="text-link">Enquire about {s.code}</Link>
              </div>
            ))}
          </div>
          {list.length === 0 && <p className="empty">No standard matches “{q}”. Clear the search, or <Link to="contact" className="text-link">ask us about it</Link>.</p>}
        </div>
      </section>
    </>
  );
}

function Industries() {
  return (
    <>
      <PageHead title="Industries and applications" lead="If it opens, closes or locks, we can cycle it." />
      <section className="section">
        <div className="wrap cap-grid three">
          {INDUSTRIES.map((i) => (
            <Reveal key={i.title}><div className="cap static"><h3>{i.title}</h3><p>{i.text}</p></div></Reveal>
          ))}
        </div>
      </section>
      <CTA />
    </>
  );
}

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <>
      <PageHead title="Frequently asked questions" />
      <section className="section">
        <div className="wrap narrow">
          {FAQS.map((f, i) => (
            <div key={f.q} className={`faq ${open === i ? 'open' : ''}`}>
              <h3>
                <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} aria-controls={`faq-${i}`}>
                  {f.q}<Icon name="plus" />
                </button>
              </h3>
              <div id={`faq-${i}`} className="faq-a"><div><p>{f.a}</p></div></div>
            </div>
          ))}
          <p className="more">Still have a question? <Link to="contact" className="text-link">Contact us</Link>.</p>
        </div>
      </section>
    </>
  );
}

/* ---------- 7. Contact & Enquiry Database Process ---------- */
const EMPTY = { name: '', company: '', email: '', phone: '', product: '', standard: '', message: '', website: '' };

function Field({ id, label, req, error, children }) {
  return (
    <div className={`field ${error ? 'bad' : ''}`}>
      <label htmlFor={id}>{label}{req && <span aria-hidden="true"> *</span>}</label>
      {children}
      {error && <p className="err" id={`${id}-err`}>{error}</p>}
    </div>
  );
}

function buildEnquiryPayload(form) {
  const { limits } = ENQUIRY_SCHEMA;
  const payload = {
    name: form.name.trim().slice(0, limits.nameMax),
    email: form.email.trim().slice(0, limits.emailMax),
    product: form.product.trim().slice(0, limits.productMax),
    message: form.message.trim().slice(0, limits.messageMax),
    status: 'new',
    createdAt: serverTimestamp(),
  };
  const company = form.company.trim().slice(0, limits.companyMax);
  const phone = form.phone.trim().slice(0, limits.phoneMax);
  const standard = form.standard.trim().slice(0, limits.standardMax);
  if (company) payload.company = company;
  if (phone) payload.phone = phone;
  if (standard) payload.standard = standard;
  return payload;
}

function formatEnquiryDate(ts) {
  if (!ts) return 'Just now';
  const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
  return date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

function Contact() {
  const [f, setF] = useState(EMPTY);
  const [err, setErr] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | ok | fail

  // Admin retrieval state for viewing stored enquiry details
  const [user, setUser] = useState(() => auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [enquiries, setEnquiries] = useState([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [recordsError, setRecordsError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const isVerifiedAdmin = Boolean(user && user.email === ADMIN_EMAIL && user.emailVerified);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !isVerifiedAdmin) {
      setEnquiries([]);
      setLoadingEnquiries(false);
      return;
    }
    setLoadingEnquiries(true);
    setRecordsError('');
    const q = query(
      collection(db, ENQUIRIES_COLLECTION),
      where('status', 'in', ENQUIRY_SCHEMA.statuses)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
        setEnquiries(items);
        setLoadingEnquiries(false);
      },
      (error) => {
        setLoadingEnquiries(false);
        setRecordsError('Unable to load enquiry records.');
        handleFirestoreError(error, OperationType.LIST, ENQUIRIES_COLLECTION);
      }
    );
    return () => unsub();
  }, [authReady, isVerifiedAdmin]);

  const set = (k) => (e) => {
    const val = e.target.value;
    setF((prev) => ({ ...prev, [k]: val }));
    setErr((prev) => (prev[k] ? { ...prev, [k]: '' } : prev));
  };

  const validate = () => {
    const e = {};
    const { limits, emailPattern } = ENQUIRY_SCHEMA;
    if (!f.name.trim()) e.name = 'Enter your name.';
    else if (f.name.trim().length > limits.nameMax) e.name = `Name must be ${limits.nameMax} characters or fewer.`;

    if (!f.email.trim()) e.email = 'Enter your email address.';
    else if (!emailPattern.test(f.email.trim())) e.email = 'Enter a valid email address, like name@company.com.';

    if (!f.product.trim()) e.product = 'Enter the product type you want tested.';
    else if (f.product.trim().length > limits.productMax) e.product = `Product type must be ${limits.productMax} characters or fewer.`;

    if (!f.message.trim()) e.message = 'Tell us a little about what you need.';
    else if (f.message.trim().length > limits.messageMax) e.message = `Message must be ${limits.messageMax} characters or fewer.`;
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (f.website) return; // honeypot
    const e = validate();
    setErr(e);
    if (Object.keys(e).length) { setStatus('idle'); return; }
    setStatus('sending');
    const endpoint = import.meta.env.VITE_ENQUIRY_ENDPOINT;
    try {
      const payload = buildEnquiryPayload(f);
      try {
        await addDoc(collection(db, ENQUIRIES_COLLECTION), payload);
      } catch (dbErr) {
        handleFirestoreError(dbErr, OperationType.CREATE, ENQUIRIES_COLLECTION);
      }
      if (endpoint) {
        const { website, ...httpPayload } = f;
        await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(httpPayload) });
      }
      setStatus('ok');
      setF(EMPTY);
    } catch {
      setStatus('fail');
    }
  };

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError('Sign-in was cancelled or blocked. Please allow popups and try again.');
    }
  };

  const handleSignOut = async () => {
    setAuthError('');
    await signOut(auth);
  };

  const handleStatusChange = async (id, nextStatus) => {
    if (!ENQUIRY_SCHEMA.statuses.includes(nextStatus)) return;
    try {
      await updateDoc(doc(db, ENQUIRIES_COLLECTION, id), { status: nextStatus });
    } catch (error) {
      setRecordsError('Could not update enquiry status.');
      handleFirestoreError(error, OperationType.UPDATE, `${ENQUIRIES_COLLECTION}/${id}`);
    }
  };

  const handleDeleteEnquiry = async (id) => {
    try {
      await deleteDoc(doc(db, ENQUIRIES_COLLECTION, id));
    } catch (error) {
      setRecordsError('Could not delete enquiry record.');
      handleFirestoreError(error, OperationType.DELETE, `${ENQUIRIES_COLLECTION}/${id}`);
    }
  };

  const filteredEnquiries = useMemo(
    () => (statusFilter === 'all' ? enquiries : enquiries.filter((item) => item.status === statusFilter)),
    [enquiries, statusFilter]
  );

  const common = (id) => ({ id, value: f[id], onChange: set(id), 'aria-invalid': !!err[id], 'aria-describedby': err[id] ? `${id}-err` : undefined });

  return (
    <>
      <PageHead title="Contact us" lead="Request a quotation or ask a question. We reply by email." />
      <section className="section">
        <div className="wrap contact-grid">
          <div className="contact-info">
            <h2>{COMPANY.name}</h2>
            <ul className="info">
              <li><Icon name="pin" /><span>{COMPANY.address}</span></li>
              <li><Icon name="mail" /><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></li>
              <li><Icon name="doc" /><span>{COMPANY.web}</span></li>
            </ul>
          </div>

          <form className="form" onSubmit={submit} noValidate>
            {status === 'ok' && <div className="notice ok" role="status">Thank you. Your enquiry has been saved and we will reply by email.</div>}
            {status === 'fail' && <div className="notice fail" role="alert">Your enquiry could not be saved. Try again, or email us at {COMPANY.email}.</div>}
            <div className="row">
              <Field id="name" label="Name" req error={err.name}><input type="text" autoComplete="name" maxLength={ENQUIRY_SCHEMA.limits.nameMax} {...common('name')} /></Field>
              <Field id="company" label="Company" error={err.company}><input type="text" autoComplete="organization" maxLength={ENQUIRY_SCHEMA.limits.companyMax} {...common('company')} /></Field>
            </div>
            <div className="row">
              <Field id="email" label="Email" req error={err.email}><input type="email" autoComplete="email" maxLength={ENQUIRY_SCHEMA.limits.emailMax} {...common('email')} /></Field>
              <Field id="phone" label="Phone" error={err.phone}><input type="tel" autoComplete="tel" maxLength={ENQUIRY_SCHEMA.limits.phoneMax} {...common('phone')} /></Field>
            </div>
            <div className="row">
              <Field id="product" label="Product type" req error={err.product}><input type="text" placeholder="For example, concealed hinge" maxLength={ENQUIRY_SCHEMA.limits.productMax} {...common('product')} /></Field>
              <Field id="standard" label="Standard required" error={err.standard}>
                <select {...common('standard')}>
                  <option value="">Not sure yet</option>
                  {STANDARDS.map((s) => <option key={s.code} value={s.code}>{s.code}</option>)}
                  <option value="Other">Other</option>
                </select>
              </Field>
            </div>
            <Field id="message" label="Message" req error={err.message}><textarea rows="5" maxLength={ENQUIRY_SCHEMA.limits.messageMax} {...common('message')} /></Field>
            <div className="hp" aria-hidden="true"><label>Website<input tabIndex="-1" autoComplete="off" value={f.website} onChange={set('website')} /></label></div>
            <button className="btn btn-navy" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Saving…' : 'Send enquiry'}</button>
          </form>
        </div>
      </section>

      <section className="section alt" aria-labelledby="enquiry-records-heading">
        <div className="wrap">
          <div className="records-head">
            <div>
              <h2 id="enquiry-records-heading">Submitted enquiry details</h2>
              <p className="lead">Laboratory administrator access to review and manage incoming customer enquiries.</p>
            </div>
            <div className="records-auth">
              {!user ? (
                <button type="button" className="btn btn-navy" onClick={handleSignIn}>Sign in with Google</button>
              ) : (
                <div className="records-user">
                  <span>{user.email}</span>
                  <button type="button" className="btn btn-outline" onClick={handleSignOut}>Sign out</button>
                </div>
              )}
            </div>
          </div>

          {authError && <div className="notice fail" role="alert">{authError}</div>}
          {recordsError && <div className="notice fail" role="alert">{recordsError}</div>}

          {user && !isVerifiedAdmin && (
            <div className="notice fail" role="alert">
              Signed in as {user.email}. Only the authorized laboratory administrator ({ADMIN_EMAIL}) can view stored enquiry details.
            </div>
          )}

          {isVerifiedAdmin && (
            <>
              <div className="records-toolbar">
                <div className="filter-tabs" role="group" aria-label="Filter enquiries by status">
                  {['all', ...ENQUIRY_SCHEMA.statuses].map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`filter-tab ${statusFilter === s ? 'active' : ''}`}
                      onClick={() => setStatusFilter(s)}
                    >
                      {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>
                <p className="count records-count" role="status">
                  {loadingEnquiries ? 'Loading enquiries…' : `${filteredEnquiries.length} of ${enquiries.length} enquiries`}
                </p>
              </div>

              {!loadingEnquiries && filteredEnquiries.length === 0 ? (
                <p className="empty">No enquiry records found{statusFilter !== 'all' ? ` with status "${statusFilter}"` : ''}.</p>
              ) : (
                <div className="enquiry-list">
                  {filteredEnquiries.map((item) => (
                    <article key={item.id} className="enquiry-card">
                      <div className="enquiry-top">
                        <div>
                          <h3>{item.name}{item.company ? ` — ${item.company}` : ''}</h3>
                          <p className="enquiry-meta">
                            <a href={`mailto:${item.email}`} className="text-link">{item.email}</a>
                            {item.phone && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span>{item.phone}</span>
                              </>
                            )}
                            <span aria-hidden="true"> · </span>
                            <span className="enquiry-date">{formatEnquiryDate(item.createdAt)}</span>
                          </p>
                        </div>
                        <div className="enquiry-actions">
                          <label className="sr" htmlFor={`status-${item.id}`}>Status for {item.name}</label>
                          <select
                            id={`status-${item.id}`}
                            value={item.status}
                            onChange={(e) => handleStatusChange(item.id, e.target.value)}
                          >
                            {ENQUIRY_SCHEMA.statuses.map((st) => (
                              <option key={st} value={st}>{st.charAt(0).toUpperCase() + st.slice(1)}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="btn-delete"
                            onClick={() => handleDeleteEnquiry(item.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <p className="enquiry-spec">
                        <strong>Product:</strong> {item.product}
                        <span aria-hidden="true"> · </span>
                        <strong>Standard:</strong> {item.standard || 'Not sure yet'}
                      </p>
                      <p className="enquiry-msg">{item.message}</p>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}

const VIEWS = { home: Home, about: About, services: Services, standards: Standards, industries: Industries, faq: Faq, contact: Contact };

export default function App() {
  const route = useRoute();
  const View = VIEWS[route];
  useEffect(() => {
    document.title = META[route][0];
    let m = document.querySelector('meta[name="description"]');
    if (!m) { m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); }
    m.content = META[route][1];
  }, [route]);
  return (
    <ErrorBoundary>
      <a href="#main" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <Header route={route} />
      <main id="main" tabIndex="-1"><View /></main>
      <Footer />
    </ErrorBoundary>
  );
}
