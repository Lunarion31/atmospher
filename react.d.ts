import type * as React from 'react';
import type { MaterialName, MountOptions } from './index';
type Glass = {material?:MaterialName};
type Button = React.ComponentPropsWithRef<'button'> & Glass;
type Input = Omit<React.ComponentPropsWithRef<'input'>,'type'>;
export function GlassScene(props:Omit<React.ComponentPropsWithoutRef<'div'>,'onError'> & MountOptions & {backdrop:React.ReactNode}):React.ReactElement;
export const GlassButton:React.ForwardRefExoticComponent<Button>;
export const GlassIconButton:React.ForwardRefExoticComponent<Button & {'aria-label':string}>;
export const GlassSwitch:React.ForwardRefExoticComponent<Input & Glass>;
export const GlassSlider:React.ForwardRefExoticComponent<Input & {showValue?:boolean;suffix?:string}>;
export interface GlassTab { value:string;label:React.ReactNode;panel?:React.ReactNode;disabled?:boolean }
export function GlassTabs(props:Omit<React.ComponentPropsWithoutRef<'div'>,'children'|'defaultValue'> & Glass & {
  items:readonly GlassTab[]; defaultValue?:string; onValueChange?:(value:string)=>void
}):React.ReactElement;
export const GlassCheckbox:React.ForwardRefExoticComponent<Input & Glass>;
export function GlassBadge(props:React.ComponentPropsWithoutRef<'span'> & Glass):React.ReactElement;
export function GlassToast(props:Glass & {id:string;children:React.ReactNode;duration?:number;className?:string}):React.ReactElement;
type Popup = Glass & {label:string;className?:string;items:readonly {label:string;value:string;disabled?:boolean}[]};
export function GlassDropdown(props:Popup & {name?:string;defaultValue?:string;onValueChange?:(value:string)=>void}):React.ReactElement;
export function GlassMenu(props:Popup & {onAction?:(value:string)=>void}):React.ReactElement;
export const GlassCard:React.ForwardRefExoticComponent<React.ComponentPropsWithRef<'div'> & Glass & {frost?:boolean}>;
