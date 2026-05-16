import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Settings, MoreHorizontal, Plus, MousePointer2, Hand, ChevronRight, LayoutGrid, Play, Braces, Pause, PanelLeft, PanelRight, Layers } from 'lucide-react';
import { cn } from '../lib/utils';
import { NODE_CATEGORIES } from '../lib/categories';

const Tooltip = ({ children, text, side = 'right' }: { children: React.ReactNode, text: string, side?: 'right' | 'top' | 'bottom' | 'left' }) => {
  const sideClasses = {
    right: 'left-full ml-4 top-1/2 -translate-y-1/2',
    left: 'right-full mr-4 top-1/2 -translate-y-1/2',
    top: 'bottom-full mb-2 left-1/2 -translate-x-1/2',
    bottom: 'top-full mt-2 left-1/2 -translate-x-1/2',
  };

  return (
    <div className="relative group flex items-center justify-center">
      {children}
      <div className={`absolute ${sideClasses[side]} hidden group-hover:block z-[100] pointer-events-none`}>
        <div className="bg-[#2c2c2f] text-gray-200 font-medium text-xs px-3 py-1.5 rounded-full whitespace-nowrap border border-[#3f3f42] shadow-xl">
          {text}
        </div>
      </div>
    </div>
  );
};

export const TopBar = ({ 
  viewportSide, setViewportSide,
  isToolbarVisible, setIsToolbarVisible,
  isControlsVisible, setIsControlsVisible,
  exportNodes
}: { 
  viewportSide: 'hidden' | 'left' | 'right', setViewportSide: (side: 'hidden' | 'left' | 'right') => void,
  isToolbarVisible: boolean, setIsToolbarVisible: (v: boolean) => void,
  isControlsVisible: boolean, setIsControlsVisible: (v: boolean) => void,
  exportNodes: any[]
}) => {
  const [activeTab, setActiveTab] = useState('structure');
  const [isPlaying, setIsPlaying] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  const tabs = [
    { id: 'structure', icon: LayoutGrid, label: 'Structure' },
    { id: 'properties', icon: Braces, label: 'Properties' },
  ];

  return (
    <div className="absolute top-6 left-0 right-0 px-8 flex flex-col items-center z-20 pointer-events-none w-full font-sans">
      <div className="flex items-center justify-between w-full">
        {/* Left - Empty since we removed branding */}
        <div className="w-[180px]" />

        {/* Center - Animated Nav Icons */}
        <div className="relative">
          <div className="hidden md:flex items-center p-1.5 gap-1 bg-[#16161a]/80 backdrop-blur-xl border border-[#2c2c30] rounded-full pointer-events-auto shadow-2xl relative">
            {tabs.map((tab) => (
              <Tooltip key={tab.id} text={tab.label} side="bottom">
                <button
                  onClick={() => setActiveTab(tab.id === activeTab ? '' : tab.id)}
                  className="relative p-2.5 rounded-full transition-colors flex items-center justify-center"
                  style={{ color: activeTab === tab.id ? '#111' : '#888' }}
                >
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="activeTabBadge"
                      className="absolute inset-0 bg-white rounded-full shadow-sm"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                    />
                  )}
                  <span className="relative z-10"><tab.icon size={18} strokeWidth={activeTab === tab.id ? 2 : 1.5} /></span>
                </button>
              </Tooltip>
            ))}
            
            <div className="w-px h-6 bg-[#3c3c40] mx-1" />
            
            <Tooltip text={isPlaying ? "Pause Simulation" : "Simulate"} side="bottom">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={cn(
                  "p-2.5 rounded-full transition-colors flex items-center justify-center",
                  isPlaying ? "bg-[#b0fab0]/20 text-[#b0fab0]" : "text-gray-400 hover:text-white hover:bg-[#2c2c30]"
                )}
              >
                {isPlaying ? <Pause size={18} strokeWidth={2} /> : <Play size={18} strokeWidth={2} />}
              </button>
            </Tooltip>
          </div>
          
          {/* Properties Dropdown */}
          {activeTab === 'properties' && (
            <div className="absolute top-full mt-4 left-1/2 -translate-x-1/2 w-64 bg-[#16161a]/95 backdrop-blur-3xl border border-[#2c2c30] rounded-2xl p-4 shadow-2xl pointer-events-auto">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Exported Variables</h3>
              {exportNodes.length === 0 ? (
                <div className="text-sm text-gray-500 italic text-center py-4">No nodes marked for export</div>
              ) : (
                <div className="flex flex-col gap-2">
                  {exportNodes.map(n => (
                    <div key={n.id} className="flex flex-col p-2 bg-[#2c2c30]/50 rounded-lg border border-[#3c3c40]">
                      <span className="text-sm text-gray-200 font-medium truncate">{n.data?.title}</span>
                      <span className="text-[10px] text-gray-400 font-mono mt-1">{n.id}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right - Toggles / Primary Action */}
        <div className="flex items-center pointer-events-auto w-[180px] justify-end relative">
          <div className="flex items-center bg-[#16161a]/80 backdrop-blur-xl p-1.5 rounded-full border border-[#2c2c30] shadow-sm">
             <Tooltip text="Settings" side="bottom">
               <button 
                 onClick={() => setShowSettings(!showSettings)}
                 className={cn("p-2 mr-1 rounded-full transition-colors flex items-center justify-center", showSettings ? "text-white bg-[#2c2c30]" : "text-gray-400 hover:text-white hover:bg-[#2c2c30]")}
               >
                 <Settings size={16} />
               </button>
             </Tooltip>
          </div>
          
          {showSettings && (
            <div className="absolute top-full mt-2 right-0 w-48 bg-[#16161a]/95 backdrop-blur-3xl border border-[#2c2c30] rounded-xl p-2 shadow-2xl pointer-events-auto flex flex-col gap-1">
              <button 
                onClick={() => setViewportSide(viewportSide === 'hidden' ? 'right' : 'hidden')}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-[#2c2c30] rounded-lg transition-colors"
              >
                <span>3D Viewport</span>
                <div className={cn("w-8 h-4 rounded-full transition-colors relative", viewportSide !== 'hidden' ? "bg-[#b0fab0]" : "bg-[#3c3c40]")}>
                  <div className={cn("absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform shadow-sm", viewportSide !== 'hidden' ? "translate-x-4" : "translate-x-0")} />
                </div>
              </button>
              <div className="h-px bg-[#3c3c40] w-full my-1" />
              <button 
                onClick={() => setIsToolbarVisible(!isToolbarVisible)}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-[#2c2c30] rounded-lg transition-colors"
              >
                <span>Sidebar</span>
                <div className={cn("w-8 h-4 rounded-full transition-colors relative", isToolbarVisible ? "bg-[#b0fab0]" : "bg-[#3c3c40]")}>
                  <div className={cn("absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform shadow-sm", isToolbarVisible ? "translate-x-4" : "translate-x-0")} />
                </div>
              </button>
              
              <button 
                onClick={() => setIsControlsVisible(!isControlsVisible)}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-[#2c2c30] rounded-lg transition-colors"
              >
                <span>Canvas Controls</span>
                <div className={cn("w-8 h-4 rounded-full transition-colors relative", isControlsVisible ? "bg-[#b0fab0]" : "bg-[#3c3c40]")}>
                  <div className={cn("absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform shadow-sm", isControlsVisible ? "translate-x-4" : "translate-x-0")} />
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const Sidebar = ({ onAddNode }: { onAddNode: (item: any, category: string) => void }) => {
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  const activeCategoryData = NODE_CATEGORIES.find(c => c.id === openCategory);

  return (
    <div className="absolute left-8 top-1/2 -translate-y-1/2 flex items-start gap-4 z-20 pointer-events-none">
      {/* Main vertical toolbar */}
      <div className="bg-[#16161a]/80 backdrop-blur-xl border border-[#2c2c30] rounded-full p-2 flex flex-col items-center gap-2 pointer-events-auto shadow-2xl">
        
        {NODE_CATEGORIES.map((cat) => (
          <Tooltip key={cat.id} text={cat.label} side="right">
            <button
              onClick={() => setOpenCategory(openCategory === cat.id ? null : cat.id)}
              className={cn(
                "group relative w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300",
                openCategory === cat.id 
                  ? "bg-white text-black shadow-md scale-105" 
                  : "text-gray-400 hover:text-white hover:bg-[#2c2c30] border border-transparent"
              )}
            >
              <cat.icon size={18} strokeWidth={openCategory === cat.id ? 2 : 1.5} />
            </button>
          </Tooltip>
        ))}

        <div className="w-6 h-px bg-[#333] my-1" />

        {/* Toolbar options as last item */}
        <Tooltip text="Toolbar Options" side="right">
          <button className="w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 text-gray-500 hover:text-white hover:bg-[#2c2c30] border border-transparent">
            <MoreHorizontal size={18} strokeWidth={1.5} />
          </button>
        </Tooltip>
      </div>

      {/* Expanded Menu for specific tools */}
      {activeCategoryData && (
        <motion.div 
          initial={{ opacity: 0, x: -10, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -10, scale: 0.95 }}
          transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
          className="bg-[#16161a]/95 backdrop-blur-3xl border border-[#2c2c30] rounded-3xl p-4 w-64 pointer-events-auto shadow-2xl flex flex-col gap-1.5 relative mt-2"
        >
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest px-2 mb-1">{activeCategoryData.label}</span>
          <div className="max-h-[300px] overflow-y-auto space-y-1 pr-1 custom-scrollbar flex-1">
            {activeCategoryData.items.map(item => (
              <button
                key={item.id}
                onClick={() => {
                  onAddNode(item, activeCategoryData.id);
                  setOpenCategory(null);
                }}
                className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-[#2c2c30] transition-colors group/item text-left border border-transparent hover:border-[#3c3c40]"
              >
                <div className="w-9 h-9 shrink-0 rounded-xl bg-[#1c1c1e] border border-[#2c2c30] flex items-center justify-center text-gray-400 group-hover/item:text-white group-hover/item:bg-[#333] transition-all">
                  <activeCategoryData.icon size={16} strokeWidth={1.5} />
                </div>
                <div className="flex flex-col min-w-0 pr-2">
                  <span className="text-sm font-semibold text-gray-200 group-hover/item:text-white truncate">{item.label}</span>
                  <span className="text-[10px] text-gray-500 truncate">{item.desc}</span>
                </div>
                <div className="ml-auto opacity-0 group-hover/item:opacity-100 text-gray-400 transition-opacity shrink-0">
                  <Plus size={16} />
                </div>
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

import { Node } from '@xyflow/react';

export const PropertiesPanel = ({ selectedNode }: { selectedNode: Node | null }) => {
  if (!selectedNode) return (
    <div className="w-64 h-full bg-[#16161a] border-l border-[#2c2c30] p-4 flex flex-col z-20 pointer-events-auto">
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Properties</h3>
      <div className="text-sm text-gray-500 italic text-center py-8">No node selected</div>
    </div>
  );

  return (
    <div className="w-64 h-full bg-[#16161a] border-l border-[#2c2c30] p-4 flex flex-col z-20 pointer-events-auto overflow-y-auto custom-scrollbar">
      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Properties</h3>
      
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-gray-500 uppercase font-semibold">Node Name</label>
          <input 
            type="text" 
            value={(selectedNode.data as any)?.title || ''} 
            readOnly
            className="w-full bg-[#2c2c30]/50 border border-[#3c3c40] rounded-lg px-3 py-2 text-sm text-gray-200 outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-gray-500 uppercase font-semibold">Type ID</label>
          <div className="text-sm font-mono text-gray-400 bg-[#2c2c30]/30 border border-[#3c3c40]/50 rounded-lg px-3 py-2">
            {(selectedNode.data as any)?.typeId || 'unknown'}
          </div>
        </div>

        {(selectedNode.data as any)?.typeId === 'tex_satmap' && (
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-gray-500 uppercase font-semibold">Resolution</label>
            <select className="w-full bg-[#2c2c30]/50 border border-[#3c3c40] rounded-lg px-3 py-2 text-sm text-gray-200 outline-none">
              <option>1024x1024</option>
              <option>2048x2048</option>
              <option>4096x4096</option>
            </select>
          </div>
        )}

        {(selectedNode.data as any)?.typeId === 'texture' && (
          <div className="flex flex-col gap-1.5 mt-2">
            <label className="text-[10px] text-gray-500 uppercase font-semibold">Intensity</label>
            <input type="range" className="w-full accent-[#b0fab0]" />
          </div>
        )}
      </div>
    </div>
  );
};

export const ProgressIndicator = ({ selectedNode }: { selectedNode: Node | null }) => {
  if (!selectedNode) return null;
  
  const progress = (selectedNode.id.charCodeAt(selectedNode.id.length - 1) * 7) % 80 + 20;

  return (
    <div className="absolute bottom-6 left-8 z-20 pointer-events-auto">
      <div className="bg-[#16161a]/80 backdrop-blur-xl border border-[#2c2c30] rounded-full px-4 py-2 flex items-center gap-4 shadow-xl">
        <div className="flex flex-col gap-1 min-w-[120px]">
          <div className="flex items-center justify-between">
            <span className="text-gray-300 text-[10px] font-semibold tracking-wide uppercase truncate max-w-[90px]">{((selectedNode.data as any)?.title as string) || 'Node'} Progress</span>
            <span className="text-gray-400 text-[10px] font-medium">{progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-[#2a2a2e] rounded-full overflow-hidden">
            <div className="h-full bg-white rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div className="w-px h-6 bg-[#3c3c40]" />
        <button className="text-xs font-semibold text-black bg-[#2c2c30] text-gray-300 hover:text-white hover:bg-[#3c3c40] transition-colors px-3 py-1.5 rounded-full tracking-wide">
          Details
        </button>
      </div>
    </div>
  );
};

import { useReactFlow, Panel } from '@xyflow/react';
import { Plus as PlusIcon, Minus, Maximize, Lock, Unlock } from 'lucide-react';

export const CustomControls = ({ isLocked, setIsLocked }: { isLocked: boolean, setIsLocked: (l: boolean) => void }) => {
  const { zoomIn, zoomOut, fitView, getNodes } = useReactFlow();

  const handleFitView = () => {
    const selectedNodes = getNodes().filter(n => n.selected);
    if (selectedNodes.length > 0) {
      fitView({ nodes: selectedNodes, duration: 800, padding: 0.2 });
    } else {
      fitView({ duration: 800, padding: 0.2 });
    }
  };

  return (
    <Panel position="bottom-right" className="!m-6">
      <div className="flex flex-col gap-1.5 bg-[#16161a]/80 backdrop-blur-xl border border-[#2c2c30] p-1.5 rounded-full shadow-2xl pointer-events-auto">
        <Tooltip text="Zoom In" side="left">
          <button onClick={() => zoomIn({ duration: 300 })} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2c2c30] rounded-full transition-colors">
            <PlusIcon size={14} strokeWidth={2} />
          </button>
        </Tooltip>
        <Tooltip text="Zoom Out" side="left">
          <button onClick={() => zoomOut({ duration: 300 })} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2c2c30] rounded-full transition-colors">
            <Minus size={14} strokeWidth={2} />
          </button>
        </Tooltip>
        <Tooltip text="Fit to Selected / All" side="left">
          <button onClick={handleFitView} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2c2c30] rounded-full transition-colors">
            <Maximize size={14} strokeWidth={2} />
          </button>
        </Tooltip>
        <div className="w-5 h-px bg-[#3c3c40] mx-auto my-0.5" />
        <Tooltip text={isLocked ? "Unlock Canvas" : "Lock Canvas"} side="left">
          <button 
            onClick={() => setIsLocked(!isLocked)} 
            className={cn(
              "w-8 h-8 flex items-center justify-center rounded-full transition-colors", 
              isLocked ? "text-amber-400 bg-[#2c2c30]" : "text-gray-400 hover:text-white hover:bg-[#2c2c30]"
            )}
          >
            {isLocked ? <Lock size={14} strokeWidth={2} /> : <Unlock size={14} strokeWidth={2} />}
          </button>
        </Tooltip>
      </div>
    </Panel>
  );
};

