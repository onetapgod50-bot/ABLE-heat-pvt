# Able ITL – Marketing Website

React + Vite public marketing site for Able International Testing Laboratory.
Pages: Home, About, Testing Services, Standards (searchable), Industries, FAQ, Contact (enquiry form).
No login or admin features (public site only).

## Run
npm install
npm run dev      # http://localhost:3000
npm run build

## Enquiry form
Set `VITE_ENQUIRY_ENDPOINT` (see `.env.example`) to POST JSON to your Node.js/PostgreSQL/MySQL endpoint.
Without it, the form opens a pre-filled email to info@able-itl.com.

## To confirm before publishing (marked TODO in src/App.jsx)
Able Heat Engineering description, lab photos/equipment, accreditations, founder bio, phone number,
clause references for each standard (src/data.js), door and window hardware focus.
