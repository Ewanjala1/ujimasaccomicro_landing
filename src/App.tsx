import React, { useState } from "react";
import { 
  Building2, 
  Smartphone, 
  BadgeAlert, 
  Layers, 
  TrendingUp, 
  ShieldCheck, 
  Scale, 
  Terminal, 
  Compass, 
  FileText,
  Activity,
  History,
  ShieldAlert,
  HelpCircle,
  FolderLock
} from "lucide-react";
import CreditScorer from "./components/CreditScorer";
import UssdSimulator from "./components/UssdSimulator";
import BiasAuditor from "./components/BiasAuditor";
import { ApplicantProfile } from "./types";

const INCIPIENT_PROFILES: ApplicantProfile[] = [
  {
    id: "app-101",
    name: "Amara Ndiaye",
    occupation: "Matooke Retailer",
    location: "Kakamega Market",
    gender: "Female",
    dependentsUnderFive: 1,
    hasChamaHistory: true,
    chamaContributionLog: "12 units continuous monthly deposits recorded at Busia Block Chanamas",
    monthlyAverageRevenue: 28000,
    savingBalance: 12500,
    phone: "0711122233"
  },
  {
    id: "app-102",
    name: "Mateo Quispe",
    occupation: "Shea Seed Collector",
    location: "Busia Border Zone",
    gender: "Female",
    dependentsUnderFive: 3,
    hasChamaHistory: true,
    chamaContributionLog: "Irregular contributions over 3 seasonal harvest peaks",
    monthlyAverageRevenue: 19000,
    savingBalance: 4500,
    phone: "0722233344"
  },
  {
    id: "app-103",
    name: "Chandra Wijaya",
    occupation: "Boda-Boda Logistics Handler",
    location: "Cusco Sector Buffer",
    gender: "Male",
    dependentsUnderFive: 0,
    hasChamaHistory: false,
    chamaContributionLog: "Zero records verified in local central registry",
    monthlyAverageRevenue: 42000,
    savingBalance: 8200,
    phone: "0733344455"
  }
];

const INCIPIENT_LOANS = [
  {
    id: "loan-501",
    applicantId: "app-101",
    applicantName: "Amara Ndiaye",
    applicantOccupation: "Matooke Retailer",
    requestedAmount: 25000,
    templateName: "Template Alpha: Dual-Peak Matooke Structural Schedule",
    prideScore: 82,
    status: "auto_approved" as const,
    dateApplied: "2026-06-04 14:15"
  }
];

type SaccoTab = "credit-scorer" | "ussd-simulator" | "bias-auditing" | "dossier-review";

