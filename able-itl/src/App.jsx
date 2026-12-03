import React, { useEffect, useMemo, useRef, useState } from 'react';
import { COMPANY, NAV, SERVICES, STANDARDS, INDUSTRIES, PROCESS, FAQS } from './data.js';

/* ---------- routing (hash based, works anywhere) ---------- */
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
  home: ['Able International Testing Laboratory | Endurance Testing, Chennai', 'Endurance testing laboratory in Porur, Chennai. Cyclic, mechanical and robotic-assisted testing of door and window hardware.'],
  about: ['About Able ITL | Endurance Testing Laboratory', 'Learn about Able International Testing Laboratory, its mission, founder Raja Prakash and sister company Able Heat Engineering.'],
  services: ['Testing Services | Able ITL', 'Cyclic endurance, mechanical durability, operational performance, robotic-assisted testing and performance evaluation.'],
  standards: ['Testing Standards | Able ITL', 'Search the standards Able ITL tests to, including BS EN 13126, BS EN 1191, ISO 9379 and AS/NZS 4420.1.'],
  industries: ['Industries and Applications | Able ITL', 'Endurance testing for window and door hardware, hinges, handles, locking systems and stays.'],
  faq: ['FAQ | Able ITL', 'Answers about endurance testing, robotic-assisted testing, standards, sample submission and testing duration.'],
  contact: ['Contact and Enquiry | Able ITL', 'Contact Able ITL in Porur, Chennai and request a quotation for endurance testing.'],
};

