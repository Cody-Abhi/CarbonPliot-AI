import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini API client securely
let ai: GoogleGenAI | null = null;
const api_key = process.env.GEMINI_API_KEY;

if (api_key && api_key !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: api_key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("SUCCESS: GoogleGenAI client successfully initialized.");
  } catch (err) {
    console.error("ERROR: Failed to initialize GoogleGenAI client:", err);
  }
} else {
  console.warn(
    "WARNING: GEMINI_API_KEY environment variable is missing or using placeholder. CarbonPilot AI will run in mock-intelligence fallback mode."
  );
}

// ==========================================
// API Endpoint: AI Sustainability Coach Chat
// ==========================================
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, currentFootprint, username } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages array provided." });
    }

    const userName = username || "Sustainability Champ";
    const footprintStr = currentFootprint ? `${currentFootprint.toFixed(1)} kg CO2/month` : "unknown yet";

    // System instruction to prime the coach
    const systemInstruction = `You are "Aero", the elite, highly motivational CarbonPilot AI Sustainability Coach. 
Your goal is to guide ${userName} on their carbon reduction journey.
The user's current estimated footprint is ${footprintStr}.
Your personality is enthusiastic, friendly, extremely knowledgeable in environmental science, and practical. 
Avoid extremely long prose; keep suggestions actionable, specific, and divided into digestible bullet points or micro-sections. 
If the user asks questions, answer scientifically but with accessible analogies. Encourage them to complete their Weekly Missions. 
Always remain positive and end with a short encouraging catchphrase!`;

    let aiReplyText = "";
    if (ai) {
      try {
        const formattedThread = messages.map(msg => 
          `${msg.sender === "user" ? "User" : "Coach Aero"}: ${msg.text}`
        ).join("\n");

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: `${formattedThread}\nCoach Aero:`,
          config: {
            systemInstruction,
            temperature: 0.7,
          }
        });

        if (response.text) {
          aiReplyText = response.text;
        }
      } catch (geminiErr) {
        console.warn("Gemini API error in /api/chat, falling back to heuristics:", geminiErr);
      }
    }

    if (aiReplyText) {
      return res.json({ reply: aiReplyText });
    } else {
      // Elegant mock intelligence offline fallback based on the user's message
      const lastUserMessage = messages[messages.length - 1]?.text?.toLowerCase() || "";
      let mockReply = "";

      if (lastUserMessage.includes("hello") || lastUserMessage.includes("hi")) {
        mockReply = `Hello ${userName}! 👋 I am **Coach Aero**, your AI Climate Guide. I'm operating in Sandbox mode right now, but I'm ready to help! To make an immediate impact today:
• Try reducing shower times by just 2 minutes. This saves ~15 kg CO2 and 400 gallons of water monthly!
• Turn off power strips when leaving.
What specific category (Transportation, Food, Energy) would you like to tackle next? 🚀`;
      } else if (lastUserMessage.includes("transport") || lastUserMessage.includes("car") || lastUserMessage.includes("drive")) {
        mockReply = `Car emissions represent the single largest carbon source for many householders! 🚗 
• **Public Transit Boost**: Commuting via train or metro cuts emissions by over **85%** compared to driving a standard petrol vehicle.
• **Tire Pressure Hack**: Keeping tires inflated saves about 3% in fuel economy and prevents unnecessary tire wear emissions.
Keep up the awareness, ${userName}! Every mile saved of driving matters. 🌍`;
      } else if (lastUserMessage.includes("eat") || lastUserMessage.includes("food") || lastUserMessage.includes("vegan") || lastUserMessage.includes("meat")) {
        mockReply = `Food choice is a massive sustainability lever! 🥗
• **Red Meat vs Plants**: Beef produces ~15x the emissions of beans or lentils per gram of protein.
• **Meatless Mondays**: Skipping meat just 1 day a week reduces your food footprint by about **15%** (~350 kg CO2 saved annually).
Small adjustments can have a major, appetizing impact! What's your favorite plant-based dish? 🥑`;
      } else {
        mockReply = `Great direction! 🌟 In general, the road to sustainability is built on progressive steps:
1. **Optimize Energy**: Switch to LED bulbs (lasts 25x longer and uses 75% less energy).
2. **Wash Cold**: Doing laundry at 30°C/Cold water saves 75% of the machine's energy footprint per load.
3. **Refuse and Reuse**: Fast fashion is highly water and carbon-intensive. Choose quality over quantity!
Keep tracking your stats on the CarbonPilot dashboard! Small Actions. Big Impact! ⚡`;
      }

      return res.json({ reply: mockReply });
    }
  } catch (error: any) {
    console.error("Error in AI Chat service:", error);
    res.json({
      reply: "Oops, my climate engines encountered a small turbulence! Let's keep working together to find ways to reduce your energy bill."
    });
  }
});

