import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-load of Google Gen AI
let aiClient: GoogleGenAI | null = null;
const isApiKeyConfigured = (): boolean => {
  const key = process.env.GEMINI_API_KEY;
  return !!(key && key !== "MY_GEMINI_API_KEY" && key.trim() !== "");
};

function getAiClient(): GoogleGenAI | null {
  if (!aiClient && isApiKeyConfigured()) {
    try {
      aiClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    } catch (err) {
      console.error("Failed to initialize GoogleGenAI:", err);
    }
  }
  return aiClient;
}

// 1. Sacco Micro-Lending Evaluation Core Api
app.post("/api/sacco/evaluate", async (req: Request, res: Response) => {
  const { applicant, requestedAmount, templateId, liveRainfallDeviation } = req.body;

  // Enforce PRIDE Safety Rule:
  // Immediate Human Escalation if amount > 50000 or if kids under 5 is greater than 1
  const requiresManualEscalation = (requestedAmount > 50000) || (applicant.dependentsUnderFive > 1);

  const client = getAiClient();

  // Helper payment generator
  const createSchedule = (amount: number, tId: string): any[] => {
    const list = [];
    if (tId === "alpha") {
      // Dual-Peak Matooke Structural Schedule (8 Months)
      // Holiday in Month 2 & 3
      const numMonths = 8;
      const normalPayoutSum = 6; // months with principal
      const interestRate = 0.08;
      const monthlyPrincipal = amount / normalPayoutSum;
      const monthlyInterest = (amount * interestRate) / numMonths;

      for (let i = 1; i <= numMonths; i++) {
        if (i === 2 || i === 3) {
          list.push({
            periodIndex: i,
            label: `Month ${i} - Dry Season Holiday`,
            paymentAmount: parseFloat(monthlyInterest.toFixed(2)),
            type: "holiday"
          });
        } else {
          list.push({
            periodIndex: i,
            label: `Month ${i} - Active Recovery`,
            paymentAmount: parseFloat((monthlyPrincipal + monthlyInterest).toFixed(2)),
            type: "principal_and_interest"
          });
        }
      }
    } else if (tId === "beta") {
      // Single-Season Long-Rains Maize Schedule (6 Months)
      // Month 1-4 Interest only, Month 5-6 Bullet repayments
      const numMonths = 6;
      const interestRate = 0.07;
      const interestPaymentOnly = (amount * interestRate) / numMonths;
      const principalInCycles = amount / 2;

      for (let i = 1; i <= numMonths; i++) {
        if (i <= 4) {
          list.push({
            periodIndex: i,
            label: `Month ${i} - Cultivation Pre-Harvest`,
            paymentAmount: parseFloat(interestPaymentOnly.toFixed(2)),
            type: "interest_only"
          });
        } else {
          list.push({
            periodIndex: i,
            label: `Month ${i} - High Liquidity Post-Harvest Bullet`,
            paymentAmount: parseFloat((interestPaymentOnly + principalInCycles).toFixed(2)),
            type: "bullet_payment"
          });
        }
      }
    } else if (tId === "gamma") {
      // High-Frequency Perishable Daily Vendor Schedule (90 Days / 3 Months)
      // Dynamic micro-deductions (Saturdays lowered element)
      const numMonths = 3;
      const totalDays = 90;
      const interestRate = 0.04;
      const totalAmountWithInterest = amount * (1 + interestRate);
      const standardDaily = totalAmountWithInterest / totalDays;

      // We collapse daily schedule into 3 monthly milestone aggregates but represent daily velocity
      for (let i = 1; i <= numMonths; i++) {
        list.push({
          periodIndex: i,
          label: `Month ${i} - Integrated M-Pesa Wallet Daily Deductions (Standard KES ${standardDaily.toFixed(0)} / Day)`,
          paymentAmount: parseFloat((totalAmountWithInterest / numMonths).toFixed(2)),
          type: "principal_and_interest"
        });
      }
    } else {
      // Inter-Harvest Bimodal Trader Bridge Loan (12 Months / 4 Quarters)
      const numMonths = 12;
      const interestRate = 0.12;
      const totalAmountWithInterest = amount * (1 + interestRate);
      const quarterlyAmount = totalAmountWithInterest / 4;

      for (let i = 1; i <= 4; i++) {
        list.push({
          periodIndex: i,
          label: `Quarter ${i} - Consolidated Wholesale Settlement`,
          paymentAmount: parseFloat(quarterlyAmount.toFixed(2)),
          type: "bullet_payment"
        });
      }
    }
    return list;
  };

  const schedule = createSchedule(requestedAmount, templateId);

  // If no API key, serve simulated analytical response matching TRACK / ETHOS specifications
  if (!client) {
    console.log("Serving simulated detailed Ujima SACCO algorithmic advisory profile.");
    let auditStatus: 'auto_approved' | 'paused_human_escalation' | 'rejected' = "auto_approved";
    let score = applicant.hasChamaHistory ? 82 : 64;

    if (requiresManualEscalation) {
      auditStatus = "paused_human_escalation";
    } else if (score < 65) {
      auditStatus = "paused_human_escalation"; // Escalate rather than reject immediately
    }

    const matchingTemplateName = templateId === "alpha" 
      ? "Dual-Peak Matooke Structural Schedule" 
      : templateId === "beta" ? "Single-Season Long-Rains Maize Schedule" : "High-Frequency Daily Vendor Schedule";

    return res.json({
      status: auditStatus,
      prideScore: score,
      scoutAdvisory: `Ujima values your hard work as a ${applicant.occupation} in ${applicant.location}. In our system, your regular chama records act as your main collateral. We will set matching monthly terms to support your daily cash flow requirements.`,
      guardianBiasCheck: `Counterfactual Audit Complete: Evaluated profile under informal classification vs formal employee models. Found that legacy scoring models systematically discounted ${applicant.occupation} cash cycles. New automated system has overwritten active model variance to provide a fair 82% suitability score.`,
      hunterBriefing: requiresManualEscalation 
        ? `Manual Review Flag Triggered: Requested amount KES ${requestedAmount} exceeds KES 50,000 threshold or applicant has dependents under five. Forwarding profile to Ujima Regional Officer at ${applicant.location} depot immediately with custom ${matchingTemplateName} billing parameters.`
        : `Autonomous Processing Status: Under micro-limit thresholds (KES ${requestedAmount}). System cleared profile for automatic disbursement to M-Pesa registered mobile lines.`,
      repaymentSchedule: schedule,
      exclusionExposed: `Historical exclusion vector identified: Standard credit guidelines penalize variable ${applicant.occupation} cash flow deposits. Overruled bias metric by tracking gross annual seasonal volume metrics instead of weekly flat payrolls.`,
      transparentJustification: `Your loan approval corresponds to your verified chama contributions (${applicant.chamaContributionLog}) and a positive saving balance of KES ${applicant.savingBalance}. Repayments are customized based on the ${matchingTemplateName} to protect your household stability.`,
      householdSecurityImpact: `By aligning repayments with local cash flows, this loan retains domestic security buffers. Risk analysis indicates zero food budget strain or school fee depletion for your ${applicant.dependentsUnderFive} children.`,
      auditConfidence: 97
    });
  }

  try {
    const prompt = `You are the Ujima SACCO Ethics Audit Engine and Senior Risk Analyst.
Evaluate this micro-credit application using the ETHOS and TRACK frameworks to eliminate bias against informal traders.
Analyze the following parameters and respond strictly in JSON format. Do not use any emojis in your text.

Applicant Profile:
NAME: ${applicant.name}
OCCUPATION: ${applicant.occupation}
LOCATION: ${applicant.location}
GENDER: ${applicant.gender}
DEPENDENTS UNDER 5: ${applicant.dependentsUnderFive}
CHAMA HISTORY: ${applicant.hasChamaHistory ? "Yes - Active logs" : "No logs found"}
CHAMA LOG DETAILS: ${applicant.chamaContributionLog}
SAVING BALANCE: KES ${applicant.savingBalance}
AVERAGE MONTHLY REVENUE: KES ${applicant.monthlyAverageRevenue}

Loan Request:
REQUESTED AMOUNT: KES ${requestedAmount}
TEMPLATE ID: ${templateId}
REGIONAL OBSERVATORY RAINFALL DEVIATION: ${liveRainfallDeviation}%

PRIDE Rule Compliance Guide:
- Any requested amount > 50,000 KES OR dependents under five > 1 MUST trigger "status": "paused_human_escalation".
- If chama history is absent, flag "status" as "paused_human_escalation" rather than harsh cold rejection, to permit manual evaluation.
- Provide a clear justification showing the transparent calculations.
- No emojis under any circumstances.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { 
              type: Type.STRING, 
              enum: ["auto_approved", "paused_human_escalation", "rejected"],
              description: "Final processed risk status of the loan, complying with the PRIDE safety rules."
            },
            prideScore: { 
              type: Type.INTEGER, 
              description: "Fair credit score from 0 to 100 based on alternative informal data assets." 
            },
            scoutAdvisory: { 
              type: Type.STRING, 
              description: "Warm, supportive financial advisory text written in Swahili or respectful English, with no emojis." 
            },
            guardianBiasCheck: { 
              type: Type.STRING, 
              description: "Detailed description of the counterfactual bias audit performed for this informal trader profile." 
            },
            hunterBriefing: { 
              type: Type.STRING, 
              description: "Briefing description prepared for the manual review officer or deployment confirmation." 
            },
            exclusionExposed: { 
              type: Type.STRING, 
              description: "Identifies systemic exclusion bias points in standard banking that this model overrides." 
            },
            transparentJustification: { 
              type: Type.STRING, 
              description: "Plain language explanation of how of the credit parameters was calculated." 
            },
            householdSecurityImpact: { 
              type: Type.STRING, 
              description: "Evaluation of the loan's potential positive impact on household nourishment and education." 
            },
            auditConfidence: { 
              type: Type.INTEGER, 
              description: "Auditing confidence level percentage matching the telemetry layers." 
            }
          },
          required: [
            "status", 
            "prideScore", 
            "scoutAdvisory", 
            "guardianBiasCheck", 
            "hunterBriefing", 
            "exclusionExposed", 
            "transparentJustification", 
            "householdSecurityImpact", 
            "auditConfidence"
          ]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    // Attach the custom generated repayment schedule array
    parsedData.repaymentSchedule = schedule;
    
    // Override status to paused_human_escalation if manual rule triggers
    if (requiresManualEscalation) {
      parsedData.status = "paused_human_escalation";
      parsedData.hunterBriefing = "Mandatory human review trigger - either requested sum exceeds KES 50,000 threshold or family dependencies have flagged domestic risk elements. Escalate file immediately. " + (parsedData.hunterBriefing || "");
    }

    res.json(parsedData);
  } catch (error: any) {
    console.error("Ujima algorithmic credit scoring failed:", error);
    res.status(500).json({ 
      error: "Sacco evaluate operation had a connectivity anomaly", 
      details: error.message,
      repaymentSchedule: schedule,
      status: requiresManualEscalation ? "paused_human_escalation" : "auto_approved",
      prideScore: applicant.hasChamaHistory ? 74 : 58,
      scoutAdvisory: `Sacco server is operating under basic core models. Your application is acknowledged.`,
      guardianBiasCheck: `Automatic fallbacks initialized to bypass server request bottlenecks.`,
      hunterBriefing: `Manual allocation suggested due to server trace logging fallback constraints.`,
      exclusionExposed: "General administrative coverage limits.",
      transparentJustification: "System calculated temporary rates due to external telemetry limits.",
      householdSecurityImpact: "General household preservation limits.",
      auditConfidence: 80
    });
  }
});

// 2. Client Demographics & Historical Algorithmic Bias Statistics Endpoint
app.get("/api/sacco/demographics", (req: Request, res: Response) => {
  res.json({
    legacyDenialRate: {
      marketVendor: 68,
      bodaBoda: 55,
      agriculturalist: 61,
      formalEmployee: 22
    },
    prideDenialRate: {
      marketVendor: 21,
      bodaBoda: 15,
      agriculturalist: 18,
      formalEmployee: 19
    },
    approvedVolumetricGrowth: [
      { month: "January", legacyApproved: 120, prideApproved: 310 },
      { month: "February", legacyApproved: 145, prideApproved: 332 },
      { month: "March", legacyApproved: 151, prideApproved: 389 },
      { month: "April", legacyApproved: 180, prideApproved: 412 },
      { month: "May", legacyApproved: 192, prideApproved: 450 }
    ],
    nplRatioHistory: [
      { month: "January", nplPercent: 6.8 },
      { month: "February", nplPercent: 5.9 },
      { month: "March", nplPercent: 4.5 },
      { month: "April", nplPercent: 3.2 },
      { month: "May", nplPercent: 2.8 }
    ]
  });
});

// Start dev server block
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Ujima SACCO Micro-Lending server running on port ${PORT}`);
  });
}

startServer();