/* ---------- small helpers ---------- */
function useReveal(ref) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.15 });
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
  useEffect(() => setOpen(false), [route]);
  return (
    <header className="site-header">
      <div className="wrap bar">
        <Link to="home" className="brand" aria-label="Able ITL home">
          <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true">
            <rect width="32" height="32" rx="7" fill="#101820" />
            <path d="M9 23V9h6a5 5 0 0 1 0 10h-6" fill="none" stroke="#E0A63A" strokeWidth="3" />
          </svg>
          <span><strong>Able ITL</strong><small>International Testing Laboratory</small></span>
        </Link>
        <button className="menu-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
          <Icon name={open ? 'close' : 'menu'} />
        </button>
        <nav className={`nav ${open ? 'open' : ''}`} aria-label="Main">
          {NAV.filter((n) => n.id !== 'contact').map((n) => (
            <Link key={n.id} to={n.id} className={route === n.id ? 'active' : ''} aria-current={route === n.id ? 'page' : undefined}>{n.label}</Link>
          ))}
          <Link to="contact" className="btn btn-amber nav-cta">Request a quotation</Link>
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
          <p>Proving performance, cycle after cycle.</p>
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
      <div className="wrap legal">© {new Date().getFullYear()} {COMPANY.name}. All rights reserved.</div>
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
        <Link to="contact" className="btn btn-amber">Request a quotation</Link>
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
            <line x1="0" y1="0" x2="0" y2="6" stroke="#5B6B7A" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect x="40" y="40" width="22" height="220" fill="url(#hatch)" opacity=".8" />
        <line x1="62" y1="40" x2="62" y2="260" stroke="#9FB0BF" strokeWidth="2" />
        <path d="M62 190 A 190 190 0 0 1 252 190" fill="none" stroke="#E0A63A" strokeWidth="1.5" strokeDasharray="4 6" opacity=".7" />
        <g className="leaf">
          <rect x="62" y="184" width="190" height="12" rx="2" fill="#E8EDF1" />
          <rect x="236" y="178" width="8" height="24" rx="3" fill="#E0A63A" />
        </g>
        <circle cx="62" cy="190" r="9" fill="#101820" stroke="#E0A63A" strokeWidth="3" />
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
            <h1>Proving Performance, Cycle After Cycle.</h1>
            <p className="lead light">
              Able International Testing Laboratory runs endurance tests on door and window hardware, so you know your product still works after the last cycle, not just the first.
            </p>
            <div className="btn-row">
              <Link to="contact" className="btn btn-amber">Request a quotation</Link>
              <Link to="services" className="btn btn-ghost">See testing services</Link>
            </div>
            <p className="hero-note">Porur, Chennai · Tests to BS EN, ISO, AS/NZS and EN standards</p>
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
          <div className="cap-grid">
            {SERVICES.map((s) => (
              <Reveal key={s.id}>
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
            <h2>Why choose Able ITL</h2>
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
          <Reveal><h2>Industries we serve</h2></Reveal>
          <Reveal>
            <div className="chips">
              {INDUSTRIES.slice(0, 6).map((i) => <span key={i.title} className="chip">{i.title}</span>)}
              <Link to="industries" className="chip chip-link">All industries</Link>
            </div>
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
  return (
    <>
      <PageHead title="About Able ITL" lead="An endurance testing laboratory in Porur, Chennai, built around one question: will it still work after the last cycle?" />
      <section className="section">
        <div className="wrap split">
          <Reveal>
            <h2>Our story</h2>
            <p>Able International Testing Laboratory was set up to give manufacturers, designers and exporters independent evidence of how their hardware performs over time. We test products by repeating real use thousands of times, and report what we see.</p>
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
        <div className="wrap split">
          <Reveal>
            <h2>Founder</h2>
            <div className="person">
              <div className="avatar" aria-hidden="true">RP</div>
              <div>
                <h3>{COMPANY.founder}</h3>
                <p>Founder, Able International Testing Laboratory.</p>
              </div>
            </div>
            {/* TODO(confirm): founder qualifications, experience and biography */}
          </Reveal>
          <Reveal>
            <h2>Laboratory facility</h2>
            <div className="photo-slot" role="img" aria-label="Placeholder for laboratory photograph">
              <span>Laboratory photograph</span>
            </div>
            {/* TODO(confirm): facility details, equipment list and photographs */}
          </Reveal>
        </div>
      </section>
      <section className="section alt">
        <div className="wrap">
          <Reveal>
            <div className="sister">
              <h2>Our sister company: Able Heat Engineering</h2>
              <p>Able ITL works alongside its sister company, Able Heat Engineering. Contact us to learn how the two companies are related.</p>
              {/* TODO(confirm): description and relationship of Able Heat Engineering */}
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

const EMPTY = { name: '', company: '', email: '', phone: '', product: '', standard: '', message: '', website: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function Contact() {
  const [f, setF] = useState(EMPTY);
  const [err, setErr] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | ok | fail
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (!f.name.trim()) e.name = 'Enter your name.';
    if (!f.email.trim()) e.email = 'Enter your email address.';
    else if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address, like name@company.com.';
    if (!f.product.trim()) e.product = 'Enter the product type you want tested.';
    if (!f.message.trim()) e.message = 'Tell us a little about what you need.';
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
      if (endpoint) {
        const { website, ...payload } = f;
        const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        if (!res.ok) throw new Error('Request failed');
      } else {
        const body = `Name: ${f.name}\nCompany: ${f.company}\nEmail: ${f.email}\nPhone: ${f.phone}\nProduct type: ${f.product}\nStandard required: ${f.standard}\n\n${f.message}`;
        window.location.href = `mailto:${COMPANY.email}?subject=${encodeURIComponent('Enquiry from ' + f.name)}&body=${encodeURIComponent(body)}`;
      }
      setStatus('ok');
      setF(EMPTY);
    } catch {
      setStatus('fail');
    }
  };

  const Field = ({ id, label, req, children }) => (
    <div className={`field ${err[id] ? 'bad' : ''}`}>
      <label htmlFor={id}>{label}{req && <span aria-hidden="true"> *</span>}</label>
      {children}
      {err[id] && <p className="err" id={`${id}-err`}>{err[id]}</p>}
    </div>
  );
  const common = (id) => ({ id, value: f[id], onChange: set(id), 'aria-invalid': !!err[id], 'aria-describedby': err[id] ? `${id}-err` : undefined });

  return (
    <>
      <PageHead title="Contact us" lead="Request a quotation or ask a question. We reply by email." />
      <section className="section">
        <div className="wrap contact-grid">
          <div className="contact-info">
            <h2>Able International Testing Laboratory</h2>
            <ul className="info">
              <li><Icon name="pin" /><span>{COMPANY.address}</span></li>
              <li><Icon name="mail" /><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></li>
              <li><Icon name="doc" /><span>{COMPANY.web}</span></li>
            </ul>
            {/* TODO(confirm): official contact phone number */}
          </div>

          <form className="form" onSubmit={submit} noValidate>
            {status === 'ok' && <div className="notice ok" role="status">Thank you. Your enquiry has been sent and we will reply by email.</div>}
            {status === 'fail' && <div className="notice fail" role="alert">Your enquiry could not be sent. Try again, or email us at {COMPANY.email}.</div>}
            <div className="row">
              <Field id="name" label="Name" req><input type="text" autoComplete="name" {...common('name')} /></Field>
              <Field id="company" label="Company"><input type="text" autoComplete="organization" {...common('company')} /></Field>
            </div>
            <div className="row">
              <Field id="email" label="Email" req><input type="email" autoComplete="email" {...common('email')} /></Field>
              <Field id="phone" label="Phone"><input type="tel" autoComplete="tel" {...common('phone')} /></Field>
            </div>
            <div className="row">
              <Field id="product" label="Product type" req><input type="text" placeholder="For example, concealed hinge" {...common('product')} /></Field>
              <Field id="standard" label="Standard required">
                <select {...common('standard')}>
                  <option value="">Not sure yet</option>
                  {STANDARDS.map((s) => <option key={s.code} value={s.code}>{s.code}</option>)}
                  <option value="Other">Other</option>
                </select>
              </Field>
            </div>
            <Field id="message" label="Message" req><textarea rows="5" {...common('message')} /></Field>
            <div className="hp" aria-hidden="true"><label>Website<input tabIndex="-1" autoComplete="off" value={f.website} onChange={set('website')} /></label></div>
            <button className="btn btn-amber" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send enquiry'}</button>
          </form>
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
    <>
      <a href="#main" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <Header route={route} />
      <main id="main" tabIndex="-1"><View /></main>
      <Footer />
    </>
  );
}