export default function App() {
  const [profiles, setProfiles] = useState<ApplicantProfile[]>(INCIPIENT_PROFILES);
  const [filedLoans, setFiledLoans] = useState<any[]>(INCIPIENT_LOANS);
  const [activeTab, setActiveTab] = useState<SaccoTab>("credit-scorer");
  const [governanceAlert, setGovernanceAlert] = useState<string | null>(
    "Regulatory Notice: SASRA Guidelines active. All scoring models are evaluated via TRACK counterfactual guidelines, ensuring absolute consumer data protection."
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased text-left selection:bg-brand-500 selection:text-slate-950">
      
      {/* Dynamic Sacco Governance Alert Banner */}
      {governanceAlert && (
        <div id="top-sacco-banner" className="bg-amber-50 border-b border-amber-200 py-2.5 px-4 text-xs font-mono text-amber-800 animate-fade-in">
          <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{governanceAlert}</span>
            </div>
            <button 
              id="btn-dismiss-governance-banner"
              onClick={() => setGovernanceAlert(null)} 
              className="text-amber-800 hover:text-amber-950 ml-2 font-sans transition py-0.5 px-2 bg-amber-100 border border-amber-200 rounded text-[10px] cursor-pointer"
            >
              Acknowledge
            </button>
          </div>
        </div>
      )}

      {/* Main Structural Header */}
      <header className="border-b border-slate-200 bg-white shadow-xs">
        <div className="max-w-7xl mx-auto px-4 py-6 md:py-8 flex flex-col md:flex-row md:justify-between md:items-center gap-6">
          <div className="space-y-1.5 text-left">
            <div className="flex items-center space-x-2 text-brand-650 font-mono text-xs font-bold uppercase tracking-wider">
              <Building2 className="w-4 h-4" />
              <span>Ujima Savings and Credit Co-operative Society (SASRA Registered)</span>
            </div>
            <h1 className="font-display font-medium text-2xl md:text-3xl text-slate-900 tracking-tight">
              Ujima SACCO Micro-Lending Console
            </h1>
            <p className="text-xs md:text-sm text-slate-600 max-w-4xl leading-relaxed">
              Consolidated micro-credit modeling platform utilizing alternative financial assets, seasonal crop harvest calendars, and automated bias-auditing diagnostics to optimize credit access for informal market traders.
            </p>
          </div>

          {/* Real-time telemetry indicators */}
          <div className="flex items-center space-x-2.5 text-[10px] font-mono shrink-0">
            <div className="bg-slate-100 border border-slate-200/80 py-1.5 px-3 rounded-lg flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 pointer-events-none"></span>
              <span className="text-slate-600">PRIDE_SCORER: LOCKED</span>
            </div>
            <div className="bg-slate-100 border border-slate-200/80 py-1.5 px-3 rounded-lg flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 pointer-events-none"></span>
              <span className="text-slate-600">AWS_CAPETOWN_CLOUD: COMPLIANT</span>
            </div>
          </div>
        </div>
      </header>

      {/* Tab Switcher Navigation Section */}
      <section className="bg-slate-100/60 border-b border-slate-200 py-3.5 px-4 text-left">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center gap-4">
          
          <div className="flex flex-wrap sm:flex-nowrap gap-2 bg-slate-200/50 border border-slate-200 p-1.5 rounded-xl w-full sm:w-auto">
            <button
              id="btn-tab-credit-scorer"
              onClick={() => setActiveTab("credit-scorer")}
              className={`flex-1 sm:flex-initial py-2 px-3.5 rounded-lg text-xs font-semibold font-display transition duration-150 flex items-center justify-center space-x-2 cursor-pointer ${
                activeTab === "credit-scorer"
                  ? "bg-brand-500 text-slate-950 shadow font-bold"
                  : "text-slate-650 hover:text-slate-950 hover:bg-slate-300/40"
              }`}
            >
              <Scale className="w-3.5 h-3.5 shrink-0" />
              <span>Ethical Credit Scorer</span>
            </button>

            <button
              id="btn-tab-ussd-simulator"
              onClick={() => setActiveTab("ussd-simulator")}
              className={`flex-1 sm:flex-initial py-2 px-3.5 rounded-lg text-xs font-semibold font-display transition duration-150 flex items-center justify-center space-x-2 cursor-pointer ${
                activeTab === "ussd-simulator"
                  ? "bg-brand-500 text-slate-950 shadow font-bold"
                  : "text-slate-650 hover:text-slate-950 hover:bg-slate-300/40"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span>Low-Tech USSD Dialer</span>
            </button>

            <button
              id="btn-tab-bias-auditing"
              onClick={() => setActiveTab("bias-auditing")}
              className={`flex-1 sm:flex-initial py-2 px-3.5 rounded-lg text-xs font-semibold font-display transition duration-150 flex items-center justify-center space-x-2 cursor-pointer ${
                activeTab === "bias-auditing"
                  ? "bg-brand-500 text-slate-950 shadow font-bold"
                  : "text-slate-650 hover:text-slate-950 hover:bg-slate-300/40"
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span>Regulatory Bias Auditor</span>
            </button>

            <button
              id="btn-tab-dossier-review"
              onClick={() => setActiveTab("dossier-review")}
              className={`flex-1 sm:flex-initial py-2 px-3.5 rounded-lg text-xs font-semibold font-display transition duration-150 flex items-center justify-center space-x-2 cursor-pointer ${
                activeTab === "dossier-review"
                  ? "bg-brand-500 text-slate-950 shadow font-bold"
                  : "text-slate-650 hover:text-slate-950 hover:bg-slate-300/40"
              }`}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>Ethical Dossier Review</span>
            </button>
          </div>

          <div className="text-[11px] font-mono text-slate-500 flex items-center space-x-1.5">
            <Terminal className="w-3.5 h-3.5 text-brand-600 shrink-0" />
            <span>UTC TICK TIMESTAMP: {new Date().toISOString().substring(11, 19)}</span>
          </div>
        </div>
      </section>

      {/* Main Container Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        
        {/* Render Tab 1 */}
        {activeTab === "credit-scorer" && (
          <div className="space-y-4">
            <div className="bg-brand-50 border border-brand-100 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-left">
              <div className="space-y-0.5 text-slate-700 text-xs">
                <span className="font-semibold text-slate-900 uppercase block font-mono text-[9px] tracking-wider">Pride Scorer Engine</span>
                Simulates evaluation vectors combining Alternative Data assets (Chama contributions) with dynamically calculated harvest schedules.
              </div>
              <div className="text-[10px] bg-white px-2.5 py-1.5 rounded border border-brand-200 text-brand-700 font-bold font-mono">
                MODEL: GEMINI-3.5-FLASH
              </div>
            </div>
            <CreditScorer 
              profiles={profiles} 
              setProfiles={setProfiles} 
              filedLoans={filedLoans} 
              setFiledLoans={setFiledLoans} 
            />
          </div>
        )}

        {/* Render Tab 2 */}
        {activeTab === "ussd-simulator" && (
          <div className="space-y-4">
            <div className="bg-brand-50 border border-brand-100 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-left">
              <div className="space-y-0.5 text-slate-700 text-xs text-left">
                <span className="font-semibold text-slate-900 uppercase block font-mono text-[9px] tracking-wider">SMS / USSD Portal Dialer Terminal</span>
                Simulates real-world non-smartphone USSD queries used by market traders to query contribution ledgers, run advisory lines, or declare debt stress.
              </div>
              <div className="text-[10px] bg-white px-2.5 py-1.5 rounded border border-brand-200 text-brand-700 font-bold font-mono">
                TELECOM CHANNEL: INTEGRATED
              </div>
            </div>
            <UssdSimulator 
              profiles={profiles} 
              setProfiles={setProfiles} 
              filedLoans={filedLoans} 
              setFiledLoans={setFiledLoans} 
            />
          </div>
        )}

        {/* Render Tab 3 */}
        {activeTab === "bias-auditing" && (
          <div className="space-y-4">
            <div className="bg-brand-50 border border-brand-100 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-left">
              <div className="space-y-0.5 text-slate-700 text-xs text-left">
                <span className="font-semibold text-slate-900 uppercase block font-mono text-[9px] tracking-wider">Algorithmic Bias Diagnostics Dashboard</span>
                Live statistical reviews highlighting inclusion gains under multi-agent credit structures compared to historical payroll metrics.
              </div>
              <div className="text-[10px] bg-white px-2.5 py-1.5 rounded border border-brand-200 text-brand-700 font-bold font-mono">
                AUDITING STATUS: PASS
              </div>
            </div>
            <BiasAuditor />
          </div>
        )}

        {/* Render Tab 4 */}
        {activeTab === "dossier-review" && (
          <div className="space-y-6 max-w-4xl mx-auto text-left animate-fade-in">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center space-x-3 text-slate-900">
                <FolderLock className="w-5 h-5 text-brand-600" />
                <h3 className="font-display font-semibold text-base">Board-Ready Strategy Briefing</h3>
              </div>
              
              <div className="text-xs text-slate-605 space-y-4 leading-relaxed font-sans">
                <p>
                  To: Sacco Societies Regulatory Authority (SASRA) Operations Review Division
                </p>
                <p>
                  Ujima SACCO's historical algorithmic evaluation framework displayed systemic limitations: denial metrics reached an acute 68% for microholder market traders, compared to a baseline of 22% for formal position profiles. This exclusion locked out viable cooperative traders on the basis of arbitrary payroll-frequency requirements that conflict with seasonal informal cash velocities.
                </p>
                <p>
                  To mitigate this systemic discrepancy and ground micro-credit pricing in East African realities, our system deploys the <strong>PRIDE multi-agent architecture</strong> (Scout, Guardian, and Hunter). Instead of relying on rigid banking timelines, our models incorporate seasonal harvest patterns directly into micro-credit processing. 
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm">
              <h4 className="font-display font-medium text-slate-900 text-sm uppercase tracking-wide flex items-center space-x-2">
                <Scale className="w-4 h-4 text-brand-600" />
                <span>SAVANNAH &amp; ETHOS Framework Governance Stack</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm">
                  <h5 className="text-[10px] font-mono text-brand-700 uppercase tracking-widest font-bold">1. AIM Bias Diagnostics</h5>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Overrules legacy errors categorizing all informal work under general tags. Disaggregates specific trade types to track quarterly volume aggregates independently.
                  </p>
                </div>

                <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm">
                  <h5 className="text-[10px] font-mono text-brand-700 uppercase tracking-widest font-bold">2. MAP Grounding Framework</h5>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Uses East African harvest patterns to build customized templates like Template Alpha and Single-Season maize schedules with built-in seasonal holiday repayment terms.
                  </p>
                </div>

                <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm">
                  <h5 className="text-[10px] font-mono text-brand-700 uppercase tracking-widest font-bold">3. ETHOS Actionable Guidelines</h5>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Requires plain language explanations of risk ratings, runs domestic impact simulations, and enforces full compliance with the Kenya Data Protection Act of 2022.
                  </p>
                </div>

                <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm">
                  <h5 className="text-[10px] font-mono text-brand-700 uppercase tracking-widest font-bold">4. OASIS Data Stewardship</h5>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Integrates client-side Swahili or Sheng opt-in screens, maintains k-anonymity compliance, and limits all information to regional cloud infrastructure.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Structured Solution Mapping overview matrix section */}
      <section className="bg-slate-100/80 border-t border-slate-250 py-10 px-4 mt-auto text-left">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="font-display font-medium text-slate-900 text-base flex items-center justify-center md:justify-start space-x-2">
              <HelpCircle className="w-4.5 h-4.5 text-brand-600" />
              <span>Sovereign Financial Inclusion - Challenge Mapping Matrix</span>
            </h3>
            <p className="text-xs text-slate-500">How the Ujima Platform uses alternative data mechanics to solve systemic exclusion challenges</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
            
            {/* Exclusion Vector 1 */}
            <div className="bg-white border border-slate-200 p-5 rounded-xl space-y-3 text-left shadow-xs">
              <div className="flex justify-between items-start">
                <span className="text-brand-700 bg-brand-100/80 border border-brand-200 py-0.5 px-2 rounded text-[9px] font-mono font-bold uppercase">
                  Rigid Calendars
                </span>
                <History className="w-4 h-4 text-slate-400" />
              </div>
              <p className="text-xs text-slate-650 leading-relaxed font-sans">
                Repayments penalize informal business cash flows during local dry seasons when revenue runs slow.
              </p>
              <div className="border-t border-slate-100 pt-2 text-[10px] text-slate-500 font-mono">
                PRIDE Answer: Introduces Custom Dual-Peak harvest holidays, deferring principal payments automatically.
              </div>
            </div>

            {/* Exclusion Vector 2 */}
            <div className="bg-white border border-slate-200 p-5 rounded-xl space-y-3 text-left shadow-xs">
              <div className="flex justify-between items-start">
                <span className="text-blue-700 bg-blue-100/80 border border-blue-200 py-0.5 px-2 rounded text-[9px] font-mono font-bold uppercase">
                  Legacy Scoring Bias
                </span>
                <Scale className="w-4 h-4 text-slate-400" />
              </div>
              <p className="text-xs text-slate-650 leading-relaxed font-sans">
                Algorithmic models assume fixed monthly payroll assets, systematically penalizing variable traders deposits.
              </p>
              <div className="border-t border-slate-100 pt-2 text-[10px] text-slate-500 font-mono">
                PRIDE Answer: Integrates alternative chama logs and rotating ledger balances into credit models.
              </div>
            </div>

            {/* Exclusion Vector 3 */}
            <div className="bg-white border border-slate-200 p-5 rounded-xl space-y-3 text-left shadow-xs">
              <div className="flex justify-between items-start">
                <span className="text-amber-700 bg-amber-100/80 border border-amber-200 py-0.5 px-2 rounded text-[9px] font-mono font-bold uppercase">
                  Low-Tech Barriers
                </span>
                <Smartphone className="w-4 h-4 text-slate-400" />
              </div>
              <p className="text-xs text-slate-650 leading-relaxed font-sans">
                Many informal traders lack smart technology, excluding them from standard smartphone credit portals.
              </p>
              <div className="border-t border-slate-100 pt-2 text-[10px] text-slate-500 font-mono">
                PRIDE Answer: Provides fully validated low-tier USSD and SMS interactions, delivering identical scoring accuracy.
              </div>
            </div>

            {/* Exclusion Vector 4 */}
            <div className="bg-white border border-slate-200 p-5 rounded-xl space-y-3 text-left shadow-xs">
              <div className="flex justify-between items-start">
                <span className="text-purple-700 bg-purple-100/80 border border-purple-200 py-0.5 px-2 rounded text-[9px] font-mono font-bold uppercase">
                  Security Flags
                </span>
                <ShieldCheck className="w-4 h-4 text-slate-400" />
              </div>
              <p className="text-xs text-slate-650 leading-relaxed font-sans">
                Aggressive collectors exploit personal data, exposing smallholders to rapid debt stress hazards.
              </p>
              <div className="border-t border-slate-100 pt-2 text-[10px] text-slate-500 font-mono">
                PRIDE Answer: Runs automated family-size checks and immediate human handoff pathways for maximum security.
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Simple Professional Footer */}
      <footer className="bg-slate-100 border-t border-slate-200 py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-500 font-mono gap-3 text-left">
          <div>
            COOPERATIVE LICENSE NO: SASRA/M-L/2026-9024
          </div>
          <div>
            &copy; 2026 Ujima Central Microholders Registry. Enforced by Sovereign Ethics and data localization rules.
          </div>
        </div>
      </footer>

    </div>
  );
}
