import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  Search, 
  Link as LinkIcon, 
  Upload, 
  Sparkles, 
  TrendingDown, 
  HelpCircle, 
  RefreshCw, 
  ChevronRight, 
  AlertCircle, 
  Coins, 
  Clock, 
  CheckCircle, 
  FileText 
} from 'lucide-react';

interface Alternative {
  name: string;
  score: number;
  saving: string;
  why: string;
}

interface ProductAnalysis {
  productName: string;
  carbonScore: number;
  manufacturingImpact: string;
  expectedLifespan: string;
  repairability: string;
  energyEfficiency: string;
  recyclability: string;
  buySkipRecommendation: string;
  buySkipReason: string;
  alternatives: Alternative[];
  simulator: {
    financialImpact: string;
    carbonImpact: string;
    ownershipImpact: string;
  };
}

const PRESET_PRODUCTS = [
  { name: "Apple MacBook Air M4", icon: "💻", placeholder: "https://apple.com/macbook-air" },
  { name: "Fast-Fashion Synthetic Shirt", icon: "👕", placeholder: "https://shein.com/cheap-polyester-tee" },
  { name: "Reusable Double-walled Flask", icon: "🥤", placeholder: "https://hydroflask.com/standard-mouth" }
];

export default function PurchaseAdvisor() {
  const [query, setQuery] = useState("");
  const [productUrl, setProductUrl] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<ProductAnalysis | null>(null);
  
  // Drag and drop upload helper states
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  const fetchProductAnalysis = async (customName?: string, customUrl?: string) => {
    setAnalyzing(true);
    setAnalysis(null);
    try {
      const response = await fetch('/api/purchase/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: customName || query || "Standard Commodity",
          productUrl: customUrl || productUrl,
          screenshotUrl: uploadedFile
        })
      });

      if (response.ok) {
        const data = await response.json();
        setAnalysis(data);
      }
    } catch (err) {
      console.error("Failed to analyze product carbon indices:", err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleFileProcess = (file: File) => {
    setUploadedFileName(file.name);
    setQuery(file.name.split('.')[0]); // Autofill filename in search box
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedFile(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileProcess(e.target.files[0]);
    }
  };

  const handlePresetSelect = (preset: typeof PRESET_PRODUCTS[0]) => {
    setQuery(preset.name);
    setProductUrl(preset.placeholder);
    setUploadedFile(null);
    setUploadedFileName(null);
    fetchProductAnalysis(preset.name, preset.placeholder);
  };

  const getRecommendationBadgeStyle = (rec: string) => {
    const r = rec.toLowerCase();
    if (r.includes('buy refurbished') || r.includes('rent')) {
      return 'bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-900/40';
    }
    if (r.includes('buy')) {
      return 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-250 dark:border-emerald-900/40';
    }
    if (r.includes('skip')) {
      return 'bg-red-105 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40';
    }
    return 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900/40';
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8" id="purchase-advisor-content">
      
      {/* Dynamic Header Display */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-150 dark:border-zinc-805 pb-5 gap-4">
        <div className="text-left">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-mono uppercase tracking-widest font-black text-blue-600 dark:text-blue-450">
              Procurement Intelligence
            </span>
          </div>
          <h2 className="text-3xl font-sans font-black tracking-tight text-gray-900 dark:text-white mt-1 flex items-center gap-2">
            Future Purchase Advisor™
          </h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1 font-semibold font-sans">
            Validate manufacturing variables, lifespan indices, and alternate options before checking out shopping carts.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT 5-Cols: Product submission terminal */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Submission Panel */}
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-805 rounded-3xl p-6 shadow-sm space-y-5 text-left">
            <h3 className="text-sm font-semibold uppercase tracking-widest font-mono text-gray-450 dark:text-zinc-550 flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4 text-emerald-500" />
              Query Ingestion Desk
            </h3>

            {/* Direct Input */}
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider font-bold text-gray-400 mb-1.5">Product Title / Keyword</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-gray-400 dark:text-zinc-650">
                    <Search className="w-4.5 h-4.5" />
                  </span>
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Enter product (e.g. iPhone 17, Nike Sneakers, framework, etc.)"
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-gray-50 dark:bg-zinc-950 border border-gray-150 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-zinc-200 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider font-bold text-gray-400 mb-1.5">Manufacturer URL (Optional)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-gray-400 dark:text-zinc-650">
                    <LinkIcon className="w-4.5 h-4.5" />
                  </span>
                  <input
                    type="url"
                    value={productUrl}
                    onChange={(e) => setProductUrl(e.target.value)}
                    placeholder="https://example.com/store/item"
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-gray-50 dark:bg-zinc-950 border border-gray-150 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-zinc-200 font-semibold"
                  />
                </div>
              </div>

              {/* Drag and Drop Screenshot Sandbox */}
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider font-bold text-gray-400 mb-1.5">Upload Receipt or Specification Screenshot</label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all relative flex flex-col items-center justify-center cursor-pointer ${
                    isDragging 
                      ? 'border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/10' 
                      : uploadedFileName 
                      ? 'border-emerald-500/40 bg-gray-50/50 dark:bg-zinc-950/20' 
                      : 'border-gray-200 dark:border-zinc-800 hover:border-emerald-400 bg-gray-50/30'
                  }`}
                >
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  
                  {uploadedFileName ? (
                    <div className="space-y-1">
                      <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950/40 rounded-xl text-emerald-600 dark:text-emerald-400 inline-block">
                        <FileText className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-mono font-bold text-emerald-650 truncate max-w-[200px]">{uploadedFileName}</p>
                      <p className="text-[10px] text-gray-400 font-semibold">Active receipt ready for OCR extraction!</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="p-3 bg-gray-100 dark:bg-zinc-800 rounded-2xl text-gray-400 inline-block">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-gray-700 dark:text-zinc-300">Drag & Drop item specifications</p>
                        <p className="text-[10px] text-gray-400 font-semibold">Or click to select image / receipt PDF</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <button
                disabled={analyzing || !query.trim()}
                onClick={() => fetchProductAnalysis()}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-55 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer border-none"
              >
                {analyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                    Querying Supply Chain Engines...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 shrink-0 fill-white/10" />
                    Trigger Impact Evaluation
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Demo Playground Presets */}
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-805 rounded-3xl p-6 shadow-sm text-left">
            <h4 className="text-[10px] font-mono text-gray-405 dark:text-zinc-550 uppercase tracking-widest font-black mb-3">
              Sandbox Interactive Blueprints
            </h4>
            <div className="grid grid-cols-1 gap-2.5">
              {PRESET_PRODUCTS.map((preset, index) => (
                <button
                  key={index}
                  disabled={analyzing}
                  onClick={() => handlePresetSelect(preset)}
                  className="p-3 bg-gray-50 dark:bg-zinc-950 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/10 border border-gray-150 dark:border-zinc-850 hover:border-emerald-305 dark:hover:border-emerald-900 rounded-2xl flex items-center justify-between text-left transition-all cursor-pointer group disabled:opacity-40"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 w-9 h-9 rounded-xl flex items-center justify-center shadow-inner group-hover:scale-105 transition-all">
                      {preset.icon}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-gray-800 dark:text-zinc-200">{preset.name}</h4>
                      <p className="text-[9px] text-gray-400 font-mono mt-0.5 truncate max-w-[170px]">{preset.placeholder}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-350 dark:text-zinc-500 group-hover:translate-x-1 transition-all shrink-0" />
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT 7-Cols: Analytics & Simulation Display */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {analyzing ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white dark:bg-zinc-900 border border-gray-150 dark:border-zinc-805 rounded-3xl p-8 h-[600px] flex flex-col items-center justify-center text-center space-y-4"
              >
                <div className="w-16 h-16 rounded-3xl bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 flex items-center justify-center text-blue-500">
                  <RefreshCw className="w-8 h-8 animate-spin" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-gray-800 dark:text-zinc-200">Retrieving LCA Carbon Datasets</h4>
                  <p className="text-xs text-gray-500 dark:text-zinc-400 max-w-sm">
                    Cross-referencing supplier bills of materials, scope 3 shipping routes, and recyclable index catalogs...
                  </p>
                </div>
                {/* Visual pulsating lines loader */}
                <div className="flex gap-1.5 w-32 justify-center">
                  <span className="w-2.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </motion.div>
            ) : analysis ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="space-y-6 text-left"
              >
                {/* Result header summary with buy skip recommendation badge */}
                <div className="bg-white dark:bg-zinc-900 border border-gray-150 dark:border-zinc-805 rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-150 dark:border-zinc-800 pb-3.5">
                    <div>
                      <span className="text-[9px] font-mono text-gray-400 dark:text-zinc-500 uppercase tracking-wider font-extrabold">Active Assessment target</span>
                      <h3 className="text-xl font-sans font-black text-gray-900 dark:text-white mt-1">
                        {analysis.productName}
                      </h3>
                    </div>
                    
                    <span className={`px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-wider ${getRecommendationBadgeStyle(analysis.buySkipRecommendation)}`}>
                      {analysis.buySkipRecommendation} Recommended
                    </span>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="p-3 bg-blue-500/10 text-blue-500 rounded-2xl flex-shrink-0 animate-pulse">
                      <Sparkles className="w-5 h-5 fill-blue-500/20" />
                    </div>
                    <p className="text-xs font-semibold text-gray-700 dark:text-zinc-300 leading-relaxed font-sans">
                      {analysis.buySkipReason}
                    </p>
                  </div>
                </div>

                {/* Score and Parameter Metrics Matrix */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Big Circular Score Dial */}
                  <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-805 p-6 rounded-3xl shadow-sm flex flex-col items-center justify-center">
                    <span className="text-[10px] font-mono text-gray-400 dark:text-zinc-500 uppercase tracking-widest font-black self-start">Integrity Coefficient</span>
                    
                    <div className="w-36 h-36 rounded-full border-4 border-gray-50 dark:border-zinc-950 flex flex-col items-center justify-center relative mt-4">
                      <div className="absolute inset-0 rounded-full border-4 border-emerald-500 border-b-transparent animate-spin duration-10000 pointer-events-none" />
                      <span className="text-4xl font-mono font-black text-gray-905 dark:text-white">
                        {analysis.carbonScore}
                      </span>
                      <span className="text-[10px] text-gray-400 uppercase font-mono font-bold mt-1">Carbon Score</span>
                    </div>
                    <p className="text-[10px] text-gray-500 mt-3 font-semibold">Weighted lifecycle load index (0-100)</p>
                  </div>

                  {/* Lifecycle Specifications Metrics List */}
                  <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-805 p-6 rounded-3xl shadow-sm space-y-3 flex flex-col justify-center">
                    <span className="text-[10px] font-mono text-gray-400 dark:text-zinc-500 uppercase tracking-widest font-black">Environmental Metrics</span>
                    
                    <div className="divide-y divide-gray-100 dark:divide-zinc-800/80 text-xs font-semibold">
                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-gray-450 dark:text-zinc-400">Manufacture footprint</span>
                        <span className="text-gray-800 dark:text-zinc-200 uppercase font-mono font-black">{analysis.manufacturingImpact}</span>
                      </div>
                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-gray-450 dark:text-zinc-400">Standard Lifespan</span>
                        <span className="text-gray-800 dark:text-zinc-200 font-mono font-black">{analysis.expectedLifespan}</span>
                      </div>
                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-gray-450 dark:text-zinc-400">Repairability Rating</span>
                        <span className="text-gray-800 dark:text-zinc-200 uppercase font-mono font-black">{analysis.repairability}</span>
                      </div>
                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-gray-450 dark:text-zinc-400">Energy efficiency</span>
                        <span className="text-gray-800 dark:text-zinc-200 font-mono font-black">{analysis.energyEfficiency}</span>
                      </div>
                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-gray-450 dark:text-zinc-400">Polymer recyclability</span>
                        <span className="text-gray-800 dark:text-zinc-200 uppercase font-mono font-black">{analysis.recyclability}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Better Eco-Friendly Alternatives Option list */}
                <div className="bg-white dark:bg-zinc-900 border border-gray-105 dark:border-zinc-805 rounded-3xl p-6 shadow-sm space-y-4">
                  <h4 className="text-xs font-semibold uppercase tracking-widest font-mono text-gray-400 dark:text-zinc-500 flex items-center gap-1.5">
                    <TrendingDown className="w-4 h-4 text-emerald-500 animate-bounce" />
                    Better Eco Alternatives Found
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {analysis.alternatives.map((alt, idx) => (
                      <div 
                        key={idx}
                        className="p-4 bg-emerald-50/20 dark:bg-emerald-950/10 border border-emerald-500/10 rounded-2xl flex flex-col justify-between space-y-4 text-left"
                      >
                        <div className="space-y-1">
                          <h4 className="text-xs font-bold text-gray-800 dark:text-zinc-200 leading-tight">{alt.name}</h4>
                          <p className="text-[11px] text-gray-500 dark:text-zinc-400 leading-normal font-semibold">
                            {alt.why}
                          </p>
                        </div>
                        <div className="flex items-center justify-between border-t border-emerald-500/10 pt-2 text-[10px] font-mono leading-none">
                          <span className="text-emerald-600 dark:text-emerald-450 font-black tracking-normal">Score: {alt.score}/100</span>
                          <span className="text-emerald-600 dark:text-emerald-450 font-extrabold">{alt.saving} saved</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Purchase Impact Simulator Details */}
                <div className="bg-white dark:bg-zinc-900 border border-gray-105 dark:border-zinc-805 rounded-3xl p-6 shadow-sm space-y-4">
                  <h4 className="text-xs font-semibold uppercase tracking-widest font-mono text-gray-400 dark:text-zinc-500">
                    Purchase Impact Simulator™
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {/* Financial */}
                    <div className="p-4 bg-gray-50 dark:bg-zinc-950 rounded-2xl flex gap-3 text-left">
                      <div className="p-2 w-9 h-9 rounded-xl bg-orange-100 dark:bg-orange-950/25 border border-orange-200/20 text-orange-600 dark:text-orange-405 flex items-center justify-center shrink-0">
                        <Coins className="w-5 h-5 shrink-0" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-gray-400">Financial Impact</h4>
                        <p className="text-[11px] text-gray-600 dark:text-zinc-350 leading-relaxed font-semibold">
                          {analysis.simulator.financialImpact}
                        </p>
                      </div>
                    </div>

                    {/* upfront manufacturing */}
                    <div className="p-4 bg-gray-50 dark:bg-zinc-950 rounded-2xl flex gap-3 text-left">
                      <div className="p-2 w-9 h-9 rounded-xl bg-blue-105 dark:bg-blue-955/25 border border-blue-200/20 text-blue-500 flex items-center justify-center shrink-0">
                        <TrendingDown className="w-5 h-5 shrink-0" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-gray-400">Carbon Weight</h4>
                        <p className="text-[11px] text-gray-600 dark:text-zinc-350 leading-relaxed font-semibold">
                          {analysis.simulator.carbonImpact}
                        </p>
                      </div>
                    </div>

                    {/* energy footprint */}
                    <div className="p-4 bg-gray-50 dark:bg-zinc-950 rounded-2xl flex gap-3 text-left">
                      <div className="p-2 w-9 h-9 rounded-xl bg-purple-105 dark:bg-purple-955/25 border border-purple-200/20 text-purple-500 flex items-center justify-center shrink-0">
                        <Clock className="w-5 h-5 shrink-0" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-gray-400">Ownership Cost</h4>
                        <p className="text-[11px] text-gray-600 dark:text-zinc-350 leading-relaxed font-semibold">
                          {analysis.simulator.ownershipImpact}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

              </motion.div>
            ) : (
              <div className="bg-white dark:bg-zinc-900 border border-gray-150 dark:border-zinc-805 rounded-3xl p-8 h-[600px] flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-gray-50 dark:bg-zinc-950 border border-gray-150 dark:border-zinc-850 flex items-center justify-center text-gray-405 dark:text-zinc-400">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <h4 className="text-sm font-bold text-gray-850 dark:text-zinc-200">No Assessment Loaded</h4>
                  <p className="text-xs text-gray-500 dark:text-zinc-400 font-semibold leading-relaxed">
                    Search above, select an interactive prefilled device blueprint, or drag specifications inside the upload bucket to map supply-chain carbon profiles.
                  </p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
}
