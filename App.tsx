import React, { useState, useRef, useEffect } from 'react';
import { GenerationStyle, GeneratedIP } from './types';
import { generateBackstory, generateVariantImage } from './services/geminiService';
import { VariantCard } from './components/VariantCard';

// Placeholder image in case they don't have one handy immediately (using a generic red abstract shape)
// In a real scenario, we'd force upload.
const PLACEHOLDER_IMG = "https://picsum.photos/seed/cobob/400/400"; 

const App: React.FC = () => {
  const [refImage, setRefImage] = useState<string | null>(null);
  const [generatedIPs, setGeneratedIPs] = useState<GeneratedIP[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<GenerationStyle>(GenerationStyle.DRONE_PILOT);
  const [customPrompt, setCustomPrompt] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle file upload
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setRefImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!refImage) {
      alert("Please upload the original COBOB reference image first!");
      return;
    }

    setIsLoading(true);

    try {
      // 1. Generate Text and Image in parallel for speed
      const [storyData, imageUrl] = await Promise.all([
        generateBackstory(selectedStyle),
        generateVariantImage(refImage, selectedStyle, customPrompt)
      ]);

      const newIP: GeneratedIP = {
        id: Date.now().toString(),
        imageUrl: imageUrl,
        name: storyData.name,
        role: storyData.role,
        backstory: storyData.backstory,
        style: selectedStyle,
        createdAt: Date.now(),
      };

      setGeneratedIPs(prev => [newIP, ...prev]);

    } catch (error) {
      console.error("Generation failed", error);
      alert("Failed to generate IP variant. Please try again. Make sure your API Key is valid.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = (ip: GeneratedIP) => {
    const link = document.createElement('a');
    link.href = ip.imageUrl;
    link.download = `${ip.name.replace(/\s+/g, '_')}_${ip.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-white selection:bg-orange-500 selection:text-white">
      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-[#0B0F19]/90 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-orange-500 to-red-600 rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/20">
              <span className="font-bold text-xl">L</span>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Luminova <span className="text-orange-500">Studios</span></h1>
              <p className="text-xs text-slate-400">IP Generation Lab</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4 text-sm font-medium text-slate-400">
             <span>Gemini 2.5 Powered</span>
             <span className="w-1 h-1 rounded-full bg-slate-600"></span>
             <span>Multimodal</span>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Controls & Reference */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Reference Image Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
              Input Reference
            </h2>
            
            <div 
              className="relative aspect-square rounded-xl bg-slate-950 border-2 border-dashed border-slate-700 hover:border-orange-500/50 transition-colors flex flex-col items-center justify-center overflow-hidden cursor-pointer group"
              onClick={() => fileInputRef.current?.click()}
            >
              {refImage ? (
                <>
                  <img src={refImage} alt="Reference" className="w-full h-full object-contain p-2" />
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-sm font-medium text-white">Click to Change</span>
                  </div>
                </>
              ) : (
                <div className="text-center p-6">
                  <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-500">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                  </div>
                  <p className="text-sm text-slate-300 font-medium">Upload COBOB Source</p>
                  <p className="text-xs text-slate-500 mt-2">Required for variation generation</p>
                </div>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleImageUpload} 
            />
          </div>

          {/* Controls */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
             <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
              Configuration
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2">Style Preset</label>
                <select 
                  value={selectedStyle}
                  onChange={(e) => setSelectedStyle(e.target.value as GenerationStyle)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
                >
                  {Object.values(GenerationStyle).map((style) => (
                    <option key={style} value={style}>{style}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2">Custom Modifier (Optional)</label>
                <textarea 
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="e.g. Holding a sparkler, wearing sunglasses..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all h-24 resize-none"
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={isLoading || !refImage}
                className={`w-full py-4 rounded-xl font-bold text-sm tracking-wide shadow-lg transition-all transform active:scale-95 flex items-center justify-center gap-2
                  ${isLoading || !refImage 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-400 hover:to-red-500 text-white shadow-orange-900/20'
                  }`}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating Assets...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                    Generate Variations
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Generated Assets</h2>
            <span className="text-sm text-slate-500">{generatedIPs.length} variants created</span>
          </div>

          {generatedIPs.length === 0 ? (
            <div className="border border-slate-800 border-dashed rounded-2xl h-96 flex flex-col items-center justify-center text-slate-500">
               <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mb-6">
                  <svg className="w-10 h-10 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
               </div>
               <h3 className="text-lg font-medium text-slate-300">No Assets Generated Yet</h3>
               <p className="text-sm mt-2 max-w-md text-center">Upload the COBOB reference image on the left and select a style to begin expanding the Luminova IP universe.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {generatedIPs.map((ip) => (
                <VariantCard key={ip.id} data={ip} onDownload={handleDownload} />
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
};

export default App;
