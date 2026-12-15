'use client';
'use strict';
const React = require('react');
const ui = require('./liquid-glass-ui.js');
const {createElement:h, useEffect, useRef, useId, forwardRef} = React;

function classes(base, extra) { return extra ? base + ' ' + extra : base; }

// The mounted adapter owns its canvas. React owns the controls and backdrop.
// Rebind only when controls are added, removed or replaced.
function GlassScene({backdrop, children, className, settings, onError, ...props}) {
  const root = useRef(null);
  const errors = useRef(onError);
  errors.current = onError;
  const key = JSON.stringify(settings);
  useEffect(() => {
    const node = root.current;
    const elements = () => [...node.querySelectorAll('.lg-button,.lg-tabs,.lg-tabs > button,.lg-slider,.lg-switch,.lg-value,.lg-checkbox,.lg-badge,.lg-card,.lg-toast,.lg-options,.lg-options > button')];
    let controls = elements();
    const mount = () => ui.mount(node, { settings: key && JSON.parse(key),
      onError: error => (errors.current || console.warn)(error) });
    let scene = mount();
    const observer = new MutationObserver(() => {
      const next = elements();
      if (next.length === controls.length && next.every((el,i) => controls[i] === el)) return;
      controls = next;
      scene.destroy();
      scene = mount();
    });
    observer.observe(node,{subtree:true,childList:true});
    return () => { observer.disconnect(); scene.destroy(); };
  },[key]);
  return h('div',{...props,ref:root,className:classes('lg-scene',className)},
    h('div',{'data-backdrop':'','aria-hidden':true},backdrop),children);
}

const GlassButton = forwardRef(function GlassButton({material='smoke',className,type='button',...props},ref) {
  return h('button',{...props,ref,type,className:classes('lg-button',className),'data-glass':material});
});
const GlassIconButton = forwardRef(function GlassIconButton({className,...props},ref) {
  return h(GlassButton,{...props,ref,className:classes('lg-icon',className)});
});
const GlassSwitch = forwardRef(function GlassSwitch({material='smoke',className,...props},ref) {
  return h('input',{...props,ref,type:'checkbox',role:'switch',className:classes('lg-switch',className),'data-glass':material});
});
const GlassSlider = forwardRef(function GlassSlider({className,id,value,min,max,showValue=false,suffix='',...props},ref) {
  const generated = useId();
  const input = useRef(null);
  React.useImperativeHandle(ref,()=>input.current,[]);
  useEffect(() => {
    // Programmatic changes don't emit native input events.
    input.current.dispatchEvent(new Event('lg-sync'));
  },[value,min,max]);
  id = id || generated;
  return h(React.Fragment,null,
    h('input',{...props,id,value,min,max,ref:input,type:'range',className:classes('lg-slider',className)}),
    showValue && h('output',{className:'lg-value',htmlFor:id,'data-suffix':suffix}));
});
function GlassTabs({items,defaultValue,onValueChange,material='smoke',className,...props}) {
  const id = useId();
  const list = useRef(null);
  useEffect(() => {
    const node = list.current;
    const changed = e => onValueChange?.(e.detail.tab.value);
    node.addEventListener('lg-change',changed);
    return () => node.removeEventListener('lg-change',changed);
  },[onValueChange]);
  const initial = items.find(item=>!item.disabled && item.value===defaultValue) || items.find(item=>!item.disabled);
  const panelId = i => id+'-panel-'+i;
  return h(React.Fragment,null,
    h('div',{...props,ref:list,className:classes('lg-tabs',className),'data-glass':material},
      items.map((item,i)=>h('button',{key:item.value,type:'button',value:item.value,disabled:item.disabled,
        'aria-selected':item===initial,'aria-controls':panelId(i)},item.label))),
    items.map((item,i)=>h('div',{key:item.value,id:panelId(i),hidden:item!==initial},item.panel)));
}
exports.GlassScene = GlassScene;
exports.GlassButton = GlassButton;
exports.GlassIconButton = GlassIconButton;
exports.GlassSwitch = GlassSwitch;
exports.GlassSlider = GlassSlider;
exports.GlassTabs = GlassTabs;

exports.GlassCheckbox = forwardRef(function GlassCheckbox({material='smoke',className,...props},ref) {
  return h('input',{...props,ref,type:'checkbox',className:classes('lg-checkbox',className),'data-glass':material});
});
exports.GlassCard = forwardRef(function GlassCard({material='smoke',frost=false,className,...props},ref) {
  return h('div',{...props,ref,className:classes('lg-card',className),'data-frost':frost?'true':'false','data-glass':material});
});
exports.GlassBadge = function GlassBadge({material='smoke',className,...props}) {
  return h('span',{...props,className:classes('lg-badge',className),'data-glass':material});
};
exports.GlassToast = function GlassToast({id,children,duration=4000,material='smoke',className}) {
  return h('div',{id,className:classes('lg-toast',className),hidden:true,'data-duration':duration,'data-glass':material},
    children,h('button',{type:'button','aria-label':'Dismiss','data-dismiss':''},'×'));
};
function Popup({items,label,name,defaultValue,onValueChange,onAction,material='smoke',dropdown,className}) {
  const root=useRef(null);
  useEffect(()=>{
    const node=root.current;
    const select=e=>(dropdown?onValueChange:onAction)?.(e.detail.value);
    node.addEventListener('lg-select',select);
    return ()=>node.removeEventListener('lg-select',select);
  },[dropdown,onValueChange,onAction]);
  return h('div',{className:classes(dropdown?'lg-dropdown':'lg-menu',className),ref:root},
    h(GlassButton,{material,'aria-label':dropdown?label:undefined},h('span',{'data-label':''},label)),
    dropdown && name && h('input',{type:'hidden',name,defaultValue}),
    h('div',{className:'lg-options','data-glass':material,hidden:true},
      items.map(item=>h('button',{type:'button',key:item.value,value:item.value,disabled:item.disabled,
        'aria-checked':dropdown && item.value===defaultValue ? true : undefined},item.label))));
}
exports.GlassDropdown = props=>h(Popup,{...props,dropdown:true});
exports.GlassMenu = props=>h(Popup,{...props,dropdown:false});
