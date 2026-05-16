import React, { memo, useState } from 'react';
import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { Plus, Minus, Move, Trash2, Minimize2, Maximize2, Eye, Pin, Lock, Unlock, MessageSquare, Info } from 'lucide-react';
import { cn } from '../lib/utils';

export type PinData = {
  id: string;
  label?: string;
  type?: string;
};

export type CustomNodeData = {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  iconBg?: string;
  typeId?: string;
  inputs: PinData[];
  outputs: PinData[];
  comment?: string;
  tooltip?: string;
  isLocked?: boolean;
  isExported?: boolean;
  pinValues?: Record<string, string>;
  status?: 'built' | 'building' | 'failed';
  progress?: number;
  onAddInput?: (id: string) => void;
  onRemoveInput?: (id: string, pinId: string) => void;
  onAddOutput?: (id: string) => void;
  onRemoveOutput?: (id: string, pinId: string) => void;
  onDelete?: (id: string) => void;
  onToggleLock?: (id: string, isLocked: boolean) => void;
  onUpdateData?: (id: string, data: Partial<CustomNodeData>) => void;
};

const ActionTooltip = ({ children, text }: { children: React.ReactNode, text: string }) => (
  <div className="relative group/action flex items-center justify-center">
    {children}
    <div className="absolute bottom-full mb-2 opacity-0 group-hover/action:opacity-100 transition-opacity z-[100] pointer-events-none">
      <div className="bg-[#2c2c2f] text-gray-200 font-medium text-xs px-2.5 py-1 rounded-full whitespace-nowrap border border-[#3f3f42] shadow-xl">
        {text}
      </div>
    </div>
  </div>
);

export const getPinColor = (type?: string) => {
  switch (type) {
    case 'float': return '!bg-[#aaaaab] !border-[#1a1a1c]';
    case 'vec2': return '!bg-[#daaa55] !border-[#1a1a1c]';
    case 'vec3': return '!bg-[#55da55] !border-[#1a1a1c]';
    case 'color': return '!bg-[#a355da] !border-[#1a1a1c]';
    case 'texture': return '!bg-[#da55a3] !border-[#1a1a1c]';
    case 'heightmap': return '!bg-[#da5555] !border-[#1a1a1c]';
    default: return '!bg-[#666] !border-[#1a1a1c]';
  }
};

