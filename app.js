// 1. DATA CONTEXT MATRIX & PERSISTENCE REGISTER
const categoryDropdowns = {
  BUSINESS: {
    INFLOW: `<option value="" disabled selected>Select Taxable Source...</option>
             <option value="Product Sales / Revenue">Operating Revenue (Product Sales)</option>
             <option value="Service Fee / Revenue">Operating Revenue (Services Rendered)</option>
             <option value="Contract Retainer">Operating Revenue (Retainer Fees)</option>
             <option value="Capital Injection / Non-Taxable">Non-Taxable Capital (Equity/Founder Investment)</option>
             <option value="Business Loan Inflow">Non-Taxable Capital (Bank/Commercial Loans)</option>`,
    OUTFLOW: `<option value="" disabled selected>Select Deductibility Target...</option>
              <option value="Cloud & Hosting">Cloud Infrastructure & Hosting (AWS, Vercel) [100% Deductible]</option>
              <option value="SaaS & Dev Tools">SaaS & Software Subscriptions (GitHub, Cursor) [100% Deductible]</option>
              <option value="Office Workspace Rent">Commercial Office Space & Coworking Rent [100% Deductible]</option>
              <option value="Broadband & Utilities">Broadband Internet & Power Utilities [Semi-Taxable Apportionment]</option>
              <option value="Logistics & Transport">Business Logistics & Domestic Transit (Bolt, Courier) [Partial Claim]</option>
              <option value="Contractor Fees">Contractor & Freelance Software Payroll [100% Deductible Expense]</option>`
  },
  PERSONAL: {
    INFLOW: `<option value="" disabled selected>Select Income Type...</option>
             <option value="Salary / External Wage">Taxable Personal Income (Primary Salary/Wages)</option>
             <option value="Gifts / Personal Savings">Non-Taxable Inflow (Personal Savings / Capital Gifts)</option>`,
    OUTFLOW: `<option value="" disabled selected>Select Personal Destination...</option>
              <option value="Statutory Contributions">Mandatory Contributions (Pension, NHF, NHIS) [100% Tax Exempt]</option>
              <option value="Life Assurance Premium">Life Insurance Premium / Deferred Annuity [100% Claimable Relief]</option>
              <option value="Mortgage Interest">Owner-Occupied Mortgage Interest [100% Claimable Relief]</option>
              <option value="Rent Relief Allocation">Residential Rent Payment [20% Tax Relief / Capped at ₦500k]</option>
              <option value="Groceries & Food">Groceries & Household Feeding [Non-Deductible]</option>
              <option value="Dining Out & Socials">Entertainment & Personal Dining [Non-Deductible]</option>
              <option value="Apparel & Shopping">Apparel, Gadgets & Personal Retail [Non-Deductible]</option>`
  }
};

let database = JSON.parse(localStorage.getItem('taxflow_db')) || [];
let activeScope = "BUSINESS";
let toastTimer, milestoneNotificationTriggered = false;

const sumField = (arr, flow) => arr.filter(r => r.flowType === flow).reduce((s, r) => s + r.amount, 0);
const sortDB = () => database.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

// 2. VIEW CORE CONTROLLER & NAVIGATION ROUTER
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn, .app-view').forEach(el => el.classList.remove('active'));
    btn.classList.add('active');
    const target = btn.getAttribute('data-target');
    document.getElementById(target).classList.add('active');
    
    if (target === 'view-dashboard') { calculateMetrics(); renderContextLedger(); }
    if (target === 'view-transactions') renderFullTransactionAudit();
    if (target === 'view-accounts') renderAccountsBreakdown();
  });
});

function switchMainWorkspace(targetScope) {
  activeScope = targetScope;
  const isBiz = activeScope === 'BUSINESS';
  document.getElementById('mainToggleBiz').className = `toggle-tab ${isBiz ? 'active-biz' : ''}`;
  document.getElementById('mainTogglePers').className = `toggle-tab ${!isBiz ? 'active-pers' : ''}`;
  document.getElementById('currentWorkspaceTitle').textContent = isBiz ? "💼 Business Account" : "👤 Personal Account";
  calculateMetrics(); 
  renderContextLedger();
}

