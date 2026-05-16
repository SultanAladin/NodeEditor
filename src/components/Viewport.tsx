import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sky, Environment, RoundedBox, PerspectiveCamera, OrthographicCamera } from '@react-three/drei';
import { Settings, Image as ImageIcon, Circle, Square, Layers, Sun, Cloud, Wind } from 'lucide-react';
import { cn } from '../lib/utils';
import * as THREE from 'three';
import { createNoise2D } from 'simplex-noise';
import { Node } from '@xyflow/react';

const noise2D = createNoise2D();

const Terrain = ({ selectedNode, viewMode, nodes, edges, resolution }: { selectedNode: Node | null, viewMode: string, nodes: Node[], edges: Edge[], resolution: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const geometry = useMemo(() => {
    let targetNodeToRender = selectedNode;
    
    if (selectedNode?.data?.typeId === 'math_number') {
      // Find directly connected downstream noise node if possible
      const outEdge = edges.find(e => e.source === selectedNode.id);
      if (outEdge) {
        const nextNode = nodes.find(n => n.id === outEdge.target);
        if (nextNode && ['gen_simplex', 'gen_perlin', 'gen_value', 'gen_multifractal', 'gen_cellular', 'gen_white'].includes(nextNode.data.typeId as string)) {
          targetNodeToRender = nextNode;
        }
      }
    }
    
    const typeId = targetNodeToRender?.data?.typeId as string || 'default';

    const geo = new THREE.PlaneGeometry(100, 100, resolution, resolution);
    const positions = geo.attributes.position;
    
    let scale = 0.1;
    let amplitude = 2.0;
    
    // Simulate node properties reading
    if (typeId === 'gen_simplex' || typeId === 'gen_perlin' || typeId === 'gen_value') {
      scale = 0.2;
      amplitude = 4.0;
    } else if (typeId === 'gen_multifractal' || typeId === 'gen_cellular') {
      scale = 0.5;
      amplitude = 6.0;
    }

    // Read custom pin values if available
    const inputs = (targetNodeToRender?.data?.inputs as any[]) || [];
    const pinValues = (targetNodeToRender?.data?.pinValues as Record<string, string>) || {};
    
    const resolvePinValue = (label: string, defaultVal: number) => {
      const pin = inputs.find(p => p.label === label);
      if (pin) {
        let valStr = pinValues[pin.id];
        // Check for incoming connection
        const connectedEdge = edges.find(e => e.target === targetNodeToRender?.id && e.targetHandle === pin.id);
        if (connectedEdge) {
          const sourceNode = nodes.find(n => n.id === connectedEdge.source);
          if (sourceNode && sourceNode.data.typeId === 'math_number') {
             valStr = (sourceNode.data.pinValues as Record<string, string>)?.['val'];
          }
        }
        if (valStr !== undefined) {
          const val = parseFloat(valStr);
          if (!isNaN(val)) return val;
        }
      }
      return defaultVal;
    };

    scale = resolvePinValue('Scale', scale);
    const octaves = resolvePinValue('Octaves', 4);
    const persistence = resolvePinValue('Persistence', 0.5);
    const lacunarity = resolvePinValue('Lacunarity', 2.0);
    const seed = resolvePinValue('Seed', 0);
    
    // adjust scale factor to be visible for sliders [0-10]
    const effectiveScale = scale * 0.1;

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i) + seed * 100;
      const y = positions.getY(i) + seed * 100;
      
      let z = 0;
      
      if (typeId === 'gen_white') {
        z = (Math.random() - 0.5) * amplitude * 0.5;
      } else if (typeId !== 'default') {
        if (typeId === 'gen_multifractal') {
           // simple fractal brownian motion approx
           let tScale = effectiveScale;
           let tAmp = amplitude;
           for(let o=0; o<Math.max(1, Math.min(8, octaves)); o++) {
             z += noise2D(x * tScale, y * tScale) * tAmp;
             tScale *= lacunarity;
             tAmp *= persistence;
           }
        } else if (typeId === 'gen_cellular') {
           // simple voronoi approx using abs simplex
           let tScale = effectiveScale;
           let tAmp = amplitude;
           for(let o=0; o<Math.max(1, Math.min(8, octaves)); o++) {
             z += Math.abs(noise2D(x * tScale, y * tScale)) * tAmp * 1.5;
             tScale *= lacunarity;
             tAmp *= persistence;
           }
        } else { // simplex / perlin / value approx
          let tScale = effectiveScale;
          let tAmp = amplitude;
          for(let o=0; o<Math.max(1, Math.min(8, octaves)); o++) {
            z += noise2D(x * tScale, y * tScale) * tAmp;
            tScale *= lacunarity;
            tAmp *= persistence;
          }
        }
      }
      
      positions.setZ(i, z);
    }
    
    geo.computeVertexNormals();
    return geo;
  }, [selectedNode?.id, selectedNode?.data?.pinValues, nodes, edges, resolution]);

  const getMaterial = () => {
    switch (viewMode) {
      case 'wireframe':
        return <meshStandardMaterial wireframe color="#b0fab0" />;
      case 'flat':
        return <meshBasicMaterial color="#888" />;
      case 'lambert':
        return <meshLambertMaterial color="#8a9a8a" />;
      case 'textured':
      default:
        return <meshStandardMaterial color="#ffffff" roughness={0.8} metalness={0.1} side={THREE.DoubleSide} />;
    }
  };

  return (
    <mesh ref={meshRef} geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} receiveShadow castShadow>
      {getMaterial()}
    </mesh>
  );
};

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

