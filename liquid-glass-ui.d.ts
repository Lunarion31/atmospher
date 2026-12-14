import type { MountOptions } from './index';
export function mount(scene:HTMLElement,options?:MountOptions):{showToast(id:string):void;redraw():void;refresh():void;destroy():void};
