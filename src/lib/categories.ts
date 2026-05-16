import { Sparkles, Database, FileText, GitMerge, Settings, Calculator, Layers, MousePointer2 } from 'lucide-react';

export const NODE_CATEGORIES = [
  {
    id: 'input', icon: MousePointer2, label: 'Inputs & Controls',
    items: [
      { id: 'input_value', label: 'Value (Float)', desc: 'Constant float value', outType: 'float', inTypes: [] },
      { id: 'input_slider', label: 'Slider', desc: '0-1 Value Slider', outType: 'float', inTypes: [] },
      { id: 'input_vec2', label: 'Vector 2D', desc: 'X, Y values', outType: 'vec2', inTypes: [] },
      { id: 'input_vec3', label: 'Vector 3D', desc: 'X, Y, Z values', outType: 'vec3', inTypes: [] },
      { id: 'input_radial', label: 'Radial Angles', desc: 'Radial slider', outType: 'vec2', inTypes: [] },
      { id: 'input_box', label: 'Box Control', desc: '2D coordinate box', outType: 'vec2', inTypes: [] }
    ]
  },
  {
    id: 'generator', icon: Sparkles, label: 'Generators',
    items: [
      { id: 'gen_simplex', label: 'Simplex Noise', desc: 'Continuous 2D/3D noise', outType: 'heightmap', inTypes: ['float', 'float', 'float', 'float', 'float'] },
      { id: 'gen_perlin', label: 'Perlin Noise', desc: 'Classic gradient noise', outType: 'heightmap', inTypes: ['float', 'float', 'float', 'float', 'float'] },
      { id: 'gen_value', label: 'Value Noise', desc: 'Smooth interpolated noise', outType: 'heightmap', inTypes: ['float', 'float', 'float', 'float', 'float'] },
      { id: 'gen_multifractal', label: 'MultiFractal', desc: 'Complex ridged noise', outType: 'heightmap', inTypes: ['float', 'float', 'float', 'float', 'float'] },
      { id: 'gen_cellular', label: 'Cellular (Voronoi)', desc: 'Distance-based cellular noise', outType: 'heightmap', inTypes: ['float', 'float', 'float', 'float', 'float'] },
      { id: 'gen_white', label: 'White Noise', desc: 'Random static noise', outType: 'heightmap', inTypes: ['float'] },
    ]
  },
  {
    id: 'texture', icon: Layers, label: 'Texturing',
    items: [
      { id: 'tex_satmap', label: 'Satellite Map', desc: 'Satellite imagery texture', outType: 'texture', inTypes: ['vec2'] },
      { id: 'tex_terrain', label: 'Terrain Mask', desc: 'Slope/Height mask', outType: 'texture', inTypes: ['heightmap'] },
      { id: 'tex_normal', label: 'Normal Map', desc: 'Generates normals from height', outType: 'texture', inTypes: ['heightmap'] },
      { id: 'tex_blend', label: 'Texture Blend', desc: 'Blend multiple textures', outType: 'texture', inTypes: ['texture', 'texture', 'heightmap'] },
    ]
  },
  {
    id: 'math', icon: Calculator, label: 'Math & Logic',
    items: [
      { id: 'math_add', label: 'Add', desc: 'Sum two inputs', outType: 'float', inTypes: ['float', 'float'] },
      { id: 'math_sub', label: 'Subtract', desc: 'Subtract inputs', outType: 'float', inTypes: ['float', 'float'] },
      { id: 'math_mult', label: 'Multiply', desc: 'Multiply two inputs', outType: 'float', inTypes: ['float', 'float'] },
      { id: 'math_div', label: 'Divide', desc: 'Divide inputs', outType: 'float', inTypes: ['float', 'float'] },
      { id: 'math_clamp', label: 'Clamp', desc: 'Constrain value range', outType: 'float', inTypes: ['float', 'float', 'float'] },
      { id: 'math_sine', label: 'Sine', desc: 'Trigonometric sine wave', outType: 'float', inTypes: ['float'] },
      { id: 'math_cos', label: 'Cosine', desc: 'Trigonometric cos wave', outType: 'float', inTypes: ['float'] },
      { id: 'math_log', label: 'Log', desc: 'Logarithm base 10', outType: 'float', inTypes: ['float'] },
    ]
  },
  {
    id: 'router', icon: GitMerge, label: 'Flow Control',
    items: [
      { id: 'router_branch', label: 'Branch', desc: 'If/Else logic flow', outType: 'any', inTypes: ['float', 'any', 'any'] },
      { id: 'router_merge', label: 'Merge Flow', desc: 'Combine flow paths', outType: 'any', inTypes: ['any', 'any'] },
    ]
  },
  {
    id: 'database', icon: Database, label: 'Data Sources',
    items: [
      { id: 'data_texture', label: 'Texture 2D', desc: 'Load an image texture', outType: 'texture', inTypes: [] },
      { id: 'data_vector', label: 'Vector Field', desc: 'Load vector data', outType: 'vec3', inTypes: [] },
      { id: 'data_mesh', label: 'Mesh Data', desc: '3D Geometry payload', outType: 'any', inTypes: [] },
    ]
  },
  {
    id: 'utility', icon: Settings, label: 'Utilities',
    items: [
      { id: 'util_timer', label: 'Timer', desc: 'Tick based executions', outType: 'float', inTypes: [] },
      { id: 'util_log', label: 'Console Log', desc: 'Debug values', outType: 'any', inTypes: ['any'] },
      { id: 'util_viewer', label: 'Preview', desc: 'Value visualizer', outType: 'any', inTypes: ['any'] },
    ]
  }
];