function updateCategoryDropdown() {
  document.getElementById('category').innerHTML = categoryDropdowns[activeScope][document.getElementById('txFlowType').value];
}

// 3. TOAST ALERT & METRICS CALCULATION ENGINE
function triggerThresholdToastNotification() {
  const toast = document.getElementById('toastNotification');
  clearTimeout(toastTimer);
  toast.className = "toast-visible-frame";
  toastTimer = setTimeout(() => toast.className = "toast-hidden-frame", 5000);
}

function calculateMetrics() {
  const scopeData = database.filter(r => r.workspace === activeScope);
  const inflows = sumField(scopeData, 'INFLOW');
  const outflows = sumField(scopeData, 'OUTFLOW');

  document.getElementById('portfolioBalance').textContent = `₦${(inflows - outflows).toLocaleString(undefined, {minimumFractionDigits: 2})}`;
  document.getElementById('totalInflows').textContent = `₦${inflows.toLocaleString(undefined, {minimumFractionDigits: 2})}`;
  document.getElementById('totalOutflows').textContent = `₦${outflows.toLocaleString(undefined, {minimumFractionDigits: 2})}`;
  document.getElementById('recordCount').textContent = scopeData.length;

  // Taxable Base Calculation Block
  const grossTaxable = scopeData.filter(r => r.flowType === 'INFLOW' && !['Non-Taxable', 'Gifts', 'Loan Inflow'].some(k => r.category.includes(k))).reduce((s, r) => s + r.amount, 0);
  document.getElementById('taxableIncomeLabel').textContent = `Taxable Income Base: ₦${grossTaxable.toLocaleString(undefined, {minimumFractionDigits: 2})}`;

  const alertLabel = document.getElementById('taxThresholdAlert');
  if (grossTaxable >= 800000) {
    if (!milestoneNotificationTriggered) { triggerThresholdToastNotification(); milestoneNotificationTriggered = true; }
    alertLabel.innerHTML = `🔔 <span style="color: var(--gold-primary);">Notification:</span> Threshold milestone limit reached.`;
    alertLabel.style.color = "var(--gold-primary)";
  } else {
    milestoneNotificationTriggered = false;
    alertLabel.textContent = `Status: ₦${(800000 - grossTaxable).toLocaleString(undefined, {maximumFractionDigits: 2})} remaining until ₦800,000 baseline`;
    alertLabel.style.color = "var(--text-muted)";
  }

  // Segment Rendering Matrix Graph
  const tc = 440, combined = inflows + outflows;
  const inCircle = document.getElementById('donutInflowSeg'), outCircle = document.getElementById('donutOutflowSeg');
  
  document.getElementById('chartPanelTitle').textContent = activeScope === 'BUSINESS' ? "Business Asset Matrix" : "Personal Asset Matrix";
  inCircle.setAttribute('stroke', activeScope === 'BUSINESS' ? 'var(--gold-primary)' : 'var(--personal-green)');
  outCircle.setAttribute('stroke', activeScope === 'BUSINESS' ? 'var(--business-cyan)' : '#64748b');

  if (combined === 0) {
    inCircle.setAttribute('stroke-dasharray', `0 ${tc}`); outCircle.setAttribute('stroke-dasharray', `0 ${tc}`);
    document.getElementById('donutLegendContainer').innerHTML = `<div class="legend-line">Inflows: 0%</div><div class="legend-line">Outflows: 0%</div>`;
    return;
  }
  inCircle.setAttribute('stroke-dasharray', `${(inflows/combined)*tc} ${tc}`);
  outCircle.setAttribute('stroke-dasharray', `${(outflows/combined)*tc} ${tc}`);
  outCircle.setAttribute('stroke-dashoffset', `-${(inflows/combined)*tc}`);
  document.getElementById('donutLegendContainer').innerHTML = `
    <div class="legend-line"><span class="dot ${activeScope === 'BUSINESS'?'gold':'green'}"></span> Inflows: ${((inflows/combined)*100).toFixed(0)}%</div>
    <div class="legend-line"><span class="dot ${activeScope === 'BUSINESS'?'cyan':'gray'}"></span> Outflows: ${((outflows/combined)*100).toFixed(0)}%</div>`;
}

