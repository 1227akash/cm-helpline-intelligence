# CM Helpline 181 — Grievance Root-Cause Intelligence & Repeat-Complaint Prevention

## Complete List of Features

1. **Dedicated Madhya Pradesh Interactive Geographic Map (`MPInteractiveMap.jsx`)**
   - Separate, standalone MP state silhouette map with 8 key districts (**Bhopal, Indore, Jabalpur, Gwalior, Rewa, Ujjain, Sagar, Satna**).
   - **Glowing District Nodes**: Pulsing halo indicators when "Show All" is active or when a specific district is selected.
   - **Touch, Pinch & Scroll Zoom + Pan**: Supports 2-finger pinch-to-zoom, drag-to-pan, mouse-wheel zoom, and `+` / `-` / `Reset` controls.
   - **Interactive Hover Preventive Impact Card**: Displays district repeat rate, estimated repeat escalations prevented (`-68%`), dual-tone Black & Gray progress bar, root cause, and recommended preventive action.

2. **Real-Time KPI Summary with Minimal Glowing Spline Graphs**
   - 4 live KPI cards (**Repeat Grievances Clustered**, **Projected Repeat Reduction**, **Avg. Issue Detection Time**, **Action Closure Rate**).
   - Each card renders a minimal, fading spline curve with a glowing peak dot behind the metric that dynamically updates in real time on district filtering, search, grievance analysis, and status changes.

3. **Live Bilingual Grievance Analyzer (Hindi + English + Voice Input)**
   - Detects Hindi Devanagari vs. English/Hinglish automatically.
   - Semantic keyword clustering maps incoming complaints to existing root-cause clusters (`RC-101` to `RC-108`) or creates a new localized cluster (`RC-2xx`) with confidence scoring.
   - Inline **Clear / साफ़ करें** button inside the message box and Web Speech API voice input (`hi-IN` / `en-IN`) with safe error/fallback handling.

4. **Real-Time PII Redaction & Security Guardrails**
   - Automatically masks 10-digit mobile numbers (`[PHONE_REDACTED]`), 12-digit IDs (`[ID_REDACTED]`), and email addresses (`[EMAIL_REDACTED]`).
   - Input length capped (`maxLength={1000}`), JSX auto-escaping against XSS, and strict production security headers (`vercel.json`, `public/_headers`).

5. **Preventive Impact Analytics (Before vs. After)**
   - 3D pill-shaped fading **Slate Gray** (`Before`) and **Light Gray** (`After`) progress bars, clearly visible in both Light and Dark modes.

6. **Root-Cause Clusters & Officer Workflow (with Show All Toggle)**
   - 3-column structured breakdown (**Where**, **Problem (Root Cause)**, **Solution (Preventive Action)**) in Bold Black for high readability.
   - **Live Cluster ID Search**: Instant filtering by full ID (`RC-101`) or number (`101`) in the section header.
   - **Interactive 12-Week Complaint Trend (`W1–W12`)**: Lazy-loaded spline chart with hover/touch floating popup per week.
   - Displays 4 clusters by default with a **Show All / Show Less** Liquid Glass button when more than 4 clusters match (hidden when 4 or fewer).
   - 1-click **Copy Brief** for field officers, **Status Lifecycle** (`Recommended` → `In Progress` → `Verified`), and **CSV Export** (`cm-helpline-181-root-cause-report.csv`) with formula-injection protection.

7. **Grievance Category Filter (with Live Counts)**
   - 9 bilingual problem chips (`All problems`, `Drinking water`, `Power & transformers`, `PDS Ration`, `Roads & drainage`, `Streetlights`, `Sanitation`, `Public health`, `Certificates & Revenue`) displaying live issue counts synced to the selected district, auto-resetting to `All problems` when switching districts.

7. **Crystal-Clear Liquid Glass Topbar, Search & Left Navigation Drawer**
   - **Upper-Left 3-Line Menu Button** (rotates 90° smoothly) opening an auto-fit frosted glass side drawer with:
     - Quick section links (**MP District Map**, **Preventive Impact**)
     - Official MP Government links (**MP Govt. Home Page**, **MP e-Services**, **MP Govt. Calendar**, **CM Helpline 181 Portal**)
     - Expandable **Contact Us** section (**Directorate of Public Relations**, Bhopal)
   - Smooth sliding **Liquid Glass Pill Toggles** for **हिंदी / English**, **Dark / Light Mode** (flicker-free GPU-accelerated), and **PII: ON / OFF**.
   - Circular **Search** button opening a live filter bar (by district, department, or cluster ID) and circular **Refresh / Reset** button with smooth 2x (`720°`) spin animation.

8. **Accessibility & Visual Polish**
   - Fixed, non-scrolling large MP Government background emblem (`96vw / 860px`), generous `30px` vertical section spacing, circular `181` brand badge on mobile & desktop, Dark/Light contrast-safe severity badges, semantic `<main>` landmark, `aria-live` regions, keyboard navigation, and `prefers-reduced-motion` support.
