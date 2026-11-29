# CM Helpline 181 — Grievance Root-Cause Intelligence & Repeat-Complaint Prevention

A lightweight, bilingual (Hindi & English) AI analytics layer built for **PromptWars × DevLinkHub (MP Public Service Innovation)** to detect recurring grievance patterns, identify underlying service-delivery root causes, and track preventive interventions.

## Key Features & How They Work

1. **Live Hindi / English Grievance Analyzer**
   - Accepts complaints in Hindi (Devanagari), Hinglish, or English (up to 1,000 chars).
   - Automatically detects language, matches against root-cause clusters, and displays a **Near-Duplicate Match %** similarity score.
   - Updates district repeat counts and KPIs in real time.

2. **Consented Voice-to-Grievance Input**
   - Uses browser-native Web Speech API (`hi-IN` / `en-IN`) only when the user clicks **Voice Input** (consented speech-to-text).

3. **PII Auto-Redaction & Governance Guardrails (`PII: ON / OFF`)**
   - Automatically redacts mobile numbers, 12-digit IDs, and emails (`[PHONE_REDACTED]`, `[ID_REDACTED]`, `[EMAIL_REDACTED]`).
   - Enforces zero automated adverse action against complainants or officers.

4. **MP District Repeat-Complaint Heatmap**
   - Interactive district grid covering 8 Madhya Pradesh districts (Bhopal, Indore, Jabalpur, Gwalior, Rewa, Ujjain, Sagar, Satna).
   - Clicking any district filters KPIs, Before/After graphs, and root-cause clusters in real time.

5. **Early-Warning Spike Alert Banner**
   - Highlights sudden repeat-complaint spikes (e.g., Bhopal Ward 14 `+34%`) and jumps directly to the affected cluster on click.

6. **Preventive Impact Graph (Before vs After)**
   - Visualizes repeat complaints **Before** vs **After** preventive interventions per district/cluster, updating dynamically as statuses change.

7. **Structured Root-Cause Clusters & Officer Feedback Loop**
   - Every cluster clearly separates **Where** (District/Ward/Department), **Problem (Root Cause)**, and **Solution (Preventive Action + Expected Impact)**.
   - Officers can cycle status (`Recommended` → `In Progress` → `Verified`) to update the live **Action Closure Rate** and **Projected Repeat Reduction**.

8. **1-Click Officer Action Brief & CSV Export**
   - **Copy Brief**: Copies a formatted official summary for department officers.
   - **Export CSV**: Downloads the filtered root-cause & intervention report as `cm-helpline-181-root-cause-report.csv`.

9. **Bilingual UI + Light/Dark Frosted Glass Theme**
   - Instant, flicker-free switching between **English / हिंदी** and **Light / Dark** frosted-glass themes.