// ==========================================
// API Endpoint: Sunday Weekly Summary & Tips
// ==========================================
app.post("/api/weekly-summary", async (req, res) => {
  try {
    const { logs, monthlyTarget, username } = req.body;
    
    const userLogs = Array.isArray(logs) ? logs : [];
    const name = username || "Eco Pilot";
    const target = monthlyTarget || 350;
    const weeklyTarget = parseFloat((target / 4).toFixed(1));
    const weeklyBaseline = 140; // baseline unmitigated carbon footprint for average citizen/week
    
    // Determine past 7 days of logs.
    // To make it robust across any sandbox context, we anchor to the latest log or current date
    const dateTimestamps = userLogs.map(l => new Date(l.date).getTime()).filter(t => !isNaN(t));
    const referenceTime = dateTimestamps.length > 0 ? Math.max(...dateTimestamps) : new Date().getTime();
    const oneWeekMs = 7 * 24 * 60 * 60 * 1000;
    
    const weeklyLogs = userLogs.filter(l => {
      const logTime = new Date(l.date).getTime();
      return !isNaN(logTime) && (referenceTime - logTime) <= oneWeekMs;
    });

    // Category weekly totals
    const categoryBreakdown = {
      transportation: 0,
      food: 0,
      energy: 0,
      shopping: 0
    };

    weeklyLogs.forEach(l => {
      if (categoryBreakdown[l.category] !== undefined) {
        categoryBreakdown[l.category] += l.carbonEmission;
      }
    });

    // Round the decimals
    categoryBreakdown.transportation = parseFloat(categoryBreakdown.transportation.toFixed(1));
    categoryBreakdown.food = parseFloat(categoryBreakdown.food.toFixed(1));
    categoryBreakdown.energy = parseFloat(categoryBreakdown.energy.toFixed(1));
    categoryBreakdown.shopping = parseFloat(categoryBreakdown.shopping.toFixed(1));

    const weeklyEmissions = parseFloat(weeklyLogs.reduce((sum, l) => sum + l.carbonEmission, 0).toFixed(1));
    const savedCo2 = parseFloat(Math.max(0, weeklyBaseline - weeklyEmissions).toFixed(1));
    const percentOfTargetUsed = parseFloat(Math.min(200, (weeklyEmissions / weeklyTarget) * 100).toFixed(1));

    let status: "excellent" | "good" | "over_budget" = "good";
    if (percentOfTargetUsed <= 70) {
      status = "excellent";
    } else if (percentOfTargetUsed > 100) {
      status = "over_budget";
    }

    // Determine highest emission category for tips personalization
    let maxCategory: "transportation" | "food" | "energy" | "shopping" = "transportation";
    let maxVal = -1;
    for (const [cat, val] of Object.entries(categoryBreakdown)) {
      if (val > maxVal) {
        maxVal = val;
        maxCategory = cat as any;
      }
    }

    let parsedWeeklySummary = null;
    if (ai) {
      try {
        const prompt = `Review this user's carbon footprint logs from the past week.
User: ${name}
Weekly Carbon Budget Target: ${weeklyTarget} kg CO2 (derived from monthly target: ${target} kg CO2)
Actual Weekly Emissions Logged: ${weeklyEmissions} kg CO2
Weekly Baseline unmitigated average: ${weeklyBaseline} kg CO2
Saved CO2 compared to baseline: ${savedCo2} kg CO2
Percentage of Budget Used: ${percentOfTargetUsed}%
Category Breakdown: Transportation: ${categoryBreakdown.transportation} kg, Diet: ${categoryBreakdown.food} kg, Energy: ${categoryBreakdown.energy} kg, Shopping: ${categoryBreakdown.shopping} kg.
Your highest category of emissions was ${maxCategory}.

Provide a weekly summary review:
1. Provide a customized, high-fidelity aiAnalysis of their performance (2-3 sentences), encouraging or pointing out specific improvements.
2. Provide exactly 3 highly actionable, specific green tips for the week ahead based on their profile, focusing especially on their highest carbon categories (or general sustainable actions). Keep titles punchy and describe concrete actions and clear impact values, e.g., 'Saves 8.4 kg CO2 / week'.

Your response must strictly match the following JSON format.`;

        const responseSchema = {
          type: Type.OBJECT,
          properties: {
            weeklyEmissions: { type: Type.NUMBER },
            weeklyTarget: { type: Type.NUMBER },
            savedCo2: { type: Type.NUMBER },
            percentOfTargetUsed: { type: Type.NUMBER },
            status: { type: Type.STRING },
            categoryBreakdown: {
              type: Type.OBJECT,
              properties: {
                transportation: { type: Type.NUMBER },
                food: { type: Type.NUMBER },
                energy: { type: Type.NUMBER },
                shopping: { type: Type.NUMBER }
              },
              required: ["transportation", "food", "energy", "shopping"]
            },
            aiAnalysis: { type: Type.STRING, description: "A high-fidelity, encouraging 2-3 sentence review of this week's progress" },
            tips: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  action: { type: Type.STRING },
                  impact: { type: Type.STRING }
                },
                required: ["id", "title", "category", "action", "impact"]
              }
            }
          },
          required: ["weeklyEmissions", "weeklyTarget", "savedCo2", "percentOfTargetUsed", "status", "categoryBreakdown", "aiAnalysis", "tips"]
        };

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema,
            temperature: 0.3,
          }
        });

        if (response.text) {
          const result = JSON.parse(response.text.trim());
          parsedWeeklySummary = {
            ...result,
            weeklyEmissions,
            weeklyTarget,
            savedCo2,
            percentOfTargetUsed,
            status,
            categoryBreakdown
          };
        }
      } catch (geminiErr) {
        console.warn("Gemini API error in /api/weekly-summary, falling back to heuristics:", geminiErr);
      }
    }

    if (parsedWeeklySummary) {
      return res.json(parsedWeeklySummary);
    }

    // ========================================================
    // Sandbox fallbacks (when Gemini API is operating without key)
    // ========================================================
    let aiAnalysis = "";
    if (status === "excellent") {
      aiAnalysis = `Splendid progress this week, ${name}! You've maintained an extraordinarily low footprint of ${weeklyEmissions} kg CO2, using only ${percentOfTargetUsed}% of your Paris budget. Your commitment to active transitions and efficiency is paying off dividends.`;
    } else if (status === "good") {
      aiAnalysis = `Wonderful effort, ${name}! Your weekly footprint is ${weeklyEmissions} kg CO2, staying safe and balanced within your ${weeklyTarget} kg budget. Focusing on reducing emissions from ${maxCategory} next week will easily lock in your green badge!`;
    } else {
      aiAnalysis = `You've traveled or logged slightly over budget this week at ${weeklyEmissions} kg CO2. Your highest footprint contribution came from ${maxCategory} (${categoryBreakdown[maxCategory]} kg). Don't worry, ${name}! Adopting cold-laundry washes or plant eating this week will snap you right back on target!`;
    }

    // Generate local fallback tips based on their highest category
    const poolOfTips = {
      transportation: [
        { id: "tip-t1", title: "Adopt Hybrid Commutes", category: "transportation", action: "Replace two car driving trips next week with train, metro, or organic active transit.", impact: "Saves ~18.5 kg CO2 / week" },
        { id: "tip-t2", title: "Inflate Tires Properly", category: "transportation", action: "Ensure your car tires are within the specified PSI limit to maximize fuel economy by 3%.", impact: "Saves ~5.2 kg CO2 / week" },
        { id: "tip-t3", title: "Steady Highway Cruise", category: "transportation", action: "Limit rapid acceleration and maintain a consistent speed under 110 km/h.", impact: "Saves ~8.8 kg CO2 / week" }
      ],
      food: [
        { id: "tip-f1", title: "Meatless Mondays Boost", category: "food", action: "Pass on red meat and poultry entirely for two full legacy plant-based vegetarian days.", impact: "Saves ~12.4 kg CO2 / week" },
        { id: "tip-f2", title: "Combat Food Scrap Spills", category: "food", action: "Plan meals weekly and store pantry items tightly to eliminate post-consumer waste decomposing in landfill.", impact: "Saves ~6.1 kg CO2 / week" },
        { id: "tip-f3", title: "Choose Local Organic", category: "food", action: "Shop at your nearby farmers market to save transport shipping fuel footprints.", impact: "Saves ~4.5 kg CO2 / week" }
      ],
      energy: [
        { id: "tip-e1", title: "Wash Laundry in Cold Water", category: "energy", action: "Set your washing machine temperature to cold (30°C) instead of warm/hot cycles.", impact: "Saves ~9.5 kg CO2 / week" },
        { id: "tip-e2", title: "Banish Standby 'Phantom' Loads", category: "energy", action: "Unplug idle screen monitors, chargers, and appliances or use a smart power strip.", impact: "Saves ~4.2 kg CO2 / week" },
        { id: "tip-e3", title: "Tune Thermostat 1°C Offset", category: "energy", action: "Nudge your climate regulator up (cooling) or down (heating) by a single degree.", impact: "Saves ~11.0 kg CO2 / week" }
      ],
      shopping: [
        { id: "tip-s1", title: "Vintage & Repurposed First", category: "shopping", action: "Source your upcoming needs or outfit items through second-hand vintage channels.", impact: "Saves ~22.0 kg CO2 / week" },
        { id: "tip-s2", title: "Banish Single-Use Bags", category: "shopping", action: "Keep sturdy reusable organic cotton totes in your transit bags for grocery trips.", impact: "Saves ~3.8 kg CO2 / week" },
        { id: "tip-s3", title: "Repair Before Retail Replacement", category: "shopping", action: "Mend minor seams or extend the utility of electronic hardware rather than replacing with new units.", impact: "Saves ~16.5 kg CO2 / week" }
      ]
    };

    // Construct exactly 3 tips. Combine highest category with general tips
    const categoryTips = poolOfTips[maxCategory];
    const alternateCategories = Object.keys(poolOfTips).filter(c => c !== maxCategory) as Array<keyof typeof poolOfTips>;
    const helperTip = poolOfTips[alternateCategories[0]][0];

    const tips = [
      categoryTips[0],
      categoryTips[1],
      helperTip
    ];

    return res.json({
      weeklyEmissions,
      weeklyTarget,
      savedCo2,
      percentOfTargetUsed,
      status,
      categoryBreakdown,
      aiAnalysis,
      tips
    });

  } catch (error) {
    console.error("Error in Weekly Summary Service:", error);
    res.status(500).json({ error: "Failed to compile weekly performance summary." });
  }
});

