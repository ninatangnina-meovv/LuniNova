import React from 'react';
import { GeneratedIP } from '../types';

interface VariantCardProps {
  data: GeneratedIP;
  onDownload: (data: GeneratedIP) => void;
}

export const VariantCard: React.FC<VariantCardProps> = ({ data, onDownload }) => {
  return (
    <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-xl overflow-hidden hover:border-orange-500/50 transition-all duration-300 shadow-xl group">
      <div className="relative aspect-square overflow-hidden bg-slate-900">
        <img 
          src={data.imageUrl} 
          alt={data.name} 
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-60"></div>
        <div className="absolute bottom-4 left-4 right-4">
          <span className="inline-block px-2 py-1 mb-2 text-xs font-bold text-orange-900 bg-orange-400 rounded-full">
            {data.role}
          </span>
          <h3 className="text-2xl font-bold text-white leading-tight shadow-black drop-shadow-md">{data.name}</h3>
        </div>
      </div>
      
      <div className="p-5">
        <p className="text-slate-300 text-sm leading-relaxed mb-4 line-clamp-4">
          {data.backstory}
        </p>
        
        <div className="flex justify-between items-center border-t border-slate-700 pt-4">
           <span className="text-xs text-slate-500 font-mono uppercase tracking-wider">
            {data.style}
           </span>
           <button 
            onClick={() => onDownload(data)}
            className="flex items-center gap-2 text-orange-400 hover:text-orange-300 transition-colors text-sm font-semibold"
           >
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
               <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
               <polyline points="7 10 12 15 17 10"></polyline>
               <line x1="12" y1="15" x2="12" y2="3"></line>
             </svg>
             Save IP
           </button>
        </div>
      </div>
    </div>
  );
};
