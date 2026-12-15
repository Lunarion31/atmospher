import type { MountOptions } from './index';
export interface UIOptions extends MountOptions { /** Tab labels bend through the lens while it moves. */ bendLabels?:boolean }
export function mount(scene:HTMLElement,options?:UIOptions):{showToast(id:string):void;redraw():void;refresh():void;destroy():void};

export interface LiveOptions { finish?:'smoke'|'clear'|'ice'|'amber'|'red'; /** A full lens, as on round icon buttons. */ lens?:boolean; /** Width of the bending edge, px. */ edge?:number; thickness?:number; /** Height above the page, px. */ gap?:number; ior?:number; profile?:number; /** Colour fringe, 0 for none. */ dispersion?:number }
/** Glass over the live page (Chromium only; `live` is false elsewhere and the element is left alone). */
export function live(element:HTMLElement,options?:LiveOptions):{live:boolean;update():void;destroy():void};
