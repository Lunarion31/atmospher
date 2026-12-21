import type { MountOptions, BackdropSource } from './index';
export const sources:{ snapshot():BackdropSource; canvas():BackdropSource };
export function mount(scene:HTMLElement,options?:MountOptions):{
  refresh():void; redraw():void; track(animation:Animation):void; destroy():void;
};