// 4. LEDGER SCREEN PIPELINES
function renderContextLedger(filter = '') {
  const body = document.getElementById('ledgerBody'); body.innerHTML = '';
  database.filter(r => r.workspace === activeScope && r.description.toLowerCase().includes(filter.toLowerCase().trim())).forEach(r => {
    const row = document.createElement('tr');
    row.innerHTML = `<td>${r.description}</td><td><span class="badge ${r.workspace === 'BUSINESS'?'badge-biz':'badge-pers'}">${r.flowType}</span></td><td style="color:var(--text-muted);">${r.category}</td><td style="text-align:right; font-weight:600; color:${r.flowType==='INFLOW'?'#48bb78':'#e3e3e6'}">${r.flowType==='INFLOW'?'+':'-'}₦${r.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>`;
    body.appendChild(row);
  });
}

function renderFullTransactionAudit(filter = '') {
  const body = document.getElementById('fullTxTableBody'); body.innerHTML = '';
  const clean = filter.toLowerCase().trim();
  database.filter(r => r.description.toLowerCase().includes(clean) || r.category.toLowerCase().includes(clean)).forEach(r => {
    const row = document.createElement('tr');
    row.innerHTML = `<td style="color:var(--text-muted); font-size:0.8rem;">${r.timestamp}</td><td>${r.description}</td><td><span class="badge ${r.workspace==='BUSINESS'?'badge-biz':'badge-pers'}">${r.workspace}</span></td><td style="color:var(--text-muted); font-size:0.8rem;">${r.flowType}</td><td>${r.category}</td><td style="text-align:right; font-weight:600;">₦${r.amount.toLocaleString(undefined, {minimumFractionDigits:2})}</td><td style="text-align:center;"><button class="delete-btn" onclick="deleteRecord('${r.id}')">Drop</button></td>`;
    body.appendChild(row);
  });
}

function renderAccountsBreakdown() {
  const bData = database.filter(r => r.workspace === 'BUSINESS'), pData = database.filter(r => r.workspace === 'PERSONAL');
  document.getElementById('accountCardBiz').textContent = `₦${(sumField(bData, 'INFLOW') - sumField(bData, 'OUTFLOW')).toLocaleString(undefined, {minimumFractionDigits: 2})}`;
  document.getElementById('accountCardPers').textContent = `₦${(sumField(pData, 'INFLOW') - sumField(pData, 'OUTFLOW')).toLocaleString(undefined, {minimumFractionDigits: 2})}`;
}

function deleteRecord(id) {
  database = database.filter(r => r.id !== id);
  localStorage.setItem('taxflow_db', JSON.stringify(database));
  renderFullTransactionAudit(document.getElementById('fullTxSearch').value);
  calculateMetrics();
}

function purgeSystemCache() {
  if (confirm("Clear local application records?")) { localStorage.removeItem('taxflow_db'); database = []; window.location.reload(); }
}

