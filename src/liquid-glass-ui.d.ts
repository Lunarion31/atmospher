import type { MountOptions } from './index';
export interface UIOptions extends MountOptions { /** Tab labels bend through the lens while it moves. */ bendLabels?:boolean }
export function mount(scene:HTMLElement,options?:UIOptions):{showToast(id:string):void;redraw():void;refresh():void;destroy():void};
