# CM Helpline 181 — Grievance Root-Cause Intelligence & Repeat-Complaint Prevention

An AI-powered public grievance intelligence dashboard built for **Madhya Pradesh CM Helpline 181** (*PromptWars × DevLinkHub*). Instead of merely closing individual tickets, it clusters repeat Hindi & English complaints into underlying root causes, maps district-level hotspots across MP, redacts citizen PII automatically, and recommends preventive interventions.

---

## Key Features

- **Dedicated MP Interactive Geographic Map**: Interactive Madhya Pradesh district map with glowing hotspot nodes, 2-finger pinch/scroll zoom & pan, and hover/click Preventive Impact cards.
- **Real-Time KPI Summary + Glowing Spline Graphs**: 4 live metrics with minimal fading spline curves and glowing peak dots that update dynamically on filtering, search, grievance analysis, and status changes.
- **Live Bilingual Grievance Analyzer (Hindi + English + Voice)**: Detects Hindi Devanagari vs. English/Hinglish, clusters complaints semantically, supports Web Speech API voice input, and includes an inline **Clear** button.
- **Automatic PII Redaction & Security**: Masks 10-digit mobile numbers (`[PHONE_REDACTED]`), 12-digit IDs (`[ID_REDACTED]`), and emails (`[EMAIL_REDACTED]`) with `maxLength={1000}` input validation and strict CSP/HSTS headers.
- **Preventive Impact Analytics (Before vs. After)**: 3D pill-shaped fading Slate/Gray progress bars comparing repeat-complaint volume before and after interventions.
- **Root-Cause Clusters & Officer Workflow**: Structured **Where / Problem / Solution** breakdown, **Show All / Show Less** toggle, 1-click **Copy Brief**, **Status Lifecycle** (`Recommended` → `In Progress` → `Verified`), and **CSV Export**.
- **Liquid Glass UI & Left Navigation Drawer**: Crystal-clear Liquid Glass pill toggles (Hindi/English, Dark/Light mode, PII ON/OFF), live Search bar, 2x-spin Reset button, and an upper-left drawer with official MP Government links (`mp.gov.in`, `services.mp.gov.in`, `diary.mp.gov.in`, `cmhelpline.mp.gov.in`) and **Contact Us**.

---

## Tech Stack

- **Frontend**: React 18, Vite 5, Lucide Icons, Lenis Smooth Scroll
- **Testing**: Node.js native test runner (`node --test`)
- **Deployment**: Vercel / Google Cloud Run (`Dockerfile` + `nginx.conf` on port `8080`)

---

## Local Development & Testing

```bash
# Install dependencies
pnpm install

# Start development server
pnpm run dev

# Run unit & verification tests
pnpm test

# Build for production
pnpm run build
```

See [FEATURES.md](./FEATURES.md) for the complete feature breakdown.
