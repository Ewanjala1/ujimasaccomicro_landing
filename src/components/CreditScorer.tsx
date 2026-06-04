import React, { useState } from "react";
import { 
  Sprout, 
  User, 
  MapPin, 
  Coins, 
  Layers, 
  RotateCw, 
  ShieldCheck, 
  ShieldAlert, 
  Briefcase, 
  Calendar,
  Sparkles,
  HeartHandshake,
  AlertCircle,
  Clock,
  CheckCircle,
  HelpCircle,
  FolderLock,
  UserPlus,
  Send,
  UserCheck
} from "lucide-react";
import { ApplicantProfile, SaccoEvaluateResponse } from "../types";

interface CreditScorerProps {
  profiles: ApplicantProfile[];
  setProfiles: React.Dispatch<React.SetStateAction<ApplicantProfile[]>>;
  filedLoans: any[];
  setFiledLoans: React.Dispatch<React.SetStateAction<any[]>>;
}

const APPLICANT_PRESETS: ApplicantProfile[] = [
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
    savingBalance: 12500
  },
  {
    id: "app-102",
    name: "Mateo Quispe",
    occupation: "Shea Seed Collector",
    location: "Busia Border Zone",
    gender: "Female",
    dependentsUnderFive: 3, // Will trig family shield warning flag!
    hasChamaHistory: true,
    chamaContributionLog: "Irregular contributions over 3 seasonal harvest peaks",
    monthlyAverageRevenue: 19000,
    savingBalance: 4500
  },
  {
    id: "app-103",
    name: "Chandra Wijaya",
    occupation: "Boda-Boda Logistics Handler",
    location: "Cusco Sector Buffer",
    gender: "Male",
    dependentsUnderFive: 0,
    hasChamaHistory: false, // Will trig review fallback!
    chamaContributionLog: "Zero records verified in local central registry",
    monthlyAverageRevenue: 42000,
    savingBalance: 8200
  }
];

const LOAN_TEMPLATES = [
  { id: "alpha", name: "Template Alpha: Dual-Peak Matooke Structural Schedule (8 Months)", description: "Contains 2-month dry-season capital repayment holiday to protect household liquidity." },
  { id: "beta", name: "Template Beta: Single-Season Long-Rains Maize Schedule (6 Months)", description: "Interest-only servicing for pre-harvest months; 100% bullet principal clearing upon harvest sale." },
  { id: "gamma", name: "Template Gamma: High-Frequency Perishable Daily Vendor Schedule (90 Days)", description: "Micro-deductions processed automatically via integrated mobile business wallets, lowered on Mondays." },
  { id: "delta", name: "Template Delta: Inter-Harvest Bimodal Trader Bridge Loan (12 Months)", description: "Quarterly lump-sum clearings calculated to track regional market trading cycles." }
];

