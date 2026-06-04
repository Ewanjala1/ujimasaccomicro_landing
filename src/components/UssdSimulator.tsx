import React, { useState } from "react";
import { 
  Phone, 
  Send, 
  BookOpen, 
  HelpCircle, 
  RefreshCw, 
  UserCheck, 
  DollarSign, 
  HeartHandshake,
  Smartphone,
  UserPlus
} from "lucide-react";
import { ApplicantProfile } from "../types";

interface UssdSimulatorProps {
  profiles: ApplicantProfile[];
  setProfiles: React.Dispatch<React.SetStateAction<ApplicantProfile[]>>;
  filedLoans: any[];
  setFiledLoans: React.Dispatch<React.SetStateAction<any[]>>;
}

export default function UssdSimulator({ profiles, setProfiles, filedLoans, setFiledLoans }: UssdSimulatorProps) {
  const [ussdCode, setUssdCode] = useState("*384#");
  const [sessionActive, setSessionActive] = useState(false);
  const [currentScreen, setCurrentScreen] = useState("welcome");
  const [userInput, setUserInput] = useState("");
  const [screenText, setScreenText] = useState("");
  const [smsLog, setSmsLog] = useState<string[]>([]);
  
  // Registration temporary inputs via USSD
  const [regUssdName, setRegUssdName] = useState("");
  
  // Terminal selected member profile selector
  const [selectedProfileId, setSelectedProfileId] = useState<string>(profiles[0]?.id || "app-101");
  const activeProfile = profiles.find(p => p.id === selectedProfileId) || profiles[0];

  const startUssdSession = () => {
    if (ussdCode === "*384#" || ussdCode === "*#123#") {
      setSessionActive(true);
      setCurrentScreen("menu");
      setScreenText(
        `Ujima SACCO Micro-Lending\n` +
        `1. Check Saving Balance\n` +
        `2. Apply Micro-Credit (Chama Backed)\n` +
        `3. Warm Auntie Advice & Sheng Literacy\n` +
        `4. Report Debt Stress / Aggressive Collector\n` +
        `5. Language: Swahili / Sheng\n` +
        `6. Join / Register New Member`
      );
    } else {
      setScreenText("Invalid USSD M-Pesa dialing sequence. Try *384# or *#123#");
      setSessionActive(true);
      setCurrentScreen("error");
    }
  };

  const handleSend = () => {
    const trimmedInput = userInput.trim();
    setUserInput("");

    if (currentScreen === "menu") {
      if (trimmedInput === "1") {
        setCurrentScreen("savings");
        setScreenText(
          `Member: ${activeProfile.name}\n` +
          `Primary Ujima Savings: KES ${activeProfile.savingBalance.toLocaleString()}.\n` +
          `Chama Rating: ${activeProfile.hasChamaHistory ? "High (Verified logs)" : "Standard (Review pending)"}.\n\n` +
          `0. Back to Main Menu`
        );
      } else if (trimmedInput === "2") {
        setCurrentScreen("apply_amount");
        setScreenText(
          `Enter desired Micro-Credit Sum (Max: KES 15,000 via automatic USSD validation):\n\n` +
          `Or reply with 0 to cancel`
        );
      } else if (trimmedInput === "3") {
        setCurrentScreen("literacy");
        setScreenText(
          `Sheng Financial Tip:\n` +
          `Buda, kukuza biashara haitaki loan kubwa ghafla. Anza na kiasi kidogo, lipa kwa wakati kuongeza chama rating yako.\n\n` +
          `1. Learn about Harvest Holidays\n` +
          `0. Back to Menu`
        );
      } else if (trimmedInput === "4") {
        setCurrentScreen("debt_stress");
        setScreenText(
          `Ujima Care Initiative Alert:\n` +
          `Are you experiencing aggressive actions from external loan apps? Reply 1 to trigger immediate Human Handoff. We protect our community.\n\n` +
          `0. Back`
        );
      } else if (trimmedInput === "5") {
        setCurrentScreen("language");
        setScreenText(
          `Chagua Lugha / Language:\n` +
          `1. Swahili\n` +
          `2. Sheng\n` +
          `3. English\n\n` +
          `0. Back`
        );
      } else if (trimmedInput === "6") {
        setCurrentScreen("ussd_reg_name");
        setScreenText(
          `Ujima SACCO Registration\n` +
          `Enter Your Full Name:\n\n` +
          `Reply 0 to cancel`
        );
      } else {
        setScreenText(
          `Invalid Option. Please choose:\n` +
          `1. Check Saving Balance\n` +
          `2. Apply Micro-Credit\n` +
          `3. Warm Auntie Advice & Sheng Tip\n` +
          `4. Report Debt Stress\n` +
          `5. Language\n` +
          `6. Join / Register\n` +
          `0. Exit`
        );
      }
    } else if (currentScreen === "savings") {
      if (trimmedInput === "0") {
        goBackToMenu();
      } else {
        goBackToMenu();
      }
    } else if (currentScreen === "ussd_reg_name") {
      if (trimmedInput === "0") {
        goBackToMenu();
      } else if (!trimmedInput) {
        setScreenText("Name cannot be empty. Please enter your name:");
      } else {
        setRegUssdName(trimmedInput);
        setCurrentScreen("ussd_reg_occ");
        setScreenText(
          `Ujima SACCO Join\n` +
          `Choose Occupation:\n` +
          `1. Matooke Retailer\n` +
          `2. Shea Seed Collector\n` +
          `3. Boda Boda Logistics\n` +
          `4. Maize Farmer\n` +
          `5. General Trader`
        );
      }
    } else if (currentScreen === "ussd_reg_occ") {
      let selectedOcc = "General Trader";
      if (trimmedInput === "1") selectedOcc = "Matooke Retailer";
      else if (trimmedInput === "2") selectedOcc = "Shea Seed Collector";
      else if (trimmedInput === "3") selectedOcc = "Boda-Boda Logistics Handler";
      else if (trimmedInput === "4") selectedOcc = "Maize Smallholder";
      
      const newUssdProfileId = `app-${Date.now()}`;
      const randomPhone = `07${Math.floor(11000000 + Math.random() * 88000000)}`;
      
      const newProfile: ApplicantProfile = {
        id: newUssdProfileId,
        name: regUssdName,
        phone: randomPhone,
        occupation: selectedOcc,
        location: "Kakamega Market",
        gender: "Female",
        dependentsUnderFive: 1,
        hasChamaHistory: true,
        chamaContributionLog: "12 units continuous monthly deposits recorded via USSD registry",
        monthlyAverageRevenue: 22000,
        savingBalance: 2500
      };

      setProfiles((prev) => [...prev, newProfile]);
      setSelectedProfileId(newUssdProfileId);
      
      setCurrentScreen("ussd_reg_success");
      setScreenText(
        `Join Successful!\n` +
        `Welcome ${regUssdName} to Ujima SACCO.\n` +
        `Sim Phone: ${randomPhone}\n` +
        `Voluntary Balance: KES 2,500\n\n` +
        `Dial *384# again anytime.\n` +
        `0. Start Menu`
      );

      addSms(
        `Welcome to Ujima SACCO! Member registration for ${regUssdName} is completed via USSD phone ${randomPhone}. Starting savings balance: KES 2,500.`
      );
    } else if (currentScreen === "ussd_reg_success") {
      goBackToMenu();
    } else if (currentScreen === "apply_amount") {
      if (trimmedInput === "0") {
        goBackToMenu();
      } else {
        const amountNum = parseInt(trimmedInput);
        if (isNaN(amountNum) || amountNum <= 0) {
          setScreenText(`Please enter a valid amount.\n\nEnter amount (Max: KES 15,000):`);
        } else if (amountNum > 15000) {
          setScreenText(
            `Amount KES ${amountNum} exceeds automatic USSD limits. For larger loans please visit your nearest Ujima market depot for human review.\n\n` +
            `0. Back to Main Menu`
          );
        } else {
          // Success micro-credit simulation
          setCurrentScreen("apply_success");
          setScreenText(
            `Processing Application...\n` +
            `Your requested KES ${amountNum} loan has been approved via Chama Backing.\n\n` +
            `Check your SMS inbox for payment terms.`
          );
          
          // Submit loan application record officially to global ledger!
          const loanId = `loan-${Math.floor(1000 + Math.random() * 9000)}`;
          const newLoan = {
            id: loanId,
            applicantId: activeProfile.id,
            applicantName: activeProfile.name,
            applicantOccupation: activeProfile.occupation,
            requestedAmount: amountNum,
            templateName: "Template Alpha: Dual-Peak Matooke Structural Schedule (USSD Dialed)",
            prideScore: activeProfile.hasChamaHistory ? 82 : 64,
            status: "auto_approved",
            dateApplied: new Date().toISOString().replace('T', ' ').substring(0, 16)
          };
          setFiledLoans([newLoan, ...filedLoans]);

          addSms(
            `Ujima micro-loan registration: KES ${amountNum} approved. Matooke Harvest calendar applied: Repayments deferred during off-peak dry months of June/July. Keep up your chama contributions!`
          );
        }
      }
    } else if (currentScreen === "literacy") {
      if (trimmedInput === "1") {
        setScreenText(
          `Harvest Holidays Dynamic Structure:\n` +
          `We synchronize interest payments to your local crop deliveries. When rain fails, we stretch principal cycles automatically. No penalty fees.\n\n` +
          `0. Back`
        );
      } else if (trimmedInput === "0") {
        goBackToMenu();
      }
    } else if (currentScreen === "debt_stress") {
      if (trimmedInput === "1") {
        setCurrentScreen("esc_success");
        setScreenText(
          `Dispatched immediately!\n` +
          `An Ujima Social Worker is assigning a phone consultation file for your relief within 4 minutes. Your data remains protected.\n\n` +
          `0. Exit`
        );
        addSms(
          `Ujima Security Unit Case #902 Registered. Your records have been isolated from external credit lookup trackers. Our counselor will contact you shortly.`
        );
      } else {
        goBackToMenu();
      }
    } else if (currentScreen === "language") {
      goBackToMenu();
    } else if (currentScreen === "apply_success" || currentScreen === "esc_success" || currentScreen === "error") {
      setSessionActive(false);
    }
  };

  const goBackToMenu = () => {
    setCurrentScreen("menu");
    setScreenText(
      `Ujima SACCO Micro-Lending\n` +
      `1. Check Saving Balance\n` +
      `2. Apply Micro-Credit (Chama Backed)\n` +
      `3. Warm Auntie Advice & Sheng Literacy\n` +
      `4. Report Debt Stress / Aggressive Collector\n` +
      `5. Language: Swahili / Sheng\n` +
      `6. Join / Register New Member`
    );
  };

  const addSms = (text: string) => {
    setSmsLog(prev => [`[Inbox - ${new Date().toLocaleTimeString()}]: ${text}`, ...prev]);
  };

  const clearSimulation = () => {
    setSessionActive(false);
    setSmsLog([]);
    setUssdCode("*384#");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Handset Interface Representation */}
      <div className="lg:col-span-12 xl:col-span-5 space-y-4 max-w-sm mx-auto w-full">
        
        {/* Active Subscriber Identity Selector */}
        <div className="bg-white border border-slate-200 p-4 rounded-2xl text-left space-y-1.5 shadow-sm">
          <div className="flex items-center space-x-2">
            <Smartphone className="w-4 h-4 text-brand-600 shrink-0 pointer-events-none" />
            <span className="text-xs font-bold text-slate-800 font-display">Active Dialer SIM Card</span>
          </div>
          <select
            value={selectedProfileId}
            onChange={(e) => {
              setSelectedProfileId(e.target.value);
              setSessionActive(false); // Terminate active sequence on SIM switch
            }}
            className="w-full bg-slate-50 border border-slate-200 rounded py-2 px-2 text-xs text-slate-700 cursor-pointer focus:outline-none font-bold"
          >
            {profiles.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.phone || "No Phone Recorded"})
              </option>
            ))}
          </select>
          <p className="text-[10px] text-slate-500 italic mt-0.5">Dialing *384# automatically processes requests to check balances or apply for loans as this subscriber.</p>
        </div>

        {/* Handset Body container */}
        <div className="bg-slate-100 border border-slate-300 p-6 rounded-3xl shadow-sm space-y-4">
          <div className="flex justify-between items-center text-slate-550 text-xs font-mono">
            <span className="flex items-center space-x-1 font-bold text-slate-700">
              <Smartphone className="w-3.5 h-3.5 text-brand-600 shrink-0" />
              <span>UJIMA MOBILE NET</span>
            </span>
            <span className="text-[10px] text-slate-500">4G VOLTE</span>
          </div>

          {/* Screen */}
          <div className="bg-[#0c120e] border border-slate-950 rounded-xl p-4 h-64 flex flex-col justify-between font-mono text-xs text-brand-300 shadow-inner select-none">
            {!sessionActive ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-3">
                <Phone className="w-8 h-8 text-brand-500 animate-pulse shrink-0" />
                <div className="space-y-1">
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Dial Sacco Service Portal</p>
                  <input
                    type="text"
                    value={ussdCode}
                    onChange={(e) => setUssdCode(e.target.value)}
                    className="bg-slate-950 border border-slate-800 text-center rounded py-1.5 px-3 text-sm text-brand-400 w-28 tracking-wide font-bold focus:outline-none"
                  />
                </div>
                <button
                  onClick={startUssdSession}
                  className="bg-brand-500 hover:bg-brand-600 font-display font-extrabold py-2 px-6 rounded text-xs text-slate-950 transition cursor-pointer shadow-xs"
                >
                  Dial Sequence
                </button>
              </div>
            ) : (
              <>
                <div className="whitespace-pre-wrap leading-relaxed overflow-y-auto pr-1 text-left">
                  {screenText}
                </div>
                <div className="mt-2 pt-2 border-t border-brand-950/40 flex items-center space-x-2">
                  <span className="text-brand-500 shrink-0 font-bold">&gt;</span>
                  <input
                    type="text"
                    placeholder="Reply option/value..."
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    className="bg-transparent border-none text-brand-100 placeholder-brand-900 focus:outline-none w-full text-xs font-mono"
                    autoFocus
                  />
                  <button
                    onClick={handleSend}
                    className="bg-brand-500/20 hover:bg-brand-500/40 text-brand-300 p-1 rounded cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5 animate-pulse" />
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Phone Keys representation */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono text-slate-750">
            <div className="bg-white p-2.5 rounded shadow-2xs border border-slate-250 active:bg-slate-50 cursor-pointer select-none font-bold hover:border-slate-350">1</div>
            <div className="bg-white p-2.5 rounded shadow-2xs border border-slate-250 active:bg-slate-50 cursor-pointer select-none font-bold hover:border-slate-350">2</div>
            <div className="bg-white p-2.5 rounded shadow-2xs border border-slate-250 active:bg-slate-50 cursor-pointer select-none font-bold hover:border-slate-350">3</div>
            <div className="bg-white p-2.5 rounded shadow-2xs border border-slate-250 active:bg-slate-50 cursor-pointer select-none font-bold hover:border-slate-350">4</div>
            <div className="bg-white p-2.5 rounded shadow-2xs border border-slate-250 active:bg-slate-50 cursor-pointer select-none font-bold hover:border-slate-350">5</div>
            <div className="bg-white p-2.5 rounded shadow-2xs border border-slate-250 active:bg-slate-50 cursor-pointer select-none font-bold hover:border-slate-350">6</div>
            <div className="bg-white p-2.5 rounded shadow-2xs border border-slate-250 active:bg-slate-50 cursor-pointer select-none font-bold hover:border-slate-350">7</div>
            <div className="bg-white p-2.5 rounded shadow-2xs border border-slate-250 active:bg-slate-50 cursor-pointer select-none font-bold hover:border-slate-350">8</div>
            <div className="bg-white p-2.5 rounded shadow-2xs border border-slate-250 active:bg-slate-50 cursor-pointer select-none font-bold hover:border-slate-350">9</div>
            <div className="bg-white p-2.5 rounded shadow-2xs border border-slate-250 active:bg-slate-50 cursor-pointer select-none font-bold hover:border-slate-350">*</div>
            <div className="bg-white p-2.5 rounded shadow-2xs border border-slate-250 active:bg-slate-50 cursor-pointer select-none font-bold hover:border-slate-350 font-bold">0</div>
            <div className="bg-white p-2.5 rounded shadow-2xs border border-slate-250 active:bg-slate-50 cursor-pointer select-none font-bold hover:border-slate-350">#</div>
          </div>

          <div className="flex justify-center flex-wrap gap-2 pt-1">
            <button
              onClick={clearSimulation}
              className="text-[10px] font-mono text-slate-500 hover:text-slate-950 py-1.5 px-3 rounded border border-slate-300 hover:bg-slate-50 cursor-pointer font-bold uppercase tracking-wider"
            >
              Clear Screen &amp; Log
            </button>
          </div>
        </div>

      </div>

      {/* Simulator SMS Log Feed */}
      <div className="lg:col-span-12 xl:col-span-7 space-y-4">
        <div className="bg-white border text-slate-900 border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm text-left">
          <div className="flex items-center space-x-2.5 text-brand-700">
            <HeartHandshake className="w-5 h-5 shrink-0 pointer-events-none" />
            <h4 className="font-display font-semibold text-sm text-slate-900 uppercase tracking-widest">
              Ujima Microholder Handset Experience
            </h4>
          </div>

          <p className="text-xs text-slate-650 leading-relaxed font-sans">
            Informal traders frequently rely on low-tier non-smartphone mobile networks. Dialing <span className="font-mono text-brand-700 bg-brand-50 border border-brand-100 px-1.5 py-0.5 rounded">*384#</span> or <span className="font-mono text-brand-700 bg-brand-50 border border-brand-100 px-1.5 py-0.5 rounded">*#123#</span> launches the instant local-ledger USSD validation service above. Try interacting with it to check savings, test tips, and experience auto-paws.
          </p>

          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
            <h5 className="text-[10px] text-slate-500 font-mono uppercase tracking-wider font-semibold">
              Simulated Mobile SMS Inbox Ledger Recvs
            </h5>

            {smsLog.length === 0 ? (
              <p className="text-xs text-slate-450 font-mono italic">
                No active SMS payload signals recorded yet. Initiate transactions inside the dialer.
              </p>
            ) : (
              <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                {smsLog.map((log, index) => (
                  <div key={index} className="bg-brand-50 border border-brand-100 p-2.5 rounded text-xs font-mono text-brand-800 leading-normal animate-fade-in text-left shadow-2xs">
                    {log}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-650 space-y-2 border border-slate-200">
            <div className="flex items-start space-x-2">
              <UserCheck className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
              <span>
                <strong>Ethical Score Grounding:</strong> Repayments are automatically calibrated to your regional crops harvested rather than standard fixed calendars, mitigating drought risk.
              </span>
            </div>
            <div className="flex items-start space-x-2">
              <BookOpen className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
              <span>
                <strong>Sovereignty:</strong> All information is kept local inside Nairobi cooperative backups.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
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
    savingBalance: 12500,
    phone: "0711122233"
  }
];
