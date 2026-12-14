export type MaterialName = 'smoke' | 'clear' | 'ice' | 'amber' | 'red';
export interface Material {
  readonly tint: readonly [number,number,number,number];
  readonly glow:number;
  readonly thickness:number;
  readonly rounding:number;
  readonly gap:number;
}
export type Settings = Record<'ior'|'thick'|'round'|'profile'|'gap'|'disp'|'frost'|'refl'|'key'|'keySize'|'absorb'|'sun'|'shadows'|'sunSize'|'sunH'|'merge', number>;
export type OpticalSettings = Partial<Settings> & { abbe?: number };
export function dispersionIndices(nd:number,abbe:number):[number,number,number];
export interface Shape {
  x:number; y:number; w:number; h?:number; r?:number; n?:number;
  sx?:number; sy?:number; softness?:number; material?:Partial<Material>;
}
export interface RenderOptions {
  background?:TexImageSource; shapes?:Shape[]; settings?:OpticalSettings;
  sunPos?:[number,number] | null; debug?:0|1|2|3; dpr?:number;
}
export interface MountOptions { settings?:OpticalSettings; onError?:(error:unknown)=>void }
export const materials:Readonly<Record<MaterialName,Material>>;
export const defaults:Readonly<Settings>;
export const parameters:readonly (readonly [keyof Settings,string,number,number,number,number])[];
export function pixelRatio(width:number,height:number,device?:number):number;
export function create(canvas:HTMLCanvasElement, options?:{overlay?:boolean}):{
  render(options?:RenderOptions):void; destroy():void;
};