export default function CreditScorer({ profiles, setProfiles, filedLoans, setFiledLoans }: CreditScorerProps) {
  const [applicant, setApplicant] = useState<ApplicantProfile>(profiles[0] || APPLICANT_PRESETS[0]);
  const [requestedAmount, setRequestedAmount] = useState(25000);
  const [templateId, setTemplateId] = useState("alpha");
  const [liveRainfallDeviation, setLiveRainfallDeviation] = useState(-12);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SaccoEvaluateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Registration Form State
  const [showRegForm, setShowRegForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newOccupation, setNewOccupation] = useState("Matooke Retailer");
  const [newLocation, setNewLocation] = useState("Kakamega Market");
  const [newGender, setNewGender] = useState("Female");
  const [newDeps, setNewDeps] = useState(1);
  const [newRev, setNewRev] = useState(25000);
  const [newSavings, setNewSavings] = useState(10000);
  const [newChama, setNewChama] = useState(true);
  
  const [regSuccessMessage, setRegSuccessMessage] = useState("");
  const [loanSubmittedForCurrent, setLoanSubmittedForCurrent] = useState<string | null>(null);

  // Client local parameter overrides
  const handlePresetSelect = (preset: ApplicantProfile) => {
    setApplicant(preset);
    setLoanSubmittedForCurrent(null);
    // Automatically match template suggestions
    if (preset.occupation.toLowerCase().includes("matooke")) {
      setTemplateId("alpha");
    } else if (preset.occupation.toLowerCase().includes("shea")) {
      setTemplateId("beta");
    } else if (preset.occupation.toLowerCase().includes("boda")) {
      setTemplateId("gamma");
    } else {
      setTemplateId("gamma");
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const phoneVal = newPhone.trim() || `07${Math.floor(10000000 + Math.random() * 90000000)}`;
    const newProfile: ApplicantProfile = {
      id: `app-${Date.now()}`,
      name: newName.trim(),
      phone: phoneVal,
      occupation: newOccupation,
      location: newLocation.trim() || "Kakamega Market",
      gender: newGender,
      dependentsUnderFive: newDeps,
      hasChamaHistory: newChama,
      chamaContributionLog: newChama ? "Verified continuous monthly contributions" : "Zero records verified in local central registry",
      monthlyAverageRevenue: newRev,
      savingBalance: newSavings
    };
    setProfiles([...profiles, newProfile]);
    setApplicant(newProfile);
    setShowRegForm(false);
    
    // Reset fields
    setNewName("");
    setNewPhone("");
    setNewLocation("Kakamega Market");
    setNewDeps(1);
    setNewRev(25000);
    setNewSavings(10000);
    setNewChama(true);

    setLoanSubmittedForCurrent(null);
    setRegSuccessMessage(`Member ${newProfile.name} successfully registered & loaded!`);
    setTimeout(() => setRegSuccessMessage(""), 5050);
  };

  const handleFileLoanApplication = () => {
    if (!result) return;
    const loanId = `loan-${Math.floor(1000 + Math.random() * 9000)}`;
    const templateNameSelected = LOAN_TEMPLATES.find(l => l.id === templateId)?.name || templateId;
    const newLoan = {
      id: loanId,
      applicantId: applicant.id,
      applicantName: applicant.name,
      applicantOccupation: applicant.occupation,
      requestedAmount: requestedAmount,
      templateName: templateNameSelected,
      prideScore: result.prideScore,
      status: result.status,
      dateApplied: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    setFiledLoans([newLoan, ...filedLoans]);
    setLoanSubmittedForCurrent(loanId);
  };

  const executePrideEvaluation = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setLoanSubmittedForCurrent(null);

    try {
      const response = await fetch("/api/sacco/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicant,
          requestedAmount,
          templateId,
          liveRainfallDeviation
        })
      });

      if (!response.ok) {
        throw new Error("Sacco connection trace rejected.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError("Unable to complete micro-credit evaluation sweep. Please retry.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* Parameters Setup Column */}
      <div className="lg:col-span-12 xl:col-span-5 space-y-6">
        {regSuccessMessage && (
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-xs text-emerald-850 font-semibold animate-fade-in flex items-center space-x-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{regSuccessMessage}</span>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-xs">
          
          {/* Member actions title */}
          <div className="flex justify-between items-center bg-slate-50 border border-slate-200 p-3 rounded-xl">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-brand-50 rounded text-brand-700">
                <User className="w-4 h-4 shrink-0 pointer-events-none" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-900 block font-display">Sacco Members</span>
                <span className="text-[9px] text-slate-500 block">Cooperative general registry</span>
              </div>
            </div>
            
            <button
              onClick={() => {
                setShowRegForm(!showRegForm);
                setNewName("");
                setNewPhone("");
              }}
              className="text-[10px] bg-brand-500 hover:bg-brand-600 text-slate-950 font-bold py-1.5 px-3 rounded-lg flex items-center space-x-1 cursor-pointer transition select-none shadow-2xs"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{showRegForm ? "Close Form" : "Register Member"}</span>
            </button>
          </div>

          {/* Member Registration Form */}
          {showRegForm && (
            <form onSubmit={handleRegister} className="bg-slate-50 p-4 rounded-xl border border-slate-250 space-y-3.5 text-left animate-fade-in shadow-inner">
              <h4 className="text-[10px] uppercase font-mono tracking-widest text-brand-750 font-bold flex items-center space-x-1.5">
                <UserCheck className="w-3.5 h-3.5 text-brand-700" />
                <span>New Sacco Member Registration</span>
              </h4>
              
              <div className="space-y-1">
                <label className="text-[9px] text-slate-600 block uppercase font-bold tracking-wide">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Emmanuel Sikuku"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-600 block uppercase font-bold tracking-wide">Mobile Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 0712345678"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-brand-500 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-slate-600 block uppercase font-bold tracking-wide">Base Location</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kakamega Market"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-600 block uppercase font-bold tracking-wide">Occupation</label>
                  <select
                    value={newOccupation}
                    onChange={(e) => setNewOccupation(e.target.value)}
                    className="w-full bg-white border border-slate-210 rounded py-1.5 px-2 text-xs text-slate-700 focus:outline-none focus:border-brand-500 cursor-pointer"
                  >
                    <option value="Matooke Retailer">Matooke Retailer</option>
                    <option value="Shea Seed Collector">Shea Seed Collector</option>
                    <option value="Boda-Boda Logistics Handler">Boda-Boda Logistics Handler</option>
                    <option value="Maize Smallholder">Maize Smallholder</option>
                    <option value="Handicrafts Weaver">Handicrafts Weaver</option>
                    <option value="Other Market Trader">Other Market Trader</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-slate-600 block uppercase font-bold tracking-wide">Gender</label>
                  <select
                    value={newGender}
                    onChange={(e) => setNewGender(e.target.value)}
                    className="w-full bg-white border border-slate-210 rounded py-1.5 px-2 text-xs text-slate-700 focus:outline-none focus:border-brand-500 cursor-pointer"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-600 block uppercase font-bold tracking-wide">Savings Balance (KES)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 5000"
                    value={newSavings}
                    onChange={(e) => setNewSavings(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-brand-500 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-slate-600 block uppercase font-bold tracking-wide">Monthly Revenue (KES)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 20000"
                    value={newRev}
                    onChange={(e) => setNewRev(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-brand-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 items-center pt-1.5">
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-600 block uppercase font-bold tracking-wide">Kids Under 5</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={newDeps}
                    onChange={(e) => setNewDeps(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-brand-500 font-mono"
                  />
                </div>

                <div className="flex items-center space-x-2 pt-4">
                  <input
                    type="checkbox"
                    id="new-chama-checkbox"
                    checked={newChama}
                    onChange={(e) => setNewChama(e.target.checked)}
                    className="w-4 h-4 rounded text-brand-500 accent-brand-500 cursor-pointer"
                  />
                  <label htmlFor="new-chama-checkbox" className="text-[10px] text-slate-700 font-bold select-none cursor-pointer">Has Chama Credit Logs</label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-brand-500 hover:bg-brand-600 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-lg transition mt-2 cursor-pointer shadow-2xs"
              >
                Save &amp; Select Member Profile
              </button>
            </form>
          )}

          {/* Presets List */}
          <div className="space-y-1 text-left">
            <label className="text-[9px] text-slate-550 uppercase font-bold tracking-wide">Select Active Evaluated Member</label>
            <div className="grid grid-cols-3 gap-2">
              {profiles.map((p) => (
                <button
                  key={p.id}
                  id={`btn-preset-profile-${p.id}`}
                  onClick={() => handlePresetSelect(p)}
                  className={`p-2.5 rounded-lg border text-[11px] text-left transition duration-150 cursor-pointer ${
                    applicant.id === p.id
                      ? "bg-brand-50 border-brand-500 text-brand-950 font-semibold"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-350"
                  }`}
                >
                  <div className="font-bold text-slate-900 line-clamp-1">{p.name}</div>
                  <div className="text-[9px] mt-0.5 text-slate-500 line-clamp-1">{p.occupation}</div>
                </button>
              ))}
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Form Variables */}
          <div className="space-y-4 text-left">
            <h4 className="font-display text-[10px] uppercase text-brand-700 font-bold tracking-widest">
              Live Evaluation Inputs
            </h4>

            {/* Applicant Name */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-600 block uppercase font-semibold">Applicant Name</label>
                <input
                  id="client-name"
                  type="text"
                  value={applicant.name}
                  onChange={(e) => setApplicant({ ...applicant, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-brand-500 focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-600 block uppercase font-semibold">Occupation</label>
                <input
                  id="client-occupation"
                  type="text"
                  value={applicant.occupation}
                  onChange={(e) => setApplicant({ ...applicant, occupation: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-brand-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Location & Dependents */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-600 block uppercase font-semibold">Primary Base Location</label>
                <input
                  id="client-location"
                  type="text"
                  value={applicant.location}
                  onChange={(e) => setApplicant({ ...applicant, location: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-brand-500 focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-600 block uppercase font-semibold">Dependents Under age 5</label>
                <input
                  id="client-dependents"
                  type="number"
                  min="0"
                  max="10"
                  value={applicant.dependentsUnderFive}
                  onChange={(e) => setApplicant({ ...applicant, dependentsUnderFive: Math.max(0, parseInt(e.target.value) || 0) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-brand-500 focus:bg-white font-mono"
                />
              </div>
            </div>

            {/* Savings and Revenue */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-600 block uppercase font-semibold">Ujima Savings (KES)</label>
                <input
                  id="client-savings"
                  type="number"
                  value={applicant.savingBalance}
                  onChange={(e) => setApplicant({ ...applicant, savingBalance: Math.max(0, parseInt(e.target.value) || 0) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-brand-500 focus:bg-white font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-600 block uppercase font-semibold">Avg Monthly Revenue (KES)</label>
                <input
                  id="client-revenue"
                  type="number"
                  value={applicant.monthlyAverageRevenue}
                  onChange={(e) => setApplicant({ ...applicant, monthlyAverageRevenue: Math.max(0, parseInt(e.target.value) || 0) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-brand-500 focus:bg-white font-mono"
                />
              </div>
            </div>

            {/* Chama History Logs Checkbox */}
            <div className="bg-slate-50 p-3 rounded border border-slate-200 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-slate-800 block">Verified Chama History Logs</span>
                <span className="text-[9px] text-slate-500 block leading-tight">Does member possess rotating contribution registry details?</span>
              </div>
              <input
                id="client-chama-checkbox"
                type="checkbox"
                checked={applicant.hasChamaHistory}
                onChange={(e) => setApplicant({ ...applicant, hasChamaHistory: e.target.checked, chamaContributionLog: e.target.checked ? "Active continuous logs" : "Zero records verified" })}
                className="w-4 h-4 rounded text-brand-500 accent-brand-500 cursor-pointer focus:ring-1 focus:ring-brand-500"
              />
            </div>

            {/* Requested capital amount slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600">Requested Capital Sum</span>
                <span className="text-brand-700 font-bold font-mono">KES {requestedAmount.toLocaleString()}</span>
              </div>
              <input
                id="loan-amount-slider"
                type="range"
                min="5000"
                max="75000"
                step="2500"
                value={requestedAmount}
                onChange={(e) => setRequestedAmount(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded appearance-none cursor-pointer accent-brand-500"
              />
              <div className="flex justify-between text-[8px] text-slate-500 font-mono">
                <span>KES 5,000</span>
                <span>KES 50,000 (Manual Flag)</span>
                <span>KES 75,000</span>
              </div>
            </div>

            {/* Target schedule templates selector options */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-600 block uppercase font-semibold">Product Pricing Structure</label>
              <select
                id="loan-template-select"
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded py-2 px-2.5 text-xs text-slate-700 focus:outline-none focus:border-brand-500 cursor-pointer"
              >
                {LOAN_TEMPLATES.map((tmpl) => (
                  <option key={tmpl.id} value={tmpl.id}>
                    {tmpl.name}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-500 italic mt-1 leading-normal">
                {LOAN_TEMPLATES.find(t => t.id === templateId)?.description}
              </p>
            </div>

            {/* Soil observatory deviation */}
            <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
              <div className="flex justify-between text-[10px] font-mono text-slate-650 uppercase">
                <span>Rainfall Deviation (Live)</span>
                <span className={liveRainfallDeviation < -10 ? "text-amber-600 font-bold" : "text-brand-600 font-bold"}>
                  {liveRainfallDeviation}% deficit
                </span>
              </div>
              <input
                id="live-rainfall-slider"
                type="range"
                min="-40"
                max="40"
                value={liveRainfallDeviation}
                onChange={(e) => setLiveRainfallDeviation(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 rounded appearance-none cursor-pointer accent-slate-500"
              />
            </div>

            {/* Trigger evaluation button */}
            <button
              id="btn-evaluate-credit-request"
              onClick={executePrideEvaluation}
              disabled={loading}
              className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-slate-950 hover:text-slate-950 disabled:opacity-50 font-display font-semibold text-xs rounded-lg uppercase tracking-wider flex items-center justify-center space-x-2 cursor-pointer transition shadow-xs"
            >
              {loading ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin shrink-0" />
                  <span>Tracing Multi-Agent Paths...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Execute PRIDE Compliance Scorer</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Evaluation Feedback Panels Column */}
      <div className="lg:col-span-12 xl:col-span-7 space-y-6">
        
        {/* Connection status warning */}
        {error && (
          <div id="evaluate-error" className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-3 text-xs text-red-800">
            <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h5 className="font-bold">System Communication Interruption</h5>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Empty status */}
        {!result && !loading && !error && (
          <div className="h-64 border border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center p-6 text-center bg-white shadow-xs">
            <Coins className="w-8 h-8 text-slate-300 mb-3" />
            <h4 className="font-display font-bold text-slate-700 text-sm uppercase tracking-wide">
              Compliance Board Standby
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mt-1 leading-normal text-center">
              Adjust demographic profile attributes on the left and trigger the Compliance scorer to evaluate credit-risk metrics under the new framework.
            </p>
          </div>
        )}

        {/* Active Output Card */}
        {result && (
          <div id="credit-result-container" className="space-y-6 animate-fade-in">
            
            {/* Triage summary block */}
            <div className={`border rounded-2xl p-6 shadow-sm ${
              result.status === "auto_approved" 
                ? "bg-brand-50/70 border-brand-200" 
                : "bg-amber-50/60 border-amber-200"
            }`}>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                <div className="space-y-1.5 text-left">
                  <span className="text-[10px] text-slate-500 block uppercase font-mono tracking-wider">
                    Algorithmic Scoring Output
                  </span>
                  <div className="flex items-center space-x-3">
                    <h4 className={`font-display font-extrabold text-lg capitalize ${
                      result.status === "auto_approved" ? "text-brand-800" : "text-amber-800"
                    }`}>
                      {result.status.replace(/_/g, " ")}
                    </h4>
                    <span className="text-[10px] bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded font-mono font-semibold uppercase">
                      Score: {result.prideScore}%
                    </span>
                  </div>
                </div>

                {/* Score Indicator visual meter */}
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <span className="text-[9px] text-slate-500 block font-mono">AUDIT ACCURACY</span>
                    <span className="text-xs font-bold text-slate-700 font-mono">{result.auditConfidence}% Confidence</span>
                  </div>
                  <div className="w-12 h-12 rounded-full border-4 border-slate-100 flex justify-center items-center relative">
                    <svg className="absolute inset-0 -rotate-90 w-12 h-12">
                      <circle 
                        cx="24" cy="24" r="20" 
                        fill="transparent" 
                        stroke="#16a34a" 
                        strokeWidth="4" 
                        strokeDasharray={`${2 * Math.PI * 20}`}
                        strokeDashoffset={`${2 * Math.PI * 20 * (1 - result.prideScore / 100)}`}
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <span className="text-xs font-bold font-mono text-slate-800">{result.prideScore}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-6 border-t border-slate-200 pt-5">
                <div className="bg-white p-3 rounded-xl border border-slate-200 text-left shadow-2xs">
                  <span className="text-[9px] text-brand-700 block font-mono uppercase font-bold text-left">Scout Agent Advice</span>
                  <p className="text-[11px] text-slate-600 mt-1.5 leading-normal">{result.scoutAdvisory}</p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-200 text-left shadow-2xs">
                  <span className="text-[9px] text-brand-700 block font-mono uppercase font-bold text-left">Guardian Bias Check</span>
                  <p className="text-[11px] text-slate-600 mt-1.5 leading-normal">{result.guardianBiasCheck}</p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-200 text-left shadow-2xs">
                  <span className="text-[9px] text-brand-700 block font-mono uppercase font-bold text-left">Hunter Case Dispatch</span>
                  <p className="text-[11px] text-slate-600 mt-1.5 leading-normal">{result.hunterBriefing}</p>
                </div>
              </div>
            </div>

            {/* Submit / Loan File Action Block */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-left space-y-4 shadow-2xs">
              <div className="flex items-start space-x-3">
                <div className="p-2.5 bg-brand-50 border border-brand-100 rounded-lg text-brand-700">
                  <HeartHandshake className="w-5 h-5 pointer-events-none" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-xs text-slate-900 uppercase tracking-wider">File Active Loan Application</h4>
                  <p className="text-[11px] text-slate-500">File this automated credit score evaluation with the Ujima Sacco central micro-loans registry.</p>
                </div>
              </div>
              
              {loanSubmittedForCurrent ? (
                <div className="p-3 bg-brand-50 border border-brand-200 text-brand-800 text-xs rounded-lg font-semibold flex items-center space-x-2 animate-fade-in">
                  <CheckCircle className="w-4 h-4 text-brand-600 shrink-0" />
                  <span>Success! Loan application safely recorded in Sacco ledger with Reference Ticket: <span className="font-mono text-slate-950 font-bold">{loanSubmittedForCurrent}</span>. See ledger below.</span>
                </div>
              ) : (
                <button
                  onClick={handleFileLoanApplication}
                  className="w-full py-2.5 bg-slate-950 hover:bg-slate-850 text-white font-semibold text-xs rounded-lg uppercase tracking-wider transition cursor-pointer flex items-center justify-center space-x-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>File Official Loan Application File</span>
                </button>
              )}
            </div>

            {/* Ethical Diagnostics Details */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-left shadow-sm">
              <h4 className="font-display font-semibold text-xs text-slate-800 uppercase tracking-widest flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                <span>Fair Credit Scoring Audit Details</span>
              </h4>

              <div className="space-y-3">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-left">
                  <span className="text-[10px] text-slate-500 block uppercase font-mono tracking-wider font-semibold">Exclusion Risk Overwritten</span>
                  <p className="text-xs text-slate-700 mt-1 leading-normal">{result.exclusionExposed}</p>
                </div>

                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-left">
                  <span className="text-[10px] text-slate-500 block uppercase font-mono tracking-wider font-semibold">Transparent Scoring Calculations</span>
                  <p className="text-xs text-slate-700 mt-1 leading-normal">{result.transparentJustification}</p>
                </div>

                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-left">
                  <span className="text-[10px] text-slate-500 block uppercase font-mono tracking-wider font-semibold">Household Security and Nutrition Check</span>
                  <p className="text-xs text-slate-700 mt-1 leading-normal">{result.householdSecurityImpact}</p>
                </div>
              </div>
            </div>

            {/* Custom SVG repayment schedule graph */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-left shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-display font-semibold text-xs text-slate-800 uppercase tracking-widest flex items-center space-x-1.5">
                    <Calendar className="w-3.5 h-3.5 text-brand-600" />
                    <span>Harvest Linked Repayment Visual Map</span>
                  </h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Custom deferred timelines responding to seasonal rainfall metrics</p>
                </div>
                <span className="text-[10px] font-mono text-slate-600 font-bold">
                  Total periods: {result.repaymentSchedule.length} intervals
                </span>
              </div>

              {/* Repayment Timeline Blocks Grid */}
              <div className="space-y-2 pt-2 text-left">
                {result.repaymentSchedule.map((period, idx) => (
                  <div key={idx} className="bg-white p-3 rounded-xl border border-slate-200 flex justify-between items-center gap-4 hover:border-brand-500/20 transition shadow-2xs">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-semibold text-slate-900 font-mono">{period.label}</span>
                        <span className={`text-[9px] border p-0.5 px-1.5 rounded font-mono font-semibold ${
                          period.type === "holiday" 
                            ? "bg-amber-100 border-amber-200 text-amber-800" 
                            : period.type === "interest_only" 
                            ? "bg-slate-100 border-slate-200 text-slate-600"
                            : "bg-brand-100 border-brand-200 text-brand-700"
                        }`}>
                          {period.type.replace(/_/g, " ")}
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <span className="text-[9px] text-slate-500 block font-mono">DUE BALANCE</span>
                      <span className="text-xs font-extrabold text-slate-950 font-mono">
                        KES {period.paymentAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200 flex items-center space-x-2 text-[10px] text-slate-600">
                <Clock className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                <span>By synchronizing capital repayments directly to harvested crops, microholder default risk drops significantly.</span>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Dynamic Sacco Recorded Loan Applications Ledger Table */}
      <div className="lg:col-span-12 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm text-left mt-2">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="font-display font-semibold text-sm text-slate-800 uppercase tracking-widest flex items-center space-x-2">
              <FolderLock className="w-4 h-4 text-brand-650 shrink-0" />
              <span>Sacco Micro-Lending Applications Ledger</span>
            </h3>
            <p className="text-[11px] text-slate-500">Live tracker displaying newly submitted loan files and real-time biometric compliance scoring results.</p>
          </div>
          <span className="text-[10px] bg-slate-100 border border-slate-200 px-2.5 py-1 text-slate-600 font-mono font-bold uppercase rounded">
            Active Records: {filedLoans.length} files
          </span>
        </div>

        {filedLoans.length === 0 ? (
          <p className="text-xs text-slate-500 italic py-6 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">No loan applications filed yet. Register or select a member, execute a compliance check, and click Submit to file.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs text-slate-600 font-sans border-collapse">
              <thead>
                <tr className="border-b border-slate-200 font-mono text-[9px] uppercase tracking-wider text-slate-500 font-extrabold bg-slate-50">
                  <th className="py-2.5 px-3">Loan ID</th>
                  <th className="py-2.5 px-3">Member Name</th>
                  <th className="py-2.5 px-3">Occupation</th>
                  <th className="py-2.5 px-3">Template Applied</th>
                  <th className="py-2.5 px-3 text-right">Requested</th>
                  <th className="py-2.5 px-3 text-center">PRIDE Score</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Filed UTC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filedLoans.map((loan) => (
                  <tr key={loan.id} className="hover:bg-slate-50/60 transition text-[11px]">
                    <td className="py-3 px-3 font-mono font-bold text-slate-800">{loan.id}</td>
                    <td className="py-3 px-3 font-semibold text-slate-900">{loan.applicantName}</td>
                    <td className="py-3 px-3">{loan.applicantOccupation}</td>
                    <td className="py-3 px-3 max-w-[200px] truncate">{loan.templateName}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-950">KES {loan.requestedAmount.toLocaleString()}</td>
                    <td className="py-3 px-3 text-center font-mono text-brand-700 font-bold">
                      <span>{loan.prideScore}%</span>
                    </td>
                    <td className="py-3 px-3 capitalize">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold inline-block font-mono ${
                        loan.status === "auto_approved"
                          ? "bg-emerald-50 border border-emerald-100 text-emerald-800"
                          : loan.status === "paused_human_escalation"
                          ? "bg-amber-50 border border-amber-100 text-amber-800"
                          : "bg-rose-50 border border-rose-100 text-rose-800"
                      }`}>
                        {loan.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-500">{loan.dateApplied}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
