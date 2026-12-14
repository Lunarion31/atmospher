import type { MountOptions } from './index';
export function mount(scene:HTMLElement,options?:MountOptions):{
  refresh():void; redraw():void; track(animation:Animation):void; destroy():void;
};
