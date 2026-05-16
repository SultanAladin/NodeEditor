import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronDown, Plus, Search } from 'lucide-react';
import { NODE_CATEGORIES } from '../lib/categories';

export const ContextMenu = ({ x, y, onAddNode, onClose, connectionContext }: { x: number, y: number, onAddNode: (item: any, cat: string) => void, onClose: () => void, connectionContext?: any }) => {
  // Prevent boundary overflow
  const maxW = 256;
  const maxH = 400;
  const safeX = Math.min(x, window.innerWidth - maxW - 20);
  const safeY = Math.min(y, window.innerHeight - maxH - 20);

  const [expanded, setExpanded] = useState<Record<string, boolean>>({ input: true, generator: true, math: true });
  const [search, setSearch] = useState('');

  const toggle = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredCategories = useMemo(() => {
    let activeCategories = NODE_CATEGORIES;
    const lowerSearch = search.toLowerCase();

    // If dragged from a pin, filter to compatible nodes
    if (connectionContext) {
      const { handleType, pinType } = connectionContext;
      
      activeCategories = activeCategories.map(cat => {
        const matchingItems = cat.items.filter(item => {
          if (handleType === 'source') {
            // Dragged from an output, looking for inputs
            if (!item.inTypes || item.inTypes.length === 0) return false;
            if (pinType === 'any') return true;
            return item.inTypes.includes('any') || item.inTypes.includes(pinType);
          } else {
            // Dragged from an input, looking for outputs
            if (!item.outType) return false;
            if (pinType === 'any' || item.outType === 'any') return true;
            return item.outType === pinType;
          }
        });
        return matchingItems.length > 0 ? { ...cat, items: matchingItems } : null;
      }).filter(Boolean) as typeof NODE_CATEGORIES;
    }

    if (!search.trim()) return activeCategories;
    
    return activeCategories.map(cat => {
      const isCatMatch = cat.label.toLowerCase().includes(lowerSearch);
      if (isCatMatch) return cat;

      const matchingItems = cat.items.filter(item => 
        item.label.toLowerCase().includes(lowerSearch) || 
        item.desc.toLowerCase().includes(lowerSearch)
      );
      
      return matchingItems.length > 0 ? { ...cat, items: matchingItems } : null;
    }).filter(Boolean) as typeof NODE_CATEGORIES;
  }, [search, connectionContext]);

  return (
    <div 
      className="absolute z-50 bg-[#16161a]/95 backdrop-blur-3xl border border-[#2c2c30] rounded-3xl w-64 shadow-2xl flex flex-col overflow-hidden"
      style={{ top: safeY, left: safeX }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-3 border-b border-[#2c2c30] bg-[#1a1a1c]/50">
         <div className="flex items-center gap-2 px-2 py-1.5 bg-[#2c2c30]/50 rounded-xl border border-[#3c3c40]/50 focus-within:border-[#b0fab0]/50 transition-colors">
            <Search size={14} className="text-gray-400" />
            <input 
              autoFocus
              type="text" 
              placeholder="Search nodes..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none outline-none text-xs text-gray-200 placeholder-gray-500 w-full"
            />
         </div>
      </div>
      <div className="overflow-y-auto flex-1 max-h-[350px] p-2 space-y-1 custom-scrollbar">
        {filteredCategories.length === 0 ? (
          <div className="p-4 text-center text-xs text-gray-500">No nodes found</div>
        ) : filteredCategories.map(cat => (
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
                {(search ? true : expanded[cat.id]) ? <ChevronDown size={14} strokeWidth={2} /> : <ChevronRight size={14} strokeWidth={2} />}
              </div>
            </button>
            <AnimatePresence>
              {(search ? true : expanded[cat.id]) && (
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
