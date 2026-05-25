# TaxFlow — Obsidian Gold Edition

TaxFlow is a high-performance, context-isolated client-side financial ledger and tax reconciliation engine designed specifically for small business owners, contractors, and creators navigating the modern Nigerian fiscal landscape. 

By structurally segregating **Corporate Operating Revenue** from **Personal Lifestyle Finance**, TaxFlow eliminates the risk of comingling funds while actively calculating tax relief allocations and compliance thresholds in real time under the **Nigeria Tax Act (NTA) 2025 Framework**.

---

## ⚡ Core Features & Presentational Architecture

### 1. Dual-Workspace Context Isolation Switcher
* **The Solution:** A high-contrast structural workspace toggle switches the entire application layout between `Business Workspace` and `Personal Workspace`. 
* **The Value:** Databases, category drop-downs, financial metrics, and dashboard summary views adapt instantly based on user intent, creating an intuitive wall between corporate assets and individual finances.

### 2. Intelligent Taxable Base Separation Engine
* **The Solution:** TaxFlow bypasses generic timeline volume tracking to calculate a strict **Taxable Income Base**. 
* **The Value:** The engine automatically filters out non-taxable cash items—such as founder equity injections, bank loans, commercial funding, or personal cash gifts—ensuring that milestone tracking balances reflect only legal taxable liabilities.

### 3. Dynamic ₦800,000 Milestone Notification Toast
* **The Solution:** A non-intrusive, automated notification layout hooks into the taxable income baseline calculations. 
* **The Value:** The moment a workspace crosses the statutory ₦800,000 threshold marker, an elegant gold slide-up alert toast is rendered. To ensure a premium, friction-free user experience, the toast automatically dismisses and destroys its layout presence after exactly 5 seconds.

### 4. Localized NTA 2025 Category Stratification
* **The Business Layer:** Built-in allocation flags for 100% deductible operating expenses (Cloud infrastructure, dev tools, workspace leases), split-apportionment allocations (broadband/power utilities), and claimable partial logistics write-offs.
* **The Personal Layer:** Built-in allocation support for 100% tax-exempt statutory deductions (Pension schemes, NHF, NHIS), life assurance policies, mortgage interest, and the newly legislated residential rent relief allowance (dynamically computing the statutory 20% relief split capped at ₦500,000 per annum).

### 5. Context-Switched Asset Allocation Charts
* **The Solution:** Responsive vector-based SVG doughnut diagrams change colors and labels depending on the active workspace layout.
* **The Value:** Shows real-time, isolated percentage distributions of inflows vs. outflows, allowing users to analyze spending and revenue categories instantly without dashboard clutter.

### 6. One-Click Native Excel (.XLSX) Audit Exporter
* **The Solution:** Client-side integration using the high-performance **SheetJS** assembly library.
* **The Value:** Generates real, formula-ready binary Excel workbooks instantly inside the browser. It lists full transaction lines chronologically across both workspaces and appends a perfectly aligned **Tax Compliance Reconciliation Summary Block** at the bottom, eliminating broken character bugs (`â‚¦`) and formatting rows for seamless accountant handoffs.

---

## 🛠️ Tech Stack & Engineering Philosophy

TaxFlow is engineered under a strict **Vanilla Performance Philosophy** to guarantee zero-latency execution, making it highly responsive even on low-bandwidth connections or older hardware.

* **Frontend Layout:** Semantic HTML5 elements layered with advanced CSS3 Custom Variables (`:root`) and high-gloss flexbox/grid layout systems.
* **Vector Graphics:** Dynamically manipulated inline Scalable Vector Graphics (SVG) with script-controlled stroke parameters.
* **Application Logic:** Pure Vanilla ECMAScript 6+ Javascript utilizing data filtering methods (`.filter()`, `.reduce()`, `.unshift()`, and `.some()`).
* **Storage Registry:** Real-time client-side synchronization mapping structured JSON data strings into the browser's persistent `localStorage` cache.
* **Export Assembly:** Native worksheet parsing handled through SheetJS (`xlsx.full.min.js`).

---

## 📁 Repository Structure

```text
├── index.html      # Application structure, entry forms, navigation, and SVG definitions
├── style.css       # Obsidian Gold design theme, interactive views, and animations
└── app.js          # Tax calculation engine, state routing, and SheetJS exporter