import React, { useState, useCallback, useRef } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Background,
  Connection,
  Edge,
  Node,
  applyNodeChanges,
  applyEdgeChanges,
  NodeChange,
  EdgeChange,
} from '@xyflow/react';
import { Database, FileText, Globe, Box, Settings, Sparkles, GitMerge, Calculator, Layers, MousePointer2 } from 'lucide-react';
import CustomNode, { CustomNodeData } from './components/CustomNode';
import MathNode from './components/MathNode';
import { TopBar, ProgressIndicator, CustomControls } from './components/Toolbar';
import { Viewport } from './components/Viewport';
import { ContextMenu } from './components/ContextMenu';
import { Columns, PanelLeft, PanelRight } from 'lucide-react';
import { cn } from './lib/utils';

const nodeTypes = {
  customNode: CustomNode,
  mathNode: MathNode,
};

let idCounter = 1;

export default function App() {
  const [nodes, setNodes] = useNodesState<Node<CustomNodeData>>([]);
  const [edges, setEdges] = useEdgesState<Edge>([]);
  const [rfInstance, setRfInstance] = useState<any>(null);
  const [menu, setMenu] = useState<{ x: number, y: number, connectionContext?: { nodeId: string, handleId: string, handleType: string, pinType: string } } | null>(null);
  const [nodeMenu, setNodeMenu] = useState<{ x: number, y: number, nodeId: string } | null>(null);
  const [isCanvasLocked, setIsCanvasLocked] = useState(false);
  const [viewportSide, setViewportSide] = useState<'hidden' | 'left' | 'right'>('right');
  const [isControlsVisible, setIsControlsVisible] = useState(false);

  const generateNodeId = () => `node_${idCounter++}`;
  const generatePinId = () => `pin_${Math.random().toString(36).substr(2, 9)}`;

  const toggleNodeLock = (nodeId: string, isLocked: boolean) => {
    setNodes((nds) => nds.map((n) => {
      if (n.id === nodeId) {
        return {
          ...n,
          draggable: !isLocked,
          data: { ...n.data, isLocked }
        };
      }
      return n;
    }));
  };

  const updateNodeData = (nodeId: string, dataToUpdate: Partial<CustomNodeData>) => {
    setNodes((nds) => nds.map((n) => {
      if (n.id === nodeId) {
        return {
          ...n,
          data: { ...n.data, ...dataToUpdate }
        };
      }
      return n;
    }));
    
    if (dataToUpdate.status === 'building') {
      setTimeout(() => {
        setNodes((nds) => nds.map((n) => {
          if (n.id === nodeId) {
            return {
              ...n,
              data: { ...n.data, status: 'built', progress: 100 }
            };
          }
          return n;
        }));
      }, 500); // simulate 500ms build
    }
  };

  // Start with one default node
  useState(() => {
    const initialId = generateNodeId();
    setNodes([{
      id: initialId,
      type: 'customNode',
      position: { x: 350, y: 250 },
      draggable: true,
      data: {
        title: 'Start',
        subtitle: 'Entry Point',
        icon: <Box size={16} />,
        iconBg: 'bg-white/10 text-white',
        inputs: [],
        outputs: [{ id: generatePinId(), label: 'Flow' }],
        isLocked: false,
        onAddInput: (nodeId) => addInput(nodeId),
        onRemoveInput: (nodeId, pinId) => removeInput(nodeId, pinId),
        onAddOutput: (nodeId) => addOutput(nodeId),
        onRemoveOutput: (nodeId, pinId) => removeOutput(nodeId, pinId),
        onDelete: (nodeId) => deleteNode(nodeId),
        onToggleLock: (nodeId, isLocked) => toggleNodeLock(nodeId, isLocked),
        onUpdateData: (nodeId, dataUpdate) => updateNodeData(nodeId, dataUpdate),
      }
    }]);
  });

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds) as Node<CustomNodeData>[]),
    [setNodes]
  );
  
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [setEdges]
  );

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, animated: false, type: 'smoothstep' }, eds)),
    [setEdges]
  );

  // Dynamic Pin Handlers
  const addInput = (nodeId: string) => {
    setNodes((nds) => nds.map((node) => {
      if (node.id === nodeId) {
        return {
          ...node,
          data: {
            ...node.data,
            inputs: [...node.data.inputs, { id: generatePinId(), label: `In ${node.data.inputs.length + 1}` }]
          }
        };
      }
      return node;
    }));
  };

  const removeInput = (nodeId: string, pinId: string) => {
    setEdges((eds) => eds.filter(e => !(e.target === nodeId && e.targetHandle === pinId)));
    setNodes((nds) => nds.map((node) => {
      if (node.id === nodeId) {
        return {
          ...node,
          data: {
            ...node.data,
            inputs: node.data.inputs.filter(pin => pin.id !== pinId)
          }
        };
      }
      return node;
    }));
  };

  const addOutput = (nodeId: string) => {
    setNodes((nds) => nds.map((node) => {
      if (node.id === nodeId) {
        return {
          ...node,
          data: {
            ...node.data,
            outputs: [...node.data.outputs, { id: generatePinId(), label: `Out ${node.data.outputs.length + 1}` }]
          }
        };
      }
      return node;
    }));
  };

  const removeOutput = (nodeId: string, pinId: string) => {
    setEdges((eds) => eds.filter(e => !(e.source === nodeId && e.sourceHandle === pinId)));
    setNodes((nds) => nds.map((node) => {
      if (node.id === nodeId) {
        return {
          ...node,
          data: {
            ...node.data,
            outputs: node.data.outputs.filter(pin => pin.id !== pinId)
          }
        };
      }
      return node;
    }));
  };

  const deleteNode = (nodeId: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
  };

  const handleAddNode = (item: { id: string; label: string; desc: string; outType?: string; inTypes?: string[] }, category: string, screenPos?: { x: number, y: number }) => {
    let IconComponent = Box;
    let colorBg = 'bg-gray-500/20 text-gray-400';
    
    switch (category) {
      case 'input':
        IconComponent = MousePointer2;
        colorBg = 'bg-indigo-500/20 text-indigo-400';
        break;
      case 'generator':
        IconComponent = Sparkles;
        colorBg = 'bg-yellow-500/20 text-yellow-400';
        break;
      case 'database':
        IconComponent = Database;
        colorBg = 'bg-blue-500/20 text-blue-400';
        break;
      case 'math':
        IconComponent = Calculator;
        colorBg = 'bg-rose-500/20 text-rose-400';
        break;
      case 'router':
        IconComponent = GitMerge;
        colorBg = 'bg-purple-500/20 text-purple-400';
        break;
      case 'texture':
        IconComponent = Layers;
        colorBg = 'bg-teal-500/20 text-teal-400';
        break;
      case 'utility':
        IconComponent = Settings;
        colorBg = 'bg-gray-500/20 text-gray-400';
        break;
    }
    
    let position = { x: Math.random() * 200 + 400, y: Math.random() * 200 + 200 };
    if (screenPos && rfInstance) {
      position = rfInstance.screenToFlowPosition({ x: screenPos.x, y: screenPos.y });
    }

    const isMath = item.id.startsWith('math_') || item.id.startsWith('input_');
    
    let defaultInputs: any[] = [];
    if (item.inTypes) {
      // Create inputs based on inTypes list
      defaultInputs = item.inTypes.map((t, idx) => ({
         id: generatePinId(), 
         label: `In ${idx + 1}`, 
         type: t
      }));
      // Overrides for specific labels
      if (['math_add', 'math_sub', 'math_mult', 'math_div'].includes(item.id)) {
        defaultInputs[0].label = 'A';
        defaultInputs[1].label = 'B';
      } else if (item.id === 'math_clamp') {
        defaultInputs[0].label = 'Value';
        defaultInputs[1].label = 'Min';
        defaultInputs[2].label = 'Max';
      } else if (['math_sine', 'math_cos', 'math_log'].includes(item.id)) {
        defaultInputs[0].label = 'Value';
      } else if (item.id === 'tex_blend') {
        defaultInputs[0].label = 'Tex A';
        defaultInputs[1].label = 'Tex B';
        defaultInputs[2].label = 'Mask';
      } else if (['gen_simplex', 'gen_perlin', 'gen_value', 'gen_multifractal', 'gen_cellular'].includes(item.id)) {
        const labels = ['Scale', 'Octaves', 'Persistence', 'Lacunarity', 'Seed'];
        labels.forEach((l, i) => { if (defaultInputs[i]) defaultInputs[i].label = l; });
      } else if (item.id === 'gen_white') {
        defaultInputs[0].label = 'Seed';
      }
    }

    const newNode: Node<CustomNodeData> = {
      id: generateNodeId(),
      type: isMath ? 'mathNode' : 'customNode',
      position,
      draggable: true,
      data: {
        title: item.label,
        subtitle: item.desc,
        typeId: item.id,
        icon: <IconComponent size={16} />,
        iconBg: colorBg,
        inputs: defaultInputs,
        outputs: [{ id: generatePinId(), label: 'Out', type: item.outType || 'any' }],
        isLocked: false,
        onAddInput: (id: string) => addInput(id),
        onRemoveInput: (id: string, pinId: string) => removeInput(id, pinId),
        onAddOutput: (id: string) => addOutput(id),
        onRemoveOutput: (id: string, pinId: string) => removeOutput(id, pinId),
        onDelete: (id: string) => deleteNode(id),
        onToggleLock: (id: string, isLocked: boolean) => toggleNodeLock(id, isLocked),
        onUpdateData: (id: string, dataUpdate: Partial<CustomNodeData>) => updateNodeData(id, dataUpdate),
      }
    };
    
    setNodes((nds) => [...nds, newNode]);
    return newNode;
  };

  const isValidConnection = useCallback(
    (connection: Connection) => {
      const sourceNode = nodes.find((n) => n.id === connection.source);
      const targetNode = nodes.find((n) => n.id === connection.target);

      if (!sourceNode || !targetNode) return false;

      const sourcePin = sourceNode.data.outputs.find((p: any) => p.id === connection.sourceHandle);
      const targetPin = targetNode.data.inputs.find((p: any) => p.id === connection.targetHandle);

      if (!sourcePin || !targetPin) return false;
      
      const sType = sourcePin.type || 'any';
      const tType = targetPin.type || 'any';

      if (sType === 'any' || tType === 'any') return true;
      return sType === tType;
    },
    [nodes]
  );
  
  const connectingNodeId = useRef<string | null>(null);
  const connectingHandleId = useRef<string | null>(null);
  const connectingHandleType = useRef<string | null>(null);
  const connectingPinType = useRef<string | null>(null);

  const onConnectStart = useCallback((_: any, { nodeId, handleId, handleType }: any) => {
    connectingNodeId.current = nodeId;
    connectingHandleId.current = handleId;
    connectingHandleType.current = handleType;
    
    setNodes(nds => {
      const node = nds.find(n => n.id === nodeId);
      if (node) {
        const pins = handleType === 'source' ? node.data.outputs : node.data.inputs;
        const pin = pins.find(p => p.id === handleId);
        connectingPinType.current = pin?.type || 'any';
      }
      return nds;
    });
  }, []);

  const onConnectEnd = useCallback(
    (event: any) => {
      if (!connectingNodeId.current) return;

      const targetIsPane = event.target.classList.contains('react-flow__pane');

      if (targetIsPane && rfInstance) {
        const { clientX, clientY } = 'clientX' in event ? event : event.touches[0];
        
        // Open connection menu here!
        setMenu({
            x: clientX,
            y: clientY,
            connectionContext: {
                nodeId: connectingNodeId.current,
                handleId: connectingHandleId.current!,
                handleType: connectingHandleType.current!,
                pinType: connectingPinType.current!
            }
        });
      }
      connectingNodeId.current = null;
    },
    [rfInstance]
  );

  const selectedNodes = nodes.filter((n) => n.selected);
  const selectedNode = selectedNodes.length > 0 ? selectedNodes[0] : null;

  return (
    <div className="w-screen h-screen bg-[#141416] overflow-hidden flex flex-col relative font-sans">
      
      {menu && (
        <>
          <div className="absolute inset-0 z-40" onClick={() => setMenu(null)} onContextMenu={(e) => { e.preventDefault(); setMenu(null); }} />
          <ContextMenu 
            x={menu.x} 
            y={menu.y}
            connectionContext={menu.connectionContext}
            onAddNode={(item, cat) => {
              const newNode = handleAddNode(item, cat, menu);
              if (menu.connectionContext) {
                const { nodeId, handleId, handleType } = menu.connectionContext;
                if (handleType === 'source' && newNode.data.inputs.length > 0) {
                  setEdges((eds) => addEdge({
                    id: `e-${nodeId}-${newNode.id}`,
                    source: nodeId,
                    sourceHandle: handleId,
                    target: newNode.id,
                    targetHandle: newNode.data.inputs[0].id,
                    type: 'smoothstep',
                    animated: false
                  }, eds));
                } else if (handleType === 'target' && newNode.data.outputs.length > 0) {
                  setEdges((eds) => addEdge({
                    id: `e-${newNode.id}-${nodeId}`,
                    source: newNode.id,
                    sourceHandle: newNode.data.outputs[0].id,
                    target: nodeId,
                    targetHandle: handleId,
                    type: 'smoothstep',
                    animated: false
                  }, eds));
                }
              }
              setMenu(null);
            }} 
            onClose={() => setMenu(null)} 
          />
        </>
      )}

      {nodeMenu && (
        <>
          <div className="absolute inset-0 z-40" onClick={() => setNodeMenu(null)} onContextMenu={(e) => { e.preventDefault(); setNodeMenu(null); }} />
          <div 
            className="absolute z-50 bg-[#16161a]/95 backdrop-blur-3xl border border-[#2c2c30] rounded-xl shadow-2xl flex flex-col overflow-hidden py-1"
            style={{ top: Math.min(nodeMenu.y, window.innerHeight - 100), left: Math.min(nodeMenu.x, window.innerWidth - 160) }}
          >
            <button
              onClick={() => {
                const node = nodes.find(n => n.id === nodeMenu.nodeId);
                const isExported = node?.data?.isExported;
                updateNodeData(nodeMenu.nodeId, { isExported: !isExported });
                setNodeMenu(null);
              }}
              className="px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-[#2c2c30] text-left min-w-[160px]"
            >
              {nodes.find(n => n.id === nodeMenu.nodeId)?.data?.isExported ? 'Unmark for export' : 'Mark for export'}
            </button>
          </div>
        </>
      )}

      <div className="absolute inset-0 flex flex-row w-full h-full">
        {viewportSide === 'left' && (
          <div className="w-1/2 h-full bg-[#0A0A0B] border-r border-[#2c2c30] flex flex-col justify-center items-center z-10 text-gray-400 relative">
             <Viewport selectedNode={selectedNode} nodes={nodes} edges={edges} />
          </div>
        )}
        <div className={cn("h-full relative flex flex-row overflow-hidden", viewportSide === 'hidden' ? "w-full" : "w-1/2")}>
          <div className="flex-1 relative h-full overflow-hidden">
            <TopBar 
              viewportSide={viewportSide} 
              setViewportSide={setViewportSide}
              isControlsVisible={isControlsVisible}
              setIsControlsVisible={setIsControlsVisible}
              exportNodes={nodes.filter(n => n.data?.isExported)}
            />
            <ProgressIndicator selectedNode={selectedNode} />
            <ReactFlowProvider>
              <ReactFlow
                onInit={setRfInstance}
                onPaneContextMenu={(e) => {
                  e.preventDefault();
                  setMenu({ x: e.clientX, y: e.clientY });
                  setNodeMenu(null);
                }}
                onPaneClick={() => { setMenu(null); setNodeMenu(null); }}
                onNodeContextMenu={(e, node) => {
                  e.preventDefault();
                  setNodeMenu({ x: e.clientX, y: e.clientY, nodeId: node.id });
                  setMenu(null);
                }}
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onConnectStart={onConnectStart}
                onConnectEnd={onConnectEnd}
                isValidConnection={isValidConnection}
                nodeTypes={nodeTypes}
                proOptions={{ hideAttribution: true }}
                defaultViewport={{ x: 0, y: 0, zoom: 0.75 }}
                defaultEdgeOptions={{
                  type: 'smoothstep',
                  style: { stroke: '#444', strokeWidth: 2 },
                }}
                fitView
                fitViewOptions={{ maxZoom: 0.7 }}
                className="bg-[#141416]"
                panOnDrag={!isCanvasLocked}
                zoomOnScroll={!isCanvasLocked}
                selectionOnDrag={!isCanvasLocked}
                nodesDraggable={!isCanvasLocked}
                nodesConnectable={!isCanvasLocked}
                elementsSelectable={!isCanvasLocked}
              >
                <Background color="#2a2a2e" gap={32} size={1.5} />
                {isControlsVisible && <CustomControls isLocked={isCanvasLocked} setIsLocked={setIsCanvasLocked} />}
              </ReactFlow>
            </ReactFlowProvider>
          </div>
        </div>
        {viewportSide === 'right' && (
          <div className="w-1/2 h-full bg-[#0A0A0B] border-l border-[#2c2c30] flex flex-col justify-center items-center z-10 text-gray-400 relative">
             <Viewport selectedNode={selectedNode} nodes={nodes} edges={edges} />
          </div>
        )}
      </div>
    </div>
  );
}
