
import React, { useState, useCallback } from 'react';
import FileUpload from './components/FileUpload';
import LoadingOverlay from './components/LoadingOverlay';
import { SAMPLE_GARMENTS } from './constants';
import { ImageData, GenerationResult, Garment } from './types';
import { generateOutfitTryOn, imageUrlToBase64 } from './services/geminiService';

const App: React.FC = () => {
  const [personImage, setPersonImage] = useState<ImageData | null>(null);
  const [garmentImage, setGarmentImage] = useState<ImageData | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [history, setHistory] = useState<GenerationResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!personImage || !garmentImage) return;

    setLoading(true);
    setError(null);
    try {
      const resultImageUrl = await generateOutfitTryOn(personImage, garmentImage);
      
      const newResult: GenerationResult = {
        id: Date.now().toString(),
        imageUrl: resultImageUrl,
        timestamp: Date.now(),
        garmentType: garmentImage.mimeType || 'Garment',
      };

      setResult(newResult);
      setHistory(prev => [newResult, ...prev]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate outfit try-on. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSampleSelect = async (garment: Garment) => {
    setLoading(true);
    try {
      const base64Data = await imageUrlToBase64(garment.imageUrl);
      setGarmentImage(base64Data);
    } catch (err) {
      console.error(err);
      setError("Failed to load sample garment.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-inter text-slate-900">
      {/* Header */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <i className="fa-solid fa-wand-magic-sparkles text-white text-sm"></i>
            </div>
            <h1 className="font-outfit font-extrabold text-xl tracking-tight text-slate-900">StyleSwap AI</h1>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <a href="#" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">How it works</a>
            <a href="#" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">Pricing</a>
            <button className="px-4 py-2 bg-slate-900 text-white text-sm font-bold rounded-full hover:bg-slate-800 transition-colors">
              Get Started
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {loading && <LoadingOverlay />}

        {/* Hero Section */}
        {!result && (
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-outfit font-extrabold text-slate-900 mb-4">
              Your Virtual <span className="text-indigo-600 underline decoration-indigo-200">Fitting Room</span>
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg">
              Visualize any outfit on yourself in seconds using the world's most advanced AI image generation.
            </p>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mb-8 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-700">
            <i className="fa-solid fa-circle-exclamation"></i>
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {result ? (
          /* Result View */
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden grid md:grid-cols-2 gap-0 max-w-5xl mx-auto">
              <div className="relative aspect-[3/4] bg-slate-100">
                <img src={result.imageUrl} alt="Result" className="w-full h-full object-cover" />
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-white/90 backdrop-blur rounded-full text-xs font-bold uppercase tracking-wider text-indigo-600 shadow-sm">
                    AI Generated
                  </span>
                </div>
              </div>
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <h3 className="text-3xl font-outfit font-bold text-slate-900 mb-4">You look amazing!</h3>
                <p className="text-slate-600 mb-8 text-lg leading-relaxed">
                  Our AI has seamlessly blended the garment onto your photo. The lighting, shadows, and fabric drape have been optimized for realism.
                </p>
                <div className="space-y-4">
                  <button 
                    onClick={() => window.open(result.imageUrl, '_blank')}
                    className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
                  >
                    <i className="fa-solid fa-download"></i> Download Image
                  </button>
                  <button 
                    onClick={reset}
                    className="w-full py-4 bg-white text-slate-900 border border-slate-200 font-bold rounded-2xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                  >
                    <i className="fa-solid fa-rotate-left"></i> Try Another Outfit
                  </button>
                </div>

                <div className="mt-12 pt-12 border-t border-slate-100">
                   <h4 className="font-bold text-slate-900 mb-4 uppercase text-xs tracking-widest">Outfit Details</h4>
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden">
                        <img src={garmentImage?.previewUrl} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">Custom Styled Garment</p>
                        <p className="text-xs text-slate-500">Perfect fit generated by StyleSwap</p>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Editor View */
          <div className="grid lg:grid-cols-12 gap-8">
            {/* Step 1: Uploads */}
            <div className="lg:col-span-8 space-y-8">
              <div className="grid md:grid-cols-2 gap-6">
                <FileUpload 
                  label="1. Your Photo" 
                  onImageSelect={setPersonImage} 
                  previewUrl={personImage?.previewUrl}
                />
                <FileUpload 
                  label="2. The Garment" 
                  onImageSelect={setGarmentImage} 
                  previewUrl={garmentImage?.previewUrl}
                />
              </div>

              {/* Sample Garments */}
              <div>
                <h3 className="text-lg font-outfit font-bold text-slate-900 mb-4">Don't have a garment photo? Try our picks:</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {SAMPLE_GARMENTS.map((garment) => (
                    <div 
                      key={garment.id}
                      onClick={() => handleSampleSelect(garment)}
                      className={`group relative aspect-square rounded-2xl overflow-hidden cursor-pointer border-2 transition-all 
                        ${garmentImage?.previewUrl === garment.imageUrl ? 'border-indigo-600 ring-4 ring-indigo-50' : 'border-transparent hover:border-slate-300'}
                      `}
                    >
                      <img src={garment.imageUrl} alt={garment.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-3">
                        <p className="text-white text-[10px] font-bold uppercase tracking-wider">{garment.type}</p>
                        <p className="text-white text-xs font-semibold truncate">{garment.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar Controls */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 sticky top-24">
                <h3 className="text-lg font-outfit font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <i className="fa-solid fa-sliders text-indigo-600"></i> Generation Options
                </h3>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Preserve Features</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button className="py-2 px-3 bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold rounded-xl">Background</button>
                      <button className="py-2 px-3 bg-white border border-slate-200 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-50">Pose</button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Style Strength</label>
                    <input type="range" className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
                    <div className="flex justify-between mt-1">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Natural</span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Enhanced</span>
                    </div>
                  </div>

                  <button 
                    disabled={!personImage || !garmentImage}
                    onClick={handleGenerate}
                    className={`w-full py-4 font-outfit font-extrabold text-lg rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3
                      ${!personImage || !garmentImage 
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-[1.02] shadow-indigo-100'}
                    `}
                  >
                    <i className="fa-solid fa-sparkles"></i>
                    Generate Look
                  </button>
                </div>

                <p className="mt-6 text-[10px] text-slate-400 text-center leading-relaxed">
                  By clicking Generate, you agree to our terms of service. AI generated images may have slight variations.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* History / Gallery Section */}
        {history.length > 0 && (
          <div className="mt-20">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-outfit font-bold text-slate-900">Previous Generations</h3>
              <button className="text-sm font-bold text-indigo-600 hover:underline">Clear History</button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {history.map((item) => (
                <div 
                  key={item.id} 
                  onClick={() => setResult(item)}
                  className="group relative aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer ring-1 ring-slate-200 hover:ring-indigo-600 transition-all hover:shadow-lg"
                >
                  <img src={item.imageUrl} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
                    <i className="fa-solid fa-eye text-white opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all"></i>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-32 py-12 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-12">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
                <i className="fa-solid fa-wand-magic-sparkles text-white text-sm"></i>
              </div>
              <h1 className="font-outfit font-extrabold text-xl tracking-tight text-slate-900">StyleSwap AI</h1>
            </div>
            <p className="text-slate-500 max-w-sm mb-6">
              Empowering the fashion industry with cutting-edge AI technology for realistic virtual try-ons and digital styling.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"><i className="fa-brands fa-twitter"></i></a>
              <a href="#" className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"><i className="fa-brands fa-instagram"></i></a>
              <a href="#" className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"><i className="fa-brands fa-tiktok"></i></a>
            </div>
          </div>
          
          <div>
            <h4 className="font-outfit font-bold text-slate-900 mb-6">Product</h4>
            <ul className="space-y-4 text-slate-500 text-sm">
              <li><a href="#" className="hover:text-indigo-600 transition-colors">API Access</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Shopify App</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Enterprise</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-outfit font-bold text-slate-900 mb-6">Company</h4>
            <ul className="space-y-4 text-slate-500 text-sm">
              <li><a href="#" className="hover:text-indigo-600 transition-colors">About</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Terms</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-12 pt-12 border-t border-slate-100 text-center">
          <p className="text-slate-400 text-xs font-medium">© 2024 StyleSwap AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
