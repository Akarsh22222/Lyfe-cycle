import React, { useState, useCallback } from 'react';
import { Sparkles, AlertCircle, Upload } from 'lucide-react';
import ImageUploader from './components/ImageUploader';
import ComparisonView from './components/ComparisonView';
import { GeneratedImage, ProcessingStatus, ProcessingState } from './types';
import { fileToGenerativePart, editImage } from './services/geminiService';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  
  // Analysis Mode State
  const [olderImage, setOlderImage] = useState<GeneratedImage | undefined>(undefined);
  
  // Shared Processing State
  const [processingState, setProcessingState] = useState<ProcessingState>({
    status: ProcessingStatus.IDLE,
  });
  
  // Store file for re-use if needed
  const [currentFile, setCurrentFile] = useState<{data: string, mimeType: string} | null>(null);

  const handleImageSelect = useCallback(async (file: File) => {
    try {
      setProcessingState({ status: ProcessingStatus.UPLOADING });
      
      // 1. Convert to Base64 for local display
      const reader = new FileReader();
      reader.onload = (e) => setOriginalImage(e.target?.result as string);
      reader.readAsDataURL(file);

      // 2. Prepare for API
      const fileData = await fileToGenerativePart(file);
      setCurrentFile(fileData);

      // Auto-start analysis
      processAnalysis(fileData.data, fileData.mimeType);

    } catch (error) {
      console.error(error);
      setProcessingState({ 
        status: ProcessingStatus.ERROR, 
        error: error instanceof Error ? error.message : "Failed to load image." 
      });
    }
  }, []);

  const processAnalysis = async (base64Data: string, mimeType: string) => {
    setProcessingState({ status: ProcessingStatus.PROCESSING });
    setOlderImage(undefined);

    // REFINED PROMPTS - Natural Healthy Aging
    // Older: Target +25 years to ensure visible +15 year look.
    const olderPrompt = "Edit this image to simulate natural, healthy aging (approx +25 years). HAIR: Turn hair color to a realistic silver or grey. WRINKLES: Add distinct deep wrinkles: crow's feet around the eyes, forehead lines, and deeper nasolabial folds. SKIN: Show natural loss of firmness and slight sagging at the jawline. AVOID: Do not add age spots, discoloration, lesions, or 'crepey' texture. The skin should look clean and healthy, just older. CRITICAL: Keep the person's original facial features (nose, eyes, bone structure) exactly the same to preserve identity. Keep the background and clothing 100% identical.";
    
    try {
      const olderUrl = await editImage(base64Data, mimeType, olderPrompt);

      setOlderImage({
        url: olderUrl,
        label: 'Projected Path',
        description: 'Simulated aging (+25 years) showing natural maturation.'
      });

      setProcessingState({ status: ProcessingStatus.SUCCESS });

    } catch (error) {
      console.error("Analysis failed", error);
      setProcessingState({ 
        status: ProcessingStatus.ERROR, 
        error: "Could not generate analysis. Please try a different photo." 
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
              <Sparkles className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">LifeCycle AI</h1>
              <p className="text-xs text-slate-500 font-medium tracking-wide">BIOMETRIC PROJECTION ENGINE</p>
            </div>
          </div>
        </header>

        {/* Main Interface */}
        <main className="space-y-6">
          {!originalImage ? (
            <div className="max-w-xl mx-auto mt-12">
               <ImageUploader 
                 onImageSelect={handleImageSelect} 
                 disabled={processingState.status === ProcessingStatus.UPLOADING} 
               />
               {processingState.error && (
                 <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400">
                   <AlertCircle className="w-5 h-5 flex-shrink-0" />
                   <p className="text-sm">{processingState.error}</p>
                 </div>
               )}
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              {/* Toolbar */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                <button 
                  onClick={() => {
                    setOriginalImage(null);
                    setOlderImage(undefined);
                    setCurrentFile(null);
                    setProcessingState({ status: ProcessingStatus.IDLE });
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/20 transition-all"
                >
                  <Upload className="w-4 h-4" />
                  Upload New Photo
                </button>
                
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-950 px-3 py-1.5 rounded-full border border-white/5">
                  <div className={`w-2 h-2 rounded-full ${processingState.status === ProcessingStatus.PROCESSING ? 'bg-indigo-500 animate-pulse' : 'bg-emerald-500'}`} />
                  {processingState.status === ProcessingStatus.PROCESSING ? 'PROCESSING PROJECTION...' : 'PROJECTION COMPLETE'}
                </div>
              </div>

              {/* Visualization */}
              <ComparisonView 
                 originalImage={originalImage}
                 olderImage={olderImage}
                 status={processingState.status}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;