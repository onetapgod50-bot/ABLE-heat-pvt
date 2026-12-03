export const COMPANY = {
  name: 'ABLE International Testing Laboratory',
  short: 'ABLE ITL',
  tagline: 'Testing · Research · Performance',
  parent: 'A Unit of Able Heat Engineering India Pvt. Ltd.',
  web: 'www.able-itl.com',
  email: 'info@able-itl.com',
  address: 'Porur, Chennai – 600116, Tamil Nadu, India',
  founder: 'Raja Prakash',
};

export const NAV = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'services', label: 'Services' },
  { id: 'standards', label: 'Standards' },
  { id: 'industries', label: 'Industries' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: 'Contact' },
];

export const SERVICES = [
  {
    id: 'cyclic',
    title: 'Cyclic Endurance Testing',
    short: 'Repeated opening, closing and operation of a product for the number of cycles a standard or customer specification requires.',
    points: ['Cycle counts set by the applicable standard or your specification', 'Continuous running with logged cycle counts', 'Inspection at agreed intervals'],
  },
  {
    id: 'mechanical',
    title: 'Mechanical Durability Testing',
    short: 'Checks how hardware holds up mechanically under repeated use, so wear, loosening and failure show up before your customers find them.',
    points: ['Wear, play and deformation checks', 'Before-and-after comparison of the sample', 'Pass or fail judged against the clause you choose'],
  },
  {
    id: 'operational',
    title: 'Operational Performance Testing',
    short: 'Confirms the product still works the way it should (operating force, locking, smooth movement) after and during endurance cycles.',
    points: ['Function checked throughout the test', 'Operation compared with the untested condition', 'Findings written up for your quality file'],
  },
  {
    id: 'robotic',
    title: 'Robotic-Assisted Testing',
    short: 'Robotic actuation repeats the same motion the same way, every cycle, which keeps results consistent and repeatable.',
    points: ['Consistent, repeatable actuation', 'Suited to long, high-cycle runs', 'Less variation between one sample and the next'],
  },
  {
    id: 'evaluation',
    title: 'Performance Evaluation',
    short: 'A clear evaluation of how your product performed, so design, quality and sales teams can act on the result.',
    points: ['Results summarised against the standard', 'Useful for design changes and supplier checks', 'Supports export and tender documentation'],
  },
];

// Only the standard designations supplied in the company content.
// Clause references were not included in the supplied document; add them in `clauses` when available.
export const STANDARDS = [
  { code: 'BS EN 1191', clauses: '' },
  { code: 'BS EN 13126-4', clauses: '' },
  { code: 'BS EN 13126-7', clauses: '' },
  { code: 'BS EN 12046-1', clauses: '' },
  { code: 'ISO 9379', clauses: '' },
  { code: 'AS/NZS 4420.1', clauses: '' },
  { code: 'EN 1935', clauses: '' },
  { code: 'BS EN 13126-15', clauses: '' },
  { code: 'BS EN 13126-6', clauses: '' },
  { code: 'BS EN 13126-3', clauses: '' },
  { code: 'BS EN 13126-2', clauses: '' },
];

export const INDUSTRIES = [
  { title: 'Window and door hardware', text: 'Hardware that opens, closes and locks thousands of times over its life.' },
  { title: 'Hinges', text: 'Endurance of pivots, bearings and fixings under repeated swing.' },
  { title: 'Handles', text: 'Repeated operation of handles and their return action.' },
  { title: 'Locking systems', text: 'Locking and unlocking cycles, and how the mechanism holds up.' },
  { title: 'Stays', text: 'Friction and restraint stays that must hold position cycle after cycle.' },
  { title: 'Building hardware manufacturers', text: 'Proof of durability for products you make and sell.' },
  { title: 'Designers', text: 'Real cycle data to confirm or revise a design.' },
  { title: 'Exporters', text: 'Test evidence against the standard your destination market asks for.' },
  { title: 'Quality teams', text: 'Independent results to support incoming and batch checks.' },
];

export const PROCESS = [
  { title: 'Send your enquiry', text: 'Tell us the product, the standard you need and any specification.' },
  { title: 'Receive a quotation', text: 'We confirm the scope, sample needs and duration.' },
  { title: 'Submit samples', text: 'Send the samples to our Porur laboratory.' },
  { title: 'Testing', text: 'Your product is cycled and checked as agreed.' },
  { title: 'Report', text: 'You receive the results against the chosen standard.' },
];

export const FAQS = [
  { q: 'What is endurance testing?', a: 'Endurance testing operates a product repeatedly, the way it will be used in service, to see whether it still works and stays sound after the required number of cycles. For door and window hardware that usually means opening, closing, locking and unlocking over and over.' },
  { q: 'What is robotic-assisted testing?', a: 'Instead of relying on a fixed mechanical rig alone, robotic actuation operates the product with a repeatable motion. That keeps each cycle consistent, which helps when you compare samples or run very long tests.' },
  { q: 'Which standards can you test to?', a: 'The standards we currently list are BS EN 1191, BS EN 13126 (parts 2, 3, 4, 6, 7 and 15), BS EN 12046-1, ISO 9379, AS/NZS 4420.1 and EN 1935. See the Standards page, or ask us if yours is not listed.' },
  { q: 'How do I submit samples?', a: 'Send an enquiry first with your product type and the standard you need. We will confirm how many samples are required and where to send them to our laboratory in Porur, Chennai.' },
  { q: 'How long does a test take?', a: 'It depends on the standard, the number of cycles required and the product. Endurance tests run for many cycles, so we confirm the expected duration in your quotation.' },
  { q: 'Can I get a quotation?', a: 'Yes. Use the enquiry form on the Contact page and include your product type and required standard. We will reply by email.' },
];

export const ENQUIRY_SCHEMA = {
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  limits: {
    nameMin: 1,
    nameMax: 120,
    companyMax: 160,
    emailMin: 5,
    emailMax: 160,
    phoneMax: 40,
    productMin: 1,
    productMax: 160,
    standardMax: 60,
    messageMin: 1,
    messageMax: 2000,
  },
  statuses: ['new', 'quoted', 'closed'],
};