// ==========================================
// API Endpoint: Carbon Twin Simulator
// ==========================================
app.post("/api/simulate", async (req, res) => {
  try {
    const { simulationText, currentFootprint } = req.body;
    if (!simulationText) {
      return res.status(400).json({ error: "Missing simulation trigger text." });
    }

    const baseline = currentFootprint || 450; // default 450 kg CO2/month if none set

    let parsedSimulation = null;
    if (ai) {
      try {
        const prompt = `Perform a complex carbon twin 'what-if' simulation for this scenario: "${simulationText}". 
The user's current baseline carbon footprint is ${baseline} kg CO2 per month.
Analyze the scenario, estimate potential monthly/annual reductions (kg CO2), financial savings (USD/month), tree offset equivalents, and equivalent petrol car kilometers saved.
Return the result structured strictly as JSON matching the requested schema. Provide realistic scientific calculations in the response fields. Do not over-exaggerate results. `;

        const responseSchema = {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A punchy name for the simulation result" },
            monthlyReduction: { type: Type.NUMBER, description: "Estimated monthly carbon footprint reduction in kg CO2" },
            annualReduction: { type: Type.NUMBER, description: "Estimated annual carbon footprint reduction in kg CO2" },
            costSavings: { type: Type.NUMBER, description: "Estimated monthly financial savings in USD" },
            treesEquivalent: { type: Type.NUMBER, description: "Equivalent number of mature trees planted to offset this amount in a year" },
            carKmsSaved: { type: Type.NUMBER, description: "Equivalent car kilometers saved / not driven" },
            aiInterpretation: { type: Type.STRING, description: "A high-fidelity 2-3 sentence explanation of the science and real-world impact of this choice." }
          },
          required: ["title", "monthlyReduction", "annualReduction", "costSavings", "treesEquivalent", "carKmsSaved", "aiInterpretation"]
        };

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema,
            temperature: 0.2,
          },
        });

        const responseText = response.text;
        if (responseText) {
          parsedSimulation = JSON.parse(responseText.trim());
        }
      } catch (geminiErr) {
        console.warn("Gemini API error in /api/simulate, falling back to heuristics:", geminiErr);
      }
    }

    if (parsedSimulation) {
      return res.json(parsedSimulation);
    }

    // Heuristics fallback engine if Gemini API is in sandbox state
    const text = simulationText.toLowerCase();
    let title = "Custom Carbon Twin Mitigation";
    let monthlyReduction = 20;
    let costSavings = 15;
    let aiInterpretation = "By initiating this carbon twin simulation, you've projected real reductions off your baseline footprint.";

    if (text.includes("bike") || text.includes("cycle") || text.includes("walk") || text.includes("transit") || text.includes("bus") || text.includes("train") || text.includes("metro")) {
      title = "Green Transportation Twin";
      monthlyReduction = 45;
      costSavings = 40;
      aiInterpretation = "Replacing petrol driving with zero-emission active transport (like cycling or walking) or high-occupancy buses and trains is the ultimate carbon killer. You entirely erase tailpipe emissions while pocketing substantial fuel and parking savings.";
    } else if (text.includes("vegan") || text.includes("vegetarian") || text.includes("meat-free") || text.includes("plant") || text.includes("beef")) {
      title = "Low-Carbon Dining Twin";
      monthlyReduction = 32;
      costSavings = 25;
      aiInterpretation = "Transitioning part of your diet to plant-based blocks the significant methane emissions, feed production, and deforestation pathways associated with industrial animal agriculture. It's incredibly light on global soils and highly cost-efficient.";
    } else if (text.includes("led") || text.includes("light") || text.includes("electricity") || text.includes("unplug") || text.includes("appliances")) {
      title = "Eco-Efficient Home Twin";
      monthlyReduction = 25;
      costSavings = 18;
      aiInterpretation = "Optimizing household electrical load by adopting LEDs and unplugging phantom leaks directly dampens local grid fuel burning. Residential energy efficiency represents low-hanging fruit with rapid financial and emissions payback.";
    } else if (text.includes("buy") || text.includes("thrift") || text.includes("fashion") || text.includes("shopping") || text.includes("clothes")) {
      title = "Circular Wardrobe & Retail Twin";
      monthlyReduction = 18;
      costSavings = 30;
      aiInterpretation = "Avoiding ultra-fast fashion imports and shopping repurposed or vintage cancels out complex overseas manufacture and cargo shipping emissions. You disrupt the supply chain carbon footprint and support the circular economy.";
    }

    const annualReduction = monthlyReduction * 12;
    const treesEquivalent = Math.round(annualReduction / 22); // average 22kg CO2 per tree per year
    const carKmsSaved = Math.round(monthlyReduction / 0.22); // 0.22kg per km baseline petrol car

    const mockResult = {
      title,
      monthlyReduction,
      annualReduction,
      costSavings,
      treesEquivalent,
      carKmsSaved,
      aiInterpretation: `${aiInterpretation} (Calculated with sandbox precision factors).`
    };

    return res.json(mockResult);

  } catch (error) {
    console.error("Error in Carbon Twin Simulator:", error);
    res.status(500).json({ error: "Failed to run carbon twin simulation." });
  }
});