// 5. DATA WORKBOOK STRUCTURAL EXPORTER (SHEETJS ENGINE)
function exportTaxStratifiedCSV() {
  const wb = XLSX.utils.book_new(), sheetData = [["Timestamp", "Account Scope", "Flow Type", "Description", "Category Classification", "Amount (NGN)"]];
  let gBizRev = 0, gPersWage = 0, nTaxIn = 0, bFullDed = 0, bSemi = 0, bPart = 0, pStat = 0, pRelief = 0, pRent = 0, pNon = 0;

  database.forEach(r => {
    sheetData.push([r.timestamp, r.workspace, r.flowType, r.description, r.category, r.amount]);
    if (r.flowType === 'INFLOW') {
      if (['Non-Taxable', 'Gifts', 'Loan Inflow'].some(k => r.category.includes(k))) nTaxIn += r.amount;
      else if (r.workspace === 'PERSONAL') gPersWage += r.amount;
      else gBizRev += r.amount;
    } else {
      if (r.workspace === 'BUSINESS') {
        if (r.category.includes('100% Deductible') || r.category.includes('Contractor Fees')) bFullDed += r.amount;
        else if (r.category.includes('Semi-Taxable')) bSemi += r.amount;
        else bPart += r.amount;
      } else {
        if (r.category.includes('Statutory')) pStat += r.amount;
        else if (['Life Assurance', 'Mortgage'].some(k => r.category.includes(k))) pRelief += r.amount;
        else if (r.category.includes('Rent Relief')) { let ref = r.amount * 0.2; if (ref > 500000) ref = 500000; pRent += ref; pNon += (r.amount - ref); }
        else pNon += r.amount;
      }
    }
  });

  sheetData.push([], ["==================================================", "", "", "", "", "========================="], ["TAX COMPLIANCE RECONCILIATION SUMMARY BLOCK (NGN)", "", "", "", "", ""], ["==================================================", "", "", "", "", "========================="],
    ["Gross Taxable Business Revenue (Sales & Retainers)", "", "", "", "", gBizRev], ["Taxable Personal Income Base (Wages & Salaries)", "", "", "", "", gPersWage], ["Non-Taxable Capital Inflows (Equity / Loans)", "", "", "", "", nTaxIn], ["--------------------------------------------------", "", "", "", "", "-------------------------"],
    ["[BIZ] Fully Deductible Core Operating Expenses", "", "", "", "", -bFullDed], ["[BIZ] Semi-Taxable Utilities Apportionment", "", "", "", "", -bSemi], ["[BIZ] Claimable Partial Deductions (Logistics)", "", "", "", "", -bPart], ["--------------------------------------------------", "", "", "", "", "-------------------------"],
    ["[PERS] 100% Tax-Exempt Statutory Contributions", "", "", "", "", -pStat], ["[PERS] 100% Claimable Financial Reliefs", "", "", "", "", -pRelief], ["[PERS] Claimable Residential Rent Relief Allocation", "", "", "", "", -pRent], ["[PERS] Non-Deductible Personal Lifestyle Costs", "", "", "", "", -pNon], ["==================================================", "", "", "", "", "========================="]
  );

  const ws = XLSX.utils.aoa_to_sheet(sheetData);
  ws['!cols'] = [{ wch: 22 }, { wch: 15 }, { wch: 12 }, { wch: 25 }, { wch: 65 }, { wch: 22 }];
  XLSX.utils.book_append_sheet(wb, ws, "TaxFlow Audit Report");
  XLSX.writeFile(wb, `TaxFlow_Compliance_Audit_Report_${new Date().getFullYear()}.xlsx`);
}

// 6. DOM INTERACTIVE LISTENERS & BOOTSTRAP INITIALIZATION
document.getElementById('ledgerSearch').addEventListener('input', (e) => renderContextLedger(e.target.value));
document.getElementById('fullTxSearch').addEventListener('input', (e) => renderFullTransactionAudit(e.target.value));

document.getElementById('openModalBtn').addEventListener('click', () => {
  document.getElementById('modalOverlay').classList.add('active');
  document.getElementById('txDate').value = `${new Date().getFullYear()}-${String(new Date().getMonth()+1).padStart(2,'0')}-${String(new Date().getDate()).padStart(2,'0')}`;
  updateCategoryDropdown();
});

document.getElementById('closeModalBtn').addEventListener('click', () => document.getElementById('modalOverlay').classList.remove('active'));

document.getElementById('expenseForm').addEventListener('submit', (e) => {
  e.preventDefault();
  database.unshift({
    id: `tx-${Math.random().toString(36).substring(2, 7)}`, timestamp: document.getElementById('txDate').value, workspace: activeScope,
    flowType: document.getElementById('txFlowType').value, description: document.getElementById('description').value.trim(),
    amount: parseFloat(document.getElementById('amount').value), category: document.getElementById('category').value
  });
  sortDB(); localStorage.setItem('taxflow_db', JSON.stringify(database));
  calculateMetrics(); renderContextLedger();
  document.getElementById('modalOverlay').classList.remove('active'); e.target.reset();
});

sortDB(); calculateMetrics(); renderContextLedger(); updateCategoryDropdown();