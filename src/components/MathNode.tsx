import React, { memo, useState } from 'react';
import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { Plus, Minus, Move, Trash2, Eye, Pin, Lock, Unlock, MessageSquare, Info } from 'lucide-react';
import { CustomNodeData } from './CustomNode';
import { cn } from '../lib/utils';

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

const MathNode = ({ data, id, selected }: NodeProps<Node<CustomNodeData>>) => {
  const [isEditingComment, setIsEditingComment] = useState(false);
  const isOperator = ['math_add', 'math_sub', 'math_mult', 'math_div'].includes(data.typeId || '');

  return (
    <div
      className={cn(
        "group relative rounded-full shadow-2xl transition-all duration-300",
        "border-[1.5px]",
        selected ? "border-[#b0fab0] shadow-[0_0_30px_rgba(176,250,176,0.15)] ring-4 ring-[#b0fab0]/10 bg-[#b0fab0]/10" : "border-[#3c3c40] bg-[#1a1a1c]/80 hover:border-[#5c5c60]",
        "backdrop-blur-2xl flex items-center justify-center",
        isOperator ? "w-16 h-16" : "px-4 py-3 h-14",
        data.isLocked ? "ring-2 ring-yellow-500/30" : ""
      )}
    >
      {data.isExported && (
        <div className="absolute top-0 right-0 -mr-2 -mt-2 z-30">
          <button 
            onClick={(e) => { e.stopPropagation(); alert(`Exporting node...`); }}
            className="bg-[#b0fab0] hover:bg-white text-[#0f0f12] px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest shadow-lg shadow-[#b0fab0]/20 border-[2px] border-[#0f0f12] transition-colors pointer-events-auto cursor-pointer flex items-center gap-1"
          >
            Exp
          </button>
        </div>
      )}

      {/* Node Hover Toolbar */}
      <div className="absolute -top-14 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1.5 bg-[#161618]/95 backdrop-blur-2xl rounded-full border border-[#2c2c30] opacity-0 group-hover:opacity-100 transition-all group-hover:-translate-y-1 shadow-2xl z-50">
        <ActionTooltip text="Preview">
          <button className="p-1.5 text-gray-400 hover:text-white hover:bg-[#2c2c2f] rounded-full transition-colors">
            <Eye size={14} />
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

      {/* Visual Component core */}
      <div className="flex flex-col items-center justify-center text-[#b0fab0]">
        <div className="flex items-center justify-center">
          {data.typeId === 'math_add' && <Plus size={24} strokeWidth={2} />}
          {data.typeId === 'math_sub' && <Minus size={24} strokeWidth={2} />}
          {data.typeId === 'math_mult' && <span className="text-3xl font-mono leading-none">×</span>}
          {data.typeId === 'math_div' && <span className="text-3xl font-mono leading-none">÷</span>}
          {data.typeId === 'math_log' && <span className="text-xl font-mono font-bold tracking-tight">log</span>}
          {data.typeId === 'math_clamp' && <span className="text-lg font-mono font-bold tracking-tight">clamp</span>}
          {data.typeId === 'math_sine' && (
            <svg width="32" height="20" viewBox="0 0 60 40" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 20 C 15 0, 25 40, 35 20 C 45 0, 55 40, 65 20" />
            </svg>
          )}
          {data.typeId === 'math_cos' && (
            <svg width="32" height="20" viewBox="0 0 60 40" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 5 C 15 5, 20 35, 30 35 C 40 35, 45 5, 55 5 C 60 5, 65 20, 65 20" />
            </svg>
          )}
        </div>
        {['math_sine', 'math_cos'].includes(data.typeId || '') && (
          <span className="text-[10px] tracking-wider uppercase font-bold text-[#b0fab0]/70 mt-1">
            {data.typeId?.replace('math_', '')}
          </span>
        )}
      </div>

      {/* Inputs */}
      <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-center gap-3 -translate-x-[12px]">
        {data.inputs.map((pin, i) => (
          <Handle
            key={pin.id}
            type="target"
            position={Position.Left}
            id={pin.id}
            className="!relative !transform-none !top-auto !left-auto !w-3 !h-3 !border-[2.5px] !border-[#1a1a1c] !bg-[#666] hover:!bg-white"
          />
        ))}
      </div>

      {/* Outputs */}
      <div className="absolute right-0 top-0 bottom-0 flex flex-col justify-center gap-3 translate-x-[12px]">
        {data.outputs.map((pin, i) => (
          <Handle
            key={pin.id}
            type="source"
            position={Position.Right}
            id={pin.id}
            className="!relative !transform-none !top-auto !right-auto !w-3 !h-3 !border-[2.5px] !border-[#1a1a1c] !bg-[#666] hover:!bg-white"
          />
        ))}
      </div>

      {/* Comment Box */}
      {(data.comment !== undefined || isEditingComment) && (
        <div className="absolute top-[calc(100%+0.75rem)] left-[50%] -translate-x-[50%] w-48 p-4 bg-[#1a1a1c]/80 border border-[#2c2c30] rounded-3xl shadow-2xl backdrop-blur-2xl z-30 opacity-0 group-hover:opacity-100 transition-opacity">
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

export default memo(MathNode);
