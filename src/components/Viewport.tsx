import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sky, Environment, RoundedBox } from '@react-three/drei';
import { Settings, Image as ImageIcon, Circle, Square, Layers, Sun, Cloud, Wind } from 'lucide-react';
import { cn } from '../lib/utils';
import * as THREE from 'three';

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

export const Viewport = () => {
  const [viewMode, setViewMode] = useState('textured');
  const [showSettings, setShowSettings] = useState(false);
  const [sunElevation, setSunElevation] = useState(20);
  const [sunAzimuth, setSunAzimuth] = useState(45);
  const [fogDensity, setFogDensity] = useState(0.005);
  const [skyTurbidity, setSkyTurbidity] = useState(10);
  const [skyRayleigh, setSkyRayleigh] = useState(2);
  const [skyMieCoefficient, setSkyMieCoefficient] = useState(0.005);
  const [skyMieDirectionalG, setSkyMieDirectionalG] = useState(0.8);

  const sunPosition: [number, number, number] = [
    100 * Math.cos(sunElevation * Math.PI / 180) * Math.cos(sunAzimuth * Math.PI / 180),
    100 * Math.sin(sunElevation * Math.PI / 180),
    100 * Math.cos(sunElevation * Math.PI / 180) * Math.sin(sunAzimuth * Math.PI / 180)
  ];

  const getMaterial = () => {
    switch (viewMode) {
      case 'wireframe':
        return <meshStandardMaterial wireframe color="#fff" />;
      case 'flat':
        return <meshBasicMaterial color="#888" />;
      case 'lambert':
        return <meshLambertMaterial color="#ccc" />;
      case 'textured':
      default:
        return <meshStandardMaterial color="#ccc" roughness={0.8} metalness={0.2} />;
    }
  };

  return (
    <div className="w-full h-full relative bg-[#0A0A0B]">
      <Canvas camera={{ position: [0, 5, 10], fov: 50 }}>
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
        
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[100, 100, 64, 64]} />
          {getMaterial()}
        </mesh>

        <OrbitControls makeDefault />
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
        <div className="absolute top-16 left-6 w-64 bg-[#16161a]/95 backdrop-blur-xl border border-[#2c2c30] rounded-2xl p-4 shadow-2xl z-20 flex flex-col gap-4 text-gray-300">
          <div className="flex items-center gap-2 border-b border-[#2c2c30] pb-2 mb-2">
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