const CustomNode = ({ id, data, selected }: NodeProps<Node<CustomNodeData>>) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isEditingComment, setIsEditingComment] = useState(false);
  const [showPinValue, setShowPinValue] = useState<Record<string, boolean>>({});

  return (
    <div
      className={cn(
        "group relative flex flex-col min-w-[200px] rounded-[1.5rem] bg-[#1a1a1c]/90 backdrop-blur-xl border transition-all shadow-2xl",
        selected ? "border-white shadow-[0_0_30px_rgba(255,255,255,0.05)]" : "border-[#2c2c30] hover:border-[#44444a]",
        data.isLocked ? "ring-2 ring-yellow-500/30" : ""
      )}
    >
      {data.isExported && (
        <div className="absolute -top-3 -right-3 z-30">
          <button 
            onClick={(e) => { e.stopPropagation(); alert(`Exporting ${data.title}...`); }}
            className="bg-[#b0fab0] hover:bg-white text-[#0f0f12] px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-lg shadow-[#b0fab0]/20 border-[2px] border-[#0f0f12] transition-colors pointer-events-auto cursor-pointer flex items-center gap-1"
          >
            Export
          </button>
        </div>
      )}

      {/* Node Hover Toolbar */}
      <div className="absolute -top-14 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1.5 bg-[#161618]/95 backdrop-blur-2xl rounded-full border border-[#2c2c30] opacity-0 group-hover:opacity-100 transition-all group-hover:-translate-y-1 shadow-2xl z-50">
        <ActionTooltip text={isCollapsed ? "Expand" : "Collapse"}>
          <button 
            onClick={(e) => { e.stopPropagation(); setIsCollapsed(!isCollapsed); }}
            className={cn("p-1.5 rounded-full transition-colors", isCollapsed ? "text-white bg-[#333]" : "text-gray-400 hover:text-white hover:bg-[#2c2c2f]")} 
          >
            {isCollapsed ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
          </button>
        </ActionTooltip>
        
        <div className="w-px h-4 bg-[#333] mx-1" />
        
        <ActionTooltip text="Preview">
          <button className="p-1.5 text-gray-400 hover:text-white hover:bg-[#2c2c2f] rounded-full transition-colors">
            <Eye size={14} />
          </button>
        </ActionTooltip>
        
        <ActionTooltip text={isPinned ? "Unpin" : "Pin"}>
          <button 
            onClick={(e) => { e.stopPropagation(); setIsPinned(!isPinned); }}
            className={cn("p-1.5 rounded-full transition-colors", isPinned ? "text-indigo-400 bg-indigo-500/20" : "text-gray-400 hover:text-white hover:bg-[#2c2c2f]")} 
          >
            <Pin size={14} />
          </button>
        </ActionTooltip>

        <div className="w-px h-4 bg-[#333] mx-1" />

        <ActionTooltip text={data.isLocked ? "Unlock Node" : "Lock Node"}>
          <button 
            onClick={(e) => { e.stopPropagation(); data.onToggleLock?.(id, !data.isLocked); }}
            className={cn("p-1.5 rounded-full transition-colors", data.isLocked ? "text-yellow-400 bg-yellow-500/20" : "text-gray-400 hover:text-white hover:bg-[#2c2c2f]")} 
          >
            {data.isLocked ? <Lock size={14} /> : <Unlock size={14} />}
          </button>
        </ActionTooltip>

        <ActionTooltip text="Comment">
          <button 
            onClick={(e) => { e.stopPropagation(); setIsEditingComment(true); }}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-[#2c2c2f] rounded-full transition-colors"
          >
            <MessageSquare size={14} />
          </button>
        </ActionTooltip>

        <ActionTooltip text="Set Tooltip">
          <button 
            onClick={(e) => { 
              e.stopPropagation(); 
              const tt = prompt("Enter tooltip text for this node:", data.tooltip || "");
              if (tt !== null) {
                data.onUpdateData?.(id, { tooltip: tt });
              }
            }}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-[#2c2c2f] rounded-full transition-colors"
          >
            <Info size={14} />
          </button>
        </ActionTooltip>

        <div className="w-px h-4 bg-[#333] mx-1" />
        
        <ActionTooltip text="Delete">
          <button 
            onClick={(e) => { e.stopPropagation(); data.onDelete?.(id); }}
            className="p-1.5 text-[#ef4444] hover:text-[#f87171] hover:bg-red-500/20 rounded-full transition-colors" 
          >
            <Trash2 size={14} />
          </button>
        </ActionTooltip>
      </div>

      {/* Node Custom Tooltip display */}
      {data.tooltip && (
        <div className="absolute right-full mr-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-40 pointer-events-none">
           <div className="bg-[#b0fab0] text-[#0A0A0A] font-medium text-xs px-3 py-1.5 rounded-full shadow-[0_0_20px_rgba(176,250,176,0.3)] whitespace-nowrap">
             {data.tooltip}
           </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#2c2c30] bg-[#1a1a1c]/40 rounded-t-[2rem]">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-inner",
              data.iconBg || "bg-[#2c2c30] text-gray-300"
            )}
          >
            {data.icon || <Move size={16} />}
          </div>
          <div className="flex flex-col">
            <span className="text-[13px] font-semibold tracking-wide text-gray-100">{data.title}</span>
            {data.subtitle && (
              <span className="text-[11px] font-medium text-gray-500 mt-0.5">{data.subtitle}</span>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {data.isLocked && <Lock size={12} className="text-yellow-500/70" strokeWidth={2.5} />}
        </div>
      </div>

      {/* Pins Area */}
      {!isCollapsed && (
        <div className="flex flex-row justify-between p-4 gap-4">
          {/* Inputs */}
          <div className="flex flex-col gap-2.5 relative">
          <div className="flex items-center gap-2 mb-1.5 text-[10px] text-gray-500 uppercase tracking-widest font-bold">
            <span>In</span>
            {data.onAddInput && (
              <button
                onClick={(e) => { e.stopPropagation(); data.onAddInput?.(id); }}
                className="p-0.5 hover:bg-[#333] rounded-full text-gray-500 hover:text-white transition-colors"
                title="Add Input Pin"
              >
                <Plus size={12} />
              </button>
            )}
          </div>
          {data.inputs.map((pin, index) => (
            <div key={pin.id} className="relative flex items-center h-5 group/pin">
              <Handle
                type="target"
                position={Position.Left}
                id={pin.id}
                className={cn(
                  "!relative !left-[-20px] !transform-none !top-auto !w-3 !h-3 !border-[2.5px] hover:!bg-white",
                  getPinColor(pin.type)
                )}
              />
              <span className="text-[11px] font-medium text-gray-500 -ml-3">{pin.label || `In ${index + 1}`}</span>
              
              {showPinValue[pin.id] ? (
                <input
                  type="text"
                  value={data.pinValues?.[pin.id] || ''}
                  placeholder="0.0"
                  onChange={(e) => {
                    e.stopPropagation();
                    const newValues = { ...(data.pinValues || {}), [pin.id]: e.target.value };
                    data.onUpdateData?.(id, { pinValues: newValues, status: 'building' });
                  }}
                  onKeyDown={(e) => { e.stopPropagation(); /* prevent drag/delete */ }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    setShowPinValue(prev => ({ ...prev, [pin.id]: false }));
                    const newValues = { ...(data.pinValues || {}) };
                    delete newValues[pin.id];
                    data.onUpdateData?.(id, { pinValues: newValues, status: 'building' });
                  }}
                  className="ml-2 w-12 bg-[#2c2c30]/50 border border-[#444] text-[10px] text-white rounded px-1 py-0.5 outline-none focus:border-[#b0fab0]/50 transition-colors"
                  autoFocus
                  title="Double click to remove value"
                />
              ) : (
                <button
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    setShowPinValue(prev => ({ ...prev, [pin.id]: true })); 
                  }}
                  className="ml-1.5 p-0.5 text-gray-600 hover:text-[#b0fab0] opacity-0 group-hover/pin:opacity-100 transition-opacity"
                  title="Set Value"
                >
                  <Minus size={10} />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Outputs */}
        <div className="flex flex-col gap-2.5 relative items-end">
          <div className="flex items-center gap-2 mb-1.5 text-[10px] text-gray-500 uppercase tracking-widest font-bold">
            {data.onAddOutput && (
              <button
                onClick={(e) => { e.stopPropagation(); data.onAddOutput?.(id); }}
                className="p-0.5 hover:bg-[#333] rounded-full text-gray-500 hover:text-white transition-colors"
                title="Add Output Pin"
              >
                <Plus size={12} />
              </button>
            )}
            <span>Out</span>
          </div>
          {data.outputs.map((pin, index) => (
            <div key={pin.id} className="relative flex items-center justify-end h-5 group/pin">
              {data.onRemoveOutput && (
                <button
                  onClick={(e) => { e.stopPropagation(); data.onRemoveOutput?.(id, pin.id); }}
                  className="mr-1.5 p-0.5 text-gray-600 hover:text-red-400 opacity-0 group-hover/pin:opacity-100 transition-opacity"
                  title="Remove Pin"
                >
                  <Minus size={10} />
                </button>
              )}
              <span className="text-[11px] font-medium text-gray-500 -mr-3">{pin.label || `Out ${index + 1}`}</span>
              <Handle
                type="source"
                position={Position.Right}
                id={pin.id}
                className={cn(
                  "!relative !right-[-20px] !transform-none !top-auto !w-3 !h-3 !border-[2.5px] hover:!bg-white",
                  getPinColor(pin.type)
                )}
              />
            </div>
          ))}
        </div>
      </div>
      )}
      
      {/* Comment Box */}
      {(data.comment !== undefined || isEditingComment) && (
        <div className="absolute top-[calc(100%+0.75rem)] left-0 w-[120%] -ml-[10%] p-4 bg-[#1a1a1c]/80 border border-[#2c2c30] rounded-3xl shadow-2xl backdrop-blur-2xl z-30 opacity-0 group-hover:opacity-100 transition-opacity">
           {isEditingComment ? (
              <textarea
                autoFocus
                className="w-full bg-transparent text-[13px] text-gray-300 resize-none outline-none placeholder:text-gray-600 font-medium tracking-wide"
                value={data.comment || ''}
                onChange={(e) => data.onUpdateData?.(id, { comment: e.target.value })}
                onBlur={() => setIsEditingComment(false)}
                placeholder="Add a comment..."
                rows={2}
              />
           ) : (
              <div
                className="text-[13px] text-gray-400 font-medium tracking-wide cursor-text whitespace-pre-wrap break-words min-h-[20px]"
                onClick={() => setIsEditingComment(true)}
              >
                {data.comment || <span className="italic opacity-40">Empty comment...</span>}
              </div>
           )}
        </div>
      )}
      
    </div>
  );
};

export default memo(CustomNode);
