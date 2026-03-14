import React, { useState, useRef, useCallback } from 'react';
import { 
  Upload, 
  Leaf, 
  AlertTriangle, 
  CheckCircle2, 
  Info, 
  RefreshCw, 
  Camera,
  ChevronRight,
  ShieldCheck,
  Zap,
  Microscope
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { analyzeLeafImage } from './services/gemini';
import { DiagnosisResult, AnalysisState } from './types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisState>({
    loading: false,
    error: null,
    result: null,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setAnalysis(prev => ({ ...prev, error: 'Please upload a valid image file.' }));
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      setImage(base64);
      setAnalysis({ loading: true, error: null, result: null });

      try {
        const result = await analyzeLeafImage(base64, file.type);
        setAnalysis({ loading: false, error: null, result });
      } catch (err) {
        setAnalysis({ 
          loading: false, 
          error: err instanceof Error ? err.message : 'An unexpected error occurred.', 
          result: null 
        });
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageUpload(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleImageUpload(file);
  };

  const reset = () => {
    setImage(null);
    setAnalysis({ loading: false, error: null, result: null });
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#1A1A1A] font-sans selection:bg-emerald-100">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-black/5 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
              <Microscope size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">AgriScan</h1>
              <p className="text-[10px] uppercase tracking-widest text-emerald-600 font-bold">AI Pathologist</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-6 text-sm font-medium text-black/60">
            <a href="#" className="hover:text-emerald-600 transition-colors">Dashboard</a>
            <a href="#" className="hover:text-emerald-600 transition-colors">History</a>
            <a href="#" className="hover:text-emerald-600 transition-colors">Resources</a>
          </div>
          <button className="px-4 py-2 bg-black text-white rounded-full text-sm font-medium hover:bg-black/80 transition-all active:scale-95">
            Connect Expert
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          
          {/* Left Column: Upload & Preview */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-4xl font-bold tracking-tight leading-tight">
                Identify crop diseases <br />
                <span className="text-emerald-600">in seconds.</span>
              </h2>
              <p className="text-black/50 text-lg max-w-md">
                Upload a clear photo of the affected leaf. Our AI analyzes patterns, 
                textures, and discoloration to provide an expert diagnosis.
              </p>
            </div>

            <div 
              onDragOver={(e) => e.preventDefault()}
              onDrop={onDrop}
              className={cn(
                "relative aspect-square sm:aspect-video lg:aspect-square rounded-3xl border-2 border-dashed transition-all duration-500 overflow-hidden group",
                image ? "border-emerald-500/50 bg-white" : "border-black/10 bg-white hover:border-emerald-500/50 hover:bg-emerald-50/30"
              )}
            >
              {!image ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                  <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mb-6 group-hover:scale-110 transition-transform duration-500">
                    <Upload size={32} />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Drop leaf image here</h3>
                  <p className="text-black/40 text-sm mb-8">Supports JPG, PNG up to 10MB</p>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="px-8 py-3 bg-emerald-600 text-white rounded-full font-semibold shadow-xl shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-95 flex items-center gap-2"
                  >
                    <Camera size={20} />
                    Take or Select Photo
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={onFileChange} 
                    accept="image/*" 
                    className="hidden" 
                  />
                </div>
              ) : (
                <>
                  <img 
                    src={image} 
                    alt="Uploaded leaf" 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      onClick={reset}
                      className="px-6 py-2 bg-white text-black rounded-full font-semibold shadow-xl hover:bg-gray-100 transition-all active:scale-95"
                    >
                      Change Image
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: ShieldCheck, label: "Expert Verified", color: "text-blue-600", bg: "bg-blue-50" },
                { icon: Zap, label: "Instant Results", color: "text-amber-600", bg: "bg-amber-50" },
                { icon: Leaf, label: "All Crops", color: "text-emerald-600", bg: "bg-emerald-50" },
              ].map((item, i) => (
                <div key={i} className={cn("p-4 rounded-2xl flex flex-col items-center text-center gap-2", item.bg)}>
                  <item.icon size={20} className={item.color} />
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Analysis Results */}
          <div className="lg:sticky lg:top-32">
            <AnimatePresence mode="wait">
              {analysis.loading ? (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-white rounded-3xl p-12 border border-black/5 shadow-sm text-center space-y-8"
                >
                  <div className="relative w-24 h-24 mx-auto">
                    <div className="absolute inset-0 border-4 border-emerald-100 rounded-full" />
                    <motion.div 
                      className="absolute inset-0 border-4 border-emerald-600 rounded-full border-t-transparent"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center text-emerald-600">
                      <Microscope size={32} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold">Analyzing Pathogens...</h3>
                    <p className="text-black/40">Our AI is scanning for visual biomarkers and disease patterns.</p>
                  </div>
                  <div className="flex flex-col gap-3 max-w-xs mx-auto">
                    {["Scanning textures", "Identifying crop species", "Matching disease database"].map((step, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm font-medium opacity-60">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                        {step}
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : analysis.result ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6"
                >
                  {/* Diagnosis Card */}
                  <div className="bg-white rounded-3xl p-8 border border-black/5 shadow-sm space-y-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs uppercase tracking-widest">
                          <CheckCircle2 size={14} />
                          Analysis Complete
                        </div>
                        <h3 className="text-3xl font-bold text-emerald-900">{analysis.result.diagnosis}</h3>
                        <p className="text-black/40 font-medium">Detected in {analysis.result.cropName}</p>
                      </div>
                      <div className={cn(
                        "px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider",
                        analysis.result.severity === 'Severe' ? "bg-red-50 text-red-600" :
                        analysis.result.severity === 'Moderate' ? "bg-amber-50 text-amber-600" :
                        "bg-emerald-50 text-emerald-600"
                      )}>
                        {analysis.result.severity} Severity
                      </div>
                    </div>

                    <div className="h-px bg-black/5" />

                    <div className="space-y-4">
                      <h4 className="font-bold flex items-center gap-2">
                        <Info size={18} className="text-blue-600" />
                        Observed Symptoms
                      </h4>
                      <div className="grid gap-2">
                        {analysis.result.symptoms.map((symptom, i) => (
                          <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl text-sm font-medium">
                            <div className="w-1.5 h-1.5 rounded-full bg-black/20" />
                            {symptom}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Recommendations Card */}
                  <div className="bg-emerald-900 rounded-3xl p-8 text-white shadow-2xl shadow-emerald-900/20 space-y-8">
                    <div className="space-y-2">
                      <h4 className="text-2xl font-bold">Farmer Recommendations</h4>
                      <p className="text-emerald-200/60 text-sm">Actionable steps to treat and prevent further spread.</p>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-3">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Immediate Actions</p>
                        <div className="space-y-2">
                          {analysis.result.recommendations.immediateSteps.map((step, i) => (
                            <div key={i} className="flex items-start gap-3 group">
                              <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 group-hover:scale-150 transition-transform" />
                              <p className="text-sm leading-relaxed">{step}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Organic Treatment</p>
                          <ul className="space-y-2 text-sm text-emerald-100/80">
                            {analysis.result.recommendations.organic.map((item, i) => (
                              <li key={i} className="flex items-center gap-2">
                                <ChevronRight size={12} className="text-emerald-400" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="space-y-3">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Chemical Options</p>
                          <ul className="space-y-2 text-sm text-emerald-100/80">
                            {analysis.result.recommendations.chemical.map((item, i) => (
                              <li key={i} className="flex items-center gap-2">
                                <ChevronRight size={12} className="text-emerald-400" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={reset}
                      className="w-full py-4 bg-white text-emerald-900 rounded-2xl font-bold hover:bg-emerald-50 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                    >
                      <RefreshCw size={18} />
                      New Analysis
                    </button>
                  </div>
                </motion.div>
              ) : analysis.error ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-50 rounded-3xl p-8 border border-red-100 text-center space-y-6"
                >
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center text-red-600 mx-auto">
                    <AlertTriangle size={32} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-red-900">Analysis Failed</h3>
                    <p className="text-red-700/60 text-sm">{analysis.error}</p>
                  </div>
                  <button 
                    onClick={reset}
                    className="px-8 py-3 bg-red-600 text-white rounded-full font-semibold hover:bg-red-700 transition-all active:scale-95"
                  >
                    Try Again
                  </button>
                </motion.div>
              ) : (
                <div className="hidden lg:flex flex-col items-center justify-center h-full text-center p-12 border-2 border-dashed border-black/5 rounded-3xl">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-black/20 mb-4">
                    <Leaf size={32} />
                  </div>
                  <h3 className="font-bold text-black/20">Awaiting Input</h3>
                  <p className="text-black/10 text-sm">Upload an image to begin the diagnostic process.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-black/5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 opacity-40 grayscale">
            <Microscope size={20} />
            <span className="font-bold tracking-tight">AgriScan AI</span>
          </div>
          <p className="text-xs text-black/30 font-medium">
            &copy; 2026 AgriScan Technologies. For informational purposes only. Consult local experts for critical decisions.
          </p>
          <div className="flex gap-4 text-xs font-bold uppercase tracking-widest text-black/40">
            <a href="#" className="hover:text-emerald-600">Privacy</a>
            <a href="#" className="hover:text-emerald-600">Terms</a>
            <a href="#" className="hover:text-emerald-600">API</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
