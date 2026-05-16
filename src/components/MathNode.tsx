import React, { memo, useState } from 'react';
import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { Plus, Minus, Move, Trash2, Eye, Pin, Lock, Unlock, MessageSquare, Info } from 'lucide-react';
import { CustomNodeData, getPinColor } from './CustomNode';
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
  const isInputNode = data.typeId?.startsWith('input_') || data.typeId === 'math_number';

  return (
    <div
      className={cn(
        "group relative shadow-2xl transition-all duration-300",
        "border-[1.5px]",
        selected ? "border-[#b0fab0] shadow-[0_0_30px_rgba(176,250,176,0.15)] ring-4 ring-[#b0fab0]/10 bg-[#b0fab0]/10" : "border-[#3c3c40] bg-[#1a1a1c]/90 hover:border-[#5c5c60]",
        "backdrop-blur-2xl flex items-center justify-center",
        isOperator ? "w-16 h-16 rounded-full" : (isInputNode ? "w-44 px-4 py-3 rounded-2xl flex-col" : "px-4 py-3 h-14 rounded-full"),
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
      <div className="flex flex-col items-center justify-center text-[#b0fab0] w-full">
        {isInputNode ? (
          <div className="flex flex-col w-full gap-2 z-20 pointer-events-auto mt-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 text-center w-full">{data.title}</span>
            {['input_vec2', 'input_vec3', 'input_box'].includes(data.typeId || '') ? (
              <div className="flex gap-2">
                <input 
                  type="text" value={data.pinValues?.['x'] || ''} placeholder="X"
                  onChange={(e) => data.onUpdateData?.(id, { pinValues: { ...data.pinValues, x: e.target.value }, status: 'building' })}
                  className="w-full bg-[#0f0f12] text-yellow-400 border border-[#3c3c40] rounded-lg px-2 py-1.5 text-xs font-mono text-center outline-none focus:border-yellow-400/50"
                />
                <input 
                  type="text" value={data.pinValues?.['y'] || ''} placeholder="Y"
                  onChange={(e) => data.onUpdateData?.(id, { pinValues: { ...data.pinValues, y: e.target.value }, status: 'building' })}
                  className="w-full bg-[#0f0f12] text-green-400 border border-[#3c3c40] rounded-lg px-2 py-1.5 text-xs font-mono text-center outline-none focus:border-green-400/50"
                />
                {data.typeId === 'input_vec3' && (
                  <input 
                    type="text" value={data.pinValues?.['z'] || ''} placeholder="Z"
                    onChange={(e) => data.onUpdateData?.(id, { pinValues: { ...data.pinValues, z: e.target.value }, status: 'building' })}
                    className="w-full bg-[#0f0f12] text-blue-400 border border-[#3c3c40] rounded-lg px-2 py-1.5 text-xs font-mono text-center outline-none focus:border-blue-400/50"
                  />
                )}
              </div>
            ) : (
                <div className="flex flex-col w-full">
                  <input 
                    type="text"
                    value={data.pinValues?.['val'] || ''}
                    placeholder="0.0"
                    onChange={(e) => data.onUpdateData?.(id, { pinValues: { ...data.pinValues, val: e.target.value }, status: 'building' })}
                    className="w-full bg-[#0f0f12] text-[#b0fab0] border border-[#3c3c40] rounded-xl px-3 py-1.5 text-sm font-mono text-center outline-none focus:border-[#b0fab0]/50"
                  />
                  {(data.typeId === 'input_slider' || data.typeId === 'math_number') && (
                    <input
                      type="range" min="0" max="10" step="0.1"
                      value={parseFloat(data.pinValues?.['val'] || '0') || 0}
                      onChange={(e) => data.onUpdateData?.(id, { pinValues: { ...data.pinValues, val: e.target.value }, status: 'building' })}
                      className="w-full accent-[#b0fab0] h-1.5 bg-[#2c2c30] rounded-lg appearance-none cursor-pointer mt-2"
                    />
                  )}
                  {data.typeId === 'input_radial' && (
                    <div 
                      className="w-12 h-12 rounded-full border-2 border-[#3c3c40] mx-auto mt-2 relative cursor-pointer flex items-center justify-center"
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        const updateAngle = (ev: React.PointerEvent) => {
                          const rect = ev.currentTarget.getBoundingClientRect();
                          const cx = rect.left + rect.width / 2;
                          const cy = rect.top + rect.height / 2;
                          const dx = ev.clientX - cx;
                          const dy = ev.clientY - cy;
                          let angle = Math.atan2(dy, dx) * (180 / Math.PI);
                          if (angle < 0) angle += 360;
                          data.onUpdateData?.(id, { pinValues: { ...data.pinValues, val: angle.toFixed(1) }, status: 'building' });
                        };
                        updateAngle(e);
                        e.currentTarget.onpointermove = (ev: any) => updateAngle(ev);
                      }}
                      onPointerUp={(e) => {
                        e.currentTarget.releasePointerCapture(e.pointerId);
                        e.currentTarget.onpointermove = null;
                      }}
                    >
                      <div className="w-1.5 h-1.5 bg-[#b0fab0] rounded-full z-10" />
                      <div 
                        className="absolute top-1/2 left-1/2 w-1/2 h-0.5 bg-[#b0fab0]"
                        style={{ transform: `translate(0, -50%) rotate(${parseFloat(data.pinValues?.['val'] || '0')}deg)`, transformOrigin: '0% 50%' }}
                      />
                    </div>
                  )}
                </div>
            )}
          </div>
        ) : (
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
        )}
        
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
            className={cn(
              "!relative !transform-none !top-auto !left-auto !w-3 !h-3 !border-[2.5px] hover:!bg-white",
              getPinColor(pin.type)
            )}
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
            className={cn(
              "!relative !transform-none !top-auto !right-auto !w-3 !h-3 !border-[2.5px] hover:!bg-white",
              getPinColor(pin.type)
            )}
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