// ==========================================
// API Endpoint: EcoLife Copilot Daily Plan
// ==========================================
app.post("/api/copilot/plan", async (req, res) => {
  try {
    const { userProfile, logs, memory } = req.body;
    
    const username = userProfile?.name || "Abhi";
    const curFootprint = logs ? logs.reduce((acc: number, curr: any) => acc + curr.carbonEmission, 0) : 180;
    const goalTarget = userProfile?.monthlyFootprintTarget || 350;
    
    // Parse memory statistics to personalize recommendations
    const completedIds = memory?.completedIds || [];
    const ignoredIds = memory?.ignoredIds || [];
    const preferredCategory = memory?.preferredCategory || "";

    const systemInstruction = `You are "Aero Copilot", the personalized behavioral climate optimization engine.
You generate an optimized daily action plan to guide users towards sustainable habits.
Address the user as ${username}. Their current footprint sum is ${curFootprint.toFixed(1)} kg CO2 against a goal of ${goalTarget} kg CO2.
Incorporate memory layer cues: Avoid recommending actions similar to ignored tasks [${ignoredIds.join(", ")}].
Build on completed activities [${completedIds.join(", ")}].
The response MUST strictly adhere to the requested JSON layout. Keep action points very simple, realistic, and highly practical. Avoid excessive technical text.`;

    let parsedCopilotPlan = null;
    if (ai) {
      try {
        const prompt = `Formulate "Today's Climate Plan" for ${username}.
User status parameters:
• Monthly target ceiling: ${goalTarget} kg CO2
• Current calculated footprint: ${curFootprint.toFixed(1)} kg CO2
• Favorite organic category: ${preferredCategory || "None specified"}
• Previous completed/accepted micro-tasks: [${completedIds.join(", ")}]
• Ignored/skipped micro-tasks: [${ignoredIds.join(", ")}]

Generate a targeted score goal (0-100), exactly 3 diverse, actionable guidelines (categorized appropriately), and a custom micro-insight advising on their streak or metrics. Ensure calculated savings values (kg CO2) are scientifically realistic (e.g. 1.2 to 4.5 kg).`;

        const responseSchema = {
          type: Type.OBJECT,
          properties: {
            scoreGoal: { type: Type.NUMBER, description: "Target sustainability score goal for the day (e.g. 90-95)" },
            copilotInsight: { type: Type.STRING, description: "A friendly, personalized morning feedback greeting or trend analysis (2 sentences)" },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "A unique short code like 'cop-walk'" },
                  title: { type: Type.STRING, description: "Action text like 'Walk 2km instead of motor transit'" },
                  category: { type: Type.STRING, description: "transportation, food, energy, or shopping" },
                  saving: { type: Type.NUMBER, description: "Carbon saved in kg CO2" },
                  details: { type: Type.STRING, description: "Brief 1-sentence context on how to complete it easily" }
                },
                required: ["id", "title", "category", "saving", "details"]
              }
            }
          },
          required: ["scoreGoal", "copilotInsight", "recommendations"]
        };

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema,
            temperature: 0.4
          }
        });

        if (response.text) {
          parsedCopilotPlan = JSON.parse(response.text.trim());
        }
      } catch (geminiErr) {
        console.warn("Gemini API error in /api/copilot/plan, falling back to heuristics:", geminiErr);
      }
    }

    if (parsedCopilotPlan) {
      return res.json(parsedCopilotPlan);
    }

    // Heuristics offline/sandbox compilation engine
    let scoreGoal = 90;
    let copilotInsight = `Good morning ${username}! Let's optimize your sustainability timeline today. Based on your active carbon load of ${curFootprint.toFixed(0)} kg, keeping appliance phantom drains low today will yield substantial carbon offsets!`;
    
    // Choose suggestions dynamically to emulate true intelligence
    const allOptions = [
      { id: "cop-walk", title: "Walk or cycle for near-distance trips under 3km", category: "transportation", saving: 1.8, details: "Avoid starting a cold engine for near commutes; active transport reduces tailpipe gases entirely." },
      { id: "cop-veg", title: "Choose a delicious vegetarian lunch alternative", category: "food", saving: 2.1, details: "Swapping beef or dairy for crisp plant grains cuts food-chain agriculture weight by 75%." },
      { id: "cop-cold", title: "Wash a complete load of laundry in cold water", category: "energy", saving: 1.4, details: "90% of a washing machine's electricity goes directly to heating water. Wash at 30°C to bypass it." },
      { id: "cop-unplug", title: "Unplug secondary active monitors when stepping out", category: "energy", saving: 0.8, details: "Phantom standby currents drain up to 10% of household energy. Flick the switch when done!" },
      { id: "cop-reusable", title: "Pack a reusable water canister and grocery tote", category: "shopping", saving: 0.9, details: "Saves raw polymer manufacturing emissions and prevents high logistics shipping offsets." }
    ];

    // Filter out ignored ones to show actual behavioral memory adaptation!
    const filteredOptions = allOptions.filter(opt => !ignoredIds.includes(opt.id));
    const recommendations = filteredOptions.length >= 3 ? filteredOptions.slice(0, 3) : allOptions.slice(0, 3);

    return res.json({
      scoreGoal,
      copilotInsight,
      recommendations
    });

  } catch (err) {
    console.error("Error in EcoLife Copilot plan endpoint:", err);
    res.status(500).json({ error: "Failed to generate copilot everyday roadmap." });
  }
});

