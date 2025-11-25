import React, { useState } from 'react';
import { Clock, Activity } from 'lucide-react';
import { GeneratedImage, ProcessingStatus } from '../types';

interface ComparisonViewProps {
  originalImage: string;
  olderImage?: GeneratedImage;
  status: ProcessingStatus;
}

const ComparisonView: React.FC<ComparisonViewProps> = ({ 
  originalImage, 
  olderImage, 
  status,
}) => {
  const [activeTab, setActiveTab] = useState<'current' | 'future'>('future');
  const isLoading = status === ProcessingStatus.PROCESSING;

  // Analysis Mode Layout (2-Column)
  return (
    <div className="w-full space-y-8">
      
      {/* Mobile Tabs */}
      <div className="flex justify-center md:hidden mb-6 sticky top-20 z-30">
        <div className="glass-panel p-1 rounded-xl flex space-x-1 shadow-2xl">
          <button 
            onClick={() => setActiveTab('current')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors ${activeTab === 'current' ? 'bg-slate-700 text-white' : 'text-slate-400'}`}
          >
            Current
          </button>
          <button 
            onClick={() => setActiveTab('future')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors ${activeTab === 'future' ? 'bg-slate-700 text-white' : 'text-slate-400'}`}
          >
            +15 Years
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-12 items-start max-w-5xl mx-auto">
        
        {/* Left: Current */}
        <div className={`md:block ${activeTab === 'current' ? 'block' : 'hidden'} order-1`}>
           <div className="h-full flex flex-col space-y-4">
             <div className="flex items-center space-x-2 text-white px-1">
                <Activity className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider">Baseline</h3>
             </div>
             <div className="relative glass-panel rounded-2xl p-2 h-full min-h-[400px] flex flex-col border-indigo-500/30 shadow-lg shadow-indigo-500/10">
                <div className="relative rounded-xl overflow-hidden bg-slate-950 flex-grow">
                  <img src={originalImage} alt="Original" className="w-full h-full object-cover" />
                  <div className="absolute top-4 left-4 bg-indigo-600/80 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                    <span className="text-white text-xs font-bold">Today</span>
                  </div>
                </div>
             </div>
           </div>
        </div>

        {/* Right: Future/Aging */}
        <div className={`md:block ${activeTab === 'future' ? 'block' : 'hidden'} order-2 transition-all duration-500`}>
          <div className="h-full flex flex-col space-y-4">
            <div className="flex items-center space-x-2 text-slate-400 px-1">
               <Clock className="w-4 h-4" />
               <h3 className="text-sm font-bold uppercase tracking-wider">Projected Path</h3>
            </div>
            <div className="relative group flex-grow">
              <div className="absolute -inset-0.5 bg-gradient-to-b from-slate-700 to-slate-800 rounded-2xl opacity-50 blur group-hover:opacity-75 transition duration-1000"></div>
              <div className="relative glass-panel rounded-2xl p-2 h-full min-h-[400px] flex flex-col">
                <div className="relative rounded-xl overflow-hidden bg-slate-950 flex-grow flex items-center justify-center">
                  {isLoading ? (
                    <div className="flex flex-col items-center animate-pulse space-y-3">
                      <div className="w-10 h-10 border-2 border-slate-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-[10px] text-slate-500 font-mono tracking-widest">CALCULATING AGING TRAJECTORY...</span>
                    </div>
                  ) : olderImage ? (
                    <>
                      <img src={olderImage.url} alt="Older" className="w-full h-full object-cover animate-fade-in" />
                      <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                        <span className="text-white text-xs font-bold">+15 Years</span>
                      </div>
                    </>
                  ) : (
                    <div className="text-slate-600 text-xs text-center">Waiting...</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ComparisonView;