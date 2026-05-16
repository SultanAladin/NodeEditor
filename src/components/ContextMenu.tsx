import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronDown, Plus } from 'lucide-react';
import { NODE_CATEGORIES } from '../lib/categories';

export const ContextMenu = ({ x, y, onAddNode, onClose }: { x: number, y: number, onAddNode: (item: any, cat: string) => void, onClose: () => void }) => {
  // Prevent boundary overflow
  const maxW = 256;
  const maxH = 400;
  const safeX = Math.min(x, window.innerWidth - maxW - 20);
  const safeY = Math.min(y, window.innerHeight - maxH - 20);

  const [expanded, setExpanded] = useState<Record<string, boolean>>({ generator: true, math: true });

  const toggle = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div 
      className="absolute z-50 bg-[#16161a]/95 backdrop-blur-3xl border border-[#2c2c30] rounded-3xl w-64 shadow-2xl flex flex-col overflow-hidden"
      style={{ top: safeY, left: safeX }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-3.5 border-b border-[#2c2c30] bg-[#1a1a1c]/50">
         <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">Add Node</span>
      </div>
      <div className="overflow-y-auto flex-1 max-h-[350px] p-2 space-y-1 custom-scrollbar">
        {NODE_CATEGORIES.map(cat => (
          <div key={cat.id} className="flex flex-col">
            <button 
              onClick={() => toggle(cat.id)}
              className="flex items-center justify-between p-2 rounded-2xl hover:bg-[#2c2c30] transition-colors group"
            >
              <div className="flex items-center gap-3 text-gray-400 group-hover:text-white">
                <cat.icon size={16} strokeWidth={1.5} />
                <span className="text-[13px] font-medium">{cat.label}</span>
              </div>
              <div className="text-gray-500">
                {expanded[cat.id] ? <ChevronDown size={14} strokeWidth={2} /> : <ChevronRight size={14} strokeWidth={2} />}
              </div>
            </button>
            <AnimatePresence>
              {expanded[cat.id] && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pl-9 pr-1 py-1 space-y-0.5">
                    {cat.items.map(item => (
                      <button
                        key={item.id}
                        onClick={() => {
                          onAddNode(item, cat.id);
                          onClose();
                        }}
                        className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-[#2c2c30] text-gray-500 hover:text-white transition-colors group/item"
                      >
                        <span className="text-xs font-medium tracking-wide">{item.label}</span>
                        <Plus size={14} className="opacity-0 group-hover/item:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
};