// ==========================================
// API Endpoint: Future Purchase Advisor
// ==========================================
app.post("/api/purchase/analyze", async (req, res) => {
  try {
    const { productName, productUrl, screenshotUrl } = req.body;
    
    const searchTarget = productName || "Standard Consumer Good";

    const systemInstruction = `You are "Future Purchase Advisor", an elite intelligence system embedded inside CarbonPilot AI.
Your purpose is to analyze potential merchandise before a user buys, providing absolute environmental transparency.
For any query, estimate realistic scores including Lifespan, Repairability, Energy Efficiency, and Recyclability.
Design a highly robust comparison against two eco-friendly alternatives.
Return the result structured strictly as matching JSON layout. Be critical, highly precise, and provide realistic carbon coefficients.`;

    let parsedPurchaseAnalysis = null;
    if (ai) {
      try {
        const prompt = `Analyze this purchase candidate: "${searchTarget}"
${productUrl ? `Product URL reference: ${productUrl}` : ""}
${screenshotUrl ? `Analyzed visual raw screenshot reference URL: ${screenshotUrl}` : ""}

Evaluate the ecological cost, repairability indexes, and supply chain emissions. Provide a direct Buy, Skip, Rent, or Refurbished recommendation. Suggest two concrete alternatives that feature lower overall carbon footprints.`;

        const responseSchema = {
          type: Type.OBJECT,
          properties: {
            productName: { type: Type.STRING },
            carbonScore: { type: Type.NUMBER, description: "Sustainability score from 0 (terrible) to 100 (carbon negative)" },
            manufacturingImpact: { type: Type.STRING, description: "High, Medium, or Low" },
            expectedLifespan: { type: Type.STRING, description: "Estimate of standard lifespan (e.g. '3 Years', '7 Years')" },
            repairability: { type: Type.STRING, description: "High, Medium, or Low" },
            energyEfficiency: { type: Type.STRING, description: "A+++, A, B, C, N/A, etc." },
            recyclability: { type: Type.STRING, description: "Excellent, Good, Fair, or Low/None" },
            buySkipRecommendation: { type: Type.STRING, description: "Buy, Wait, Skip, Rent Instead, Buy Refurbished, or Upgrade Existing Product" },
            buySkipReason: { type: Type.STRING, description: "A high-integrity explanation for this recommendation (2 sentences)" },
            alternatives: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Alternative brand name or option" },
                  score: { type: Type.NUMBER },
                  saving: { type: Type.STRING, description: "Carbon savings like '-15 kg CO2'" },
                  why: { type: Type.STRING, description: "Key eco advantage" }
                },
                required: ["name", "score", "saving", "why"]
              }
            },
            simulator: {
              type: Type.OBJECT,
              properties: {
                financialImpact: { type: Type.STRING, description: "Financial cost context of ownership details" },
                carbonImpact: { type: Type.STRING, description: "Estimated carbon footprint of manufacture + disposal in kg CO2" },
                ownershipImpact: { type: Type.STRING, description: "Estimated long term energy or maintenance footprint description" }
              },
              required: ["financialImpact", "carbonImpact", "ownershipImpact"]
            }
          },
          required: [
            "productName", "carbonScore", "manufacturingImpact", "expectedLifespan", 
            "repairability", "energyEfficiency", "recyclability", 
            "buySkipRecommendation", "buySkipReason", "alternatives", "simulator"
          ]
        };

        let contents: any = prompt;
        if (screenshotUrl && screenshotUrl.startsWith("data:image/")) {
          const matches = screenshotUrl.match(/^data:([^;]+);base64,(.+)$/);
          if (matches && matches.length === 3) {
            const mimeType = matches[1];
            const base64Data = matches[2];
            contents = {
              parts: [
                {
                  inlineData: {
                    mimeType: mimeType,
                    data: base64Data
                  }
                },
                {
                  text: prompt
                }
              ]
            };
          }
        }

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: contents,
          config: {
            responseMimeType: "application/json",
            responseSchema,
            temperature: 0.3
          }
        });

        if (response.text) {
          parsedPurchaseAnalysis = JSON.parse(response.text.trim());
        }
      } catch (geminiErr) {
        console.warn("Gemini API error in /api/purchase/analyze, falling back to heuristics:", geminiErr);
      }
    }

    if (parsedPurchaseAnalysis) {
      return res.json(parsedPurchaseAnalysis);
    }

    // Heuristics offline fallback engine
    const query = searchTarget.toLowerCase();
    let carbonScore = 65;
    let manufacturingImpact = "Medium";
    let expectedLifespan = "4 Years";
    let repairability = "Medium";
    let energyEfficiency = "B";
    let recyclability = "Fair";
    let buySkipRecommendation = "Buy Refurbished";
    let buySkipReason = "Manufacturing a brand new unit expends high upfront raw assembly energy. Buying an inspected, pre-owned certified device cancels this logistics footprint entirely!";
    
    let alternatives = [
      { name: `Refurbished/Renewed Equivalent`, score: 92, saving: "-25 kg CO2", why: "Erase raw manufacturing and mineral digging impacts completely." },
      { name: `Eco-Certified Green Brand`, score: 85, saving: "-12 kg CO2", why: "Uses 100% PCR recyclable aluminum and biodegradable structural plastics." }
    ];

    let simulator = {
      financialImpact: "Higher upfront purchase cost, but has notable market trade-in resale value later.",
      carbonImpact: "Approximately 80 kg CO2 produced in refinery metallurgy and cargo transport flights.",
      ownershipImpact: "Near-zero active standby current usage, which minimizes your daily utility meter load."
    };

    if (query.includes("macbook") || query.includes("laptop") || query.includes("phone") || query.includes("iphone") || query.includes("computer")) {
      carbonScore = 78;
      manufacturingImpact = "High";
      expectedLifespan = "6 Years";
      repairability = "Low";
      energyEfficiency = "A+";
      recyclability = "Good";
      buySkipRecommendation = "Buy Refurbished";
      buySkipReason = "Manufacturing high-tech computer chips consumes precious lithium, cobalt, and grid power. Seeking a certified refurbished unit saves money and averts 120 kg of initial factory greenhouse gases!";
      alternatives = [
        { name: "Certified Eco-Refurbished Model", score: 91, saving: "-110 kg CO2", why: "Uses zero raw high-temperature metallurgical smelting offsets." },
        { name: "Framework Modular Repairable Laptop", score: 87, saving: "-45 kg CO2", why: "Excellent parts modularity ensures you replace individual modules, ending hardware waste." }
      ];
      simulator = {
        financialImpact: "Premium hardware holding strong residual market trade-in value.",
        carbonImpact: "Roughly 185 kg CO2 upfront factory extraction profile.",
        ownershipImpact: "Ultra-low power processor draws safe levels of standby household current."
      };
    } else if (query.includes("shirt") || query.includes("shoes") || query.includes("jacket") || query.includes("apparel") || query.includes("jeans")) {
      carbonScore = 42;
      manufacturingImpact = "High";
      expectedLifespan = "2 Years";
      repairability = "Medium";
      energyEfficiency = "N/A";
      recyclability = "Low";
      buySkipRecommendation = "Skip";
      buySkipReason = "Fast fashion garments are high in pesticide emissions, shipping paths, and plastic microfibers. Skipping this impulse buying cycle reduces factory waste pressure and preserves soil health.";
      alternatives = [
        { name: "Local Thrift / Repurposed Organic Cotton", score: 94, saving: "-28 kg CO2", why: "No virgin cotton fields, pesticides, or global supply chain voyages." },
        { name: "100% Recycled Post-Consumer Nylon apparel", score: 80, saving: "-14 kg CO2", why: "Derived from ocean ocean-nets, lowering fossil-fuel synthetic pressures." }
      ];
      simulator = {
        financialImpact: "Low cost initially, but high deterioration rate requires rapid replacement buying.",
        carbonImpact: "Saves ~30 kg CO2 in container-ship fuel and synthetic dyeing treatments.",
        ownershipImpact: "Releases dangerous microplastics during washing laundry sessions. Always use washing filters."
      };
    } else if (query.includes("cup") || query.includes("bottle") || query.includes("flask") || query.includes("straw")) {
      carbonScore = 89;
      manufacturingImpact = "Low";
      expectedLifespan = "10 Years";
      repairability = "High";
      energyEfficiency = "N/A";
      recyclability = "Excellent";
      buySkipRecommendation = "Buy";
      buySkipReason = "This highly durable utensil will replace thousands of single-use disposable cups or water flasks, completely neutralizing landfill garbage and petrochemical demand over its 10-year lifespan.";
      alternatives = [
        { name: "Double-walled Titanium Flask", score: 95, saving: "-15 kg CO2 / Year", why: "Virtually indestructible; infinitely recyclable with zero plastic additives." },
        { name: "Locally sourced Clay/Glass Tumbler", score: 88, saving: "-8 kg CO2 / Year", why: "Extremely low thermal kiln firing footprint." }
      ];
      simulator = {
        financialImpact: "Pays for itself inside 2 months by eliminating standard single-use packaging purchases.",
        carbonImpact: "Produces 5 kg CO2 during initial thermoforming and factory pressing.",
        ownershipImpact: "Requires standard warm-water washes, resulting in negligible secondary energy demand."
      };
    }

    return res.json({
      productName: searchTarget,
      carbonScore,
      manufacturingImpact,
      expectedLifespan,
      repairability,
      energyEfficiency,
      recyclability,
      buySkipRecommendation,
      buySkipReason,
      alternatives,
      simulator
    });

  } catch (err) {
    console.error("Error in Future Purchase Advisor API:", err);
    res.status(500).json({ error: "Failed to evaluate product eco metrics." });
  }
});

// Configure Vite middleware or Static files asset serving
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite development server middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Setting up static file serving for production build...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve index.html for SPA router support
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Bind to 0.0.0.0 and port 3000 as mandated
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CarbonPilot Server is live and listening on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
