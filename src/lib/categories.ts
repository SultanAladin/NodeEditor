import { Sparkles, Database, FileText, GitMerge, Settings, Calculator, Layers } from 'lucide-react';

export const NODE_CATEGORIES = [
  {
    id: 'generator', icon: Sparkles, label: 'Generators',
    items: [
      { id: 'gen_simplex', label: 'Simplex Noise', desc: 'Continuous 2D/3D noise' },
      { id: 'gen_perlin', label: 'Perlin Noise', desc: 'Classic gradient noise' },
      { id: 'gen_multifractal', label: 'MultiFractal', desc: 'Complex ridged noise' },
      { id: 'gen_cellular', label: 'Cellular (Voronoi)', desc: 'Distance-based cellular noise' },
    ]
  },
  {
    id: 'texture', icon: Layers, label: 'Texturing',
    items: [
      { id: 'tex_satmap', label: 'Satellite Map', desc: 'Satellite imagery texture' },
      { id: 'tex_terrain', label: 'Terrain Mask', desc: 'Slope/Height mask' },
      { id: 'tex_normal', label: 'Normal Map', desc: 'Generates normals from height' },
      { id: 'tex_blend', label: 'Texture Blend', desc: 'Blend multiple textures' },
    ]
  },
  {
    id: 'math', icon: Calculator, label: 'Math & Logic',
    items: [
      { id: 'math_add', label: 'Add', desc: 'Sum two inputs' },
      { id: 'math_sub', label: 'Subtract', desc: 'Subtract inputs' },
      { id: 'math_mult', label: 'Multiply', desc: 'Multiply two inputs' },
      { id: 'math_div', label: 'Divide', desc: 'Divide inputs' },
      { id: 'math_clamp', label: 'Clamp', desc: 'Constrain value range' },
      { id: 'math_sine', label: 'Sine', desc: 'Trigonometric sine wave' },
      { id: 'math_cos', label: 'Cosine', desc: 'Trigonometric cos wave' },
      { id: 'math_log', label: 'Log', desc: 'Logarithm base 10' },
    ]
  },
  {
    id: 'router', icon: GitMerge, label: 'Flow Control',
    items: [
      { id: 'router_branch', label: 'Branch', desc: 'If/Else logic flow' },
      { id: 'router_merge', label: 'Merge Flow', desc: 'Combine flow paths' },
    ]
  },
  {
    id: 'database', icon: Database, label: 'Data Sources',
    items: [
      { id: 'data_texture', label: 'Texture 2D', desc: 'Load an image texture' },
      { id: 'data_vector', label: 'Vector Field', desc: 'Load vector data' },
      { id: 'data_mesh', label: 'Mesh Data', desc: '3D Geometry payload' },
    ]
  },
  {
    id: 'utility', icon: Settings, label: 'Utilities',
    items: [
      { id: 'util_timer', label: 'Timer', desc: 'Tick based executions' },
      { id: 'util_log', label: 'Console Log', desc: 'Debug values' },
      { id: 'util_viewer', label: 'Preview', desc: 'Value visualizer' },
    ]
  }
];