import { Edge } from '@xyflow/react';

export const Viewport = ({ selectedNode, nodes, edges }: { selectedNode?: Node | null, nodes: Node[], edges: Edge[] }) => {
  const [viewMode, setViewMode] = useState('textured');
  const [showSettings, setShowSettings] = useState(false);
  const [sunElevation, setSunElevation] = useState(20);
  const [sunAzimuth, setSunAzimuth] = useState(45);
  const [fogDensity, setFogDensity] = useState(0.005);
  const [skyTurbidity, setSkyTurbidity] = useState(10);
  const [skyRayleigh, setSkyRayleigh] = useState(2);
  const [skyMieCoefficient, setSkyMieCoefficient] = useState(0.005);
  const [skyMieDirectionalG, setSkyMieDirectionalG] = useState(0.8);
  const [resolution, setResolution] = useState(128);
  const [cameraMode, setCameraMode] = useState<'3D' | '2D'>('3D');

  const sunPosition: [number, number, number] = [
    100 * Math.cos(sunElevation * Math.PI / 180) * Math.cos(sunAzimuth * Math.PI / 180),
    100 * Math.sin(sunElevation * Math.PI / 180),
    100 * Math.cos(sunElevation * Math.PI / 180) * Math.sin(sunAzimuth * Math.PI / 180)
  ];

  return (
    <div className="w-full h-full relative bg-[#0A0A0B]">
      <Canvas>
        {cameraMode === '2D' ? (
          <OrthographicCamera makeDefault position={[0, 100, 0]} zoom={8} rotation={[-Math.PI / 2, 0, 0]} near={0.1} far={1000} />
        ) : (
          <PerspectiveCamera makeDefault position={[0, 20, 20]} fov={50} />
        )}
        
        {fogDensity > 0 && <fog attach="fog" args={['#0A0A0B', 1, 1 / fogDensity]} />}
        
        <Sky 
          sunPosition={sunPosition} 
          turbidity={skyTurbidity}
          rayleigh={skyRayleigh}
          mieCoefficient={skyMieCoefficient}
          mieDirectionalG={skyMieDirectionalG}
        />
        <ambientLight intensity={0.2} />
        <directionalLight position={sunPosition} intensity={1.5} castShadow />
        
        <Terrain selectedNode={selectedNode || null} viewMode={viewMode} nodes={nodes} edges={edges} resolution={resolution} />

        <OrbitControls makeDefault enableRotate={cameraMode !== '2D'} />
      </Canvas>

      {/* Viewport Settings Button */}
      <div className="absolute top-6 left-6 z-20 pointer-events-auto">
        <Tooltip text="Viewport Settings" side="right">
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={cn(
              "p-2.5 rounded-full transition-colors flex items-center justify-center border",
              showSettings ? "bg-white text-black border-white" : "bg-[#16161a]/95 text-gray-400 border-[#2c2c30] hover:text-white hover:bg-[#2c2c30]"
            )}
          >
            <Settings size={18} strokeWidth={2} />
          </button>
        </Tooltip>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute top-16 left-6 w-64 max-h-[80vh] overflow-y-auto bg-[#16161a]/95 backdrop-blur-xl border border-[#2c2c30] rounded-2xl p-4 shadow-2xl z-20 flex flex-col gap-4 text-gray-300 custom-scrollbar">
          <div className="flex items-center gap-2 border-b border-[#2c2c30] pb-2 mb-2">
            <Layers size={16} className="text-[#b0fab0]" />
            <span className="text-sm font-semibold text-gray-100">Display</span>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-gray-400">Camera Mode</span>
            <div className="flex gap-2">
              <button 
                onClick={() => setCameraMode('3D')} 
                className={cn("flex-1 py-1 px-2 rounded-lg text-xs transition-colors", cameraMode === '3D' ? "bg-white text-black" : "bg-[#2c2c30] text-gray-300 hover:bg-[#3c3c40]")}
              >
                3D View
              </button>
              <button 
                onClick={() => setCameraMode('2D')} 
                className={cn("flex-1 py-1 px-2 rounded-lg text-xs transition-colors", cameraMode === '2D' ? "bg-white text-black" : "bg-[#2c2c30] text-gray-300 hover:bg-[#3c3c40]")}
              >
                2D Top
              </button>
            </div>
          </div>
          
          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-gray-400">Plane Resolution</span>
            <select
                value={resolution}
                onChange={(e) => setResolution(parseInt(e.target.value))}
                className="w-full bg-[#2c2c30] border border-[#3c3c40] rounded-lg px-2 py-1 text-xs text-white outline-none focus:border-[#b0fab0]/50"
            >
                <option value={64}>64x64</option>
                <option value={128}>128x128</option>
                <option value={256}>256x256</option>
                <option value={512}>512x512</option>
                <option value={1024}>1024x1024</option>
            </select>
          </div>

          <div className="flex items-center gap-2 border-b border-[#2c2c30] pb-2 mb-2 mt-2">
            <Sun size={16} className="text-[#b0fab0]" />
            <span className="text-sm font-semibold text-gray-100">Environment</span>
          </div>
          
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400">Sun Elevation</span>
            </div>
            <input 
              type="range" min="-10" max="90" value={sunElevation} 
              onChange={(e) => setSunElevation(parseFloat(e.target.value))} 
              className="w-full accent-[#b0fab0]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400">Sun Azimuth</span>
            </div>
            <input 
              type="range" min="0" max="360" value={sunAzimuth} 
              onChange={(e) => setSunAzimuth(parseFloat(e.target.value))} 
              className="w-full accent-[#b0fab0]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400">Sky Turbidity</span>
            </div>
            <input 
              type="range" min="0" max="20" step="0.1" value={skyTurbidity} 
              onChange={(e) => setSkyTurbidity(parseFloat(e.target.value))} 
              className="w-full accent-[#b0fab0]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400">Fog Density</span>
            </div>
            <input 
              type="range" min="0" max="0.05" step="0.001" value={fogDensity} 
              onChange={(e) => setFogDensity(parseFloat(e.target.value))} 
              className="w-full accent-[#b0fab0]"
            />
          </div>
        </div>
      )}

      {/* Bottom Toolbar */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 p-1.5 flex flex-row items-center gap-1 bg-[#16161a]/95 backdrop-blur-xl border border-[#2c2c30] rounded-full shadow-2xl z-20 pointer-events-auto">
        <Tooltip text="Textured" side="top">
          <button onClick={() => setViewMode('textured')} className={cn("p-2 rounded-full transition-colors", viewMode === 'textured' ? "bg-white text-black" : "text-gray-400 hover:text-white hover:bg-[#2c2c30]")}>
            <ImageIcon size={18} />
          </button>
        </Tooltip>
        <Tooltip text="Lambert" side="top">
          <button onClick={() => setViewMode('lambert')} className={cn("p-2 rounded-full transition-colors", viewMode === 'lambert' ? "bg-white text-black" : "text-gray-400 hover:text-white hover:bg-[#2c2c30]")}>
            <Circle size={18} />
          </button>
        </Tooltip>
        <Tooltip text="Flat" side="top">
          <button onClick={() => setViewMode('flat')} className={cn("p-2 rounded-full transition-colors", viewMode === 'flat' ? "bg-white text-black" : "text-gray-400 hover:text-white hover:bg-[#2c2c30]")}>
            <Square size={18} />
          </button>
        </Tooltip>
        <div className="w-px h-5 bg-[#3c3c40] mx-1" />
        <Tooltip text="Wireframe" side="top">
          <button onClick={() => setViewMode(viewMode === 'wireframe' ? 'textured' : 'wireframe')} className={cn("p-2 rounded-full transition-colors", viewMode === 'wireframe' ? "bg-white text-black" : "text-gray-400 hover:text-white hover:bg-[#2c2c30]")}>
            <Layers size={18} />
          </button>
        </Tooltip>
      </div>
    </div>
  );
};
