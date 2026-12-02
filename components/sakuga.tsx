'use client';
import {basePath} from '@/lib/site-path';
import React,{useEffect,useRef} from 'react';
const names=['button','input','toggle','slider','checkbox','toast','tooltip'];
export function SakugaLoader(){useEffect(()=>{names.forEach(name=>{if(!document.querySelector('script[data-sakuga="'+name+'"]')){const s=document.createElement('script');s.src=basePath+'/sakuga-vfx/'+name+'.js';s.dataset.sakuga=name;document.body.appendChild(s)}})},[]);return null;}
type SkElement = HTMLElement & { value: string | number; checked: boolean };
export function Sk({kind,children,onAction,value,checked,...props}: {kind:string;children?:React.ReactNode;onAction?:(el:SkElement)=>void;value?:string|number;checked?:boolean;[key:string]:unknown}){
 const ref=useRef<SkElement>(null);
 useEffect(()=>{const el=ref.current;if(!el)return;const event=kind==='button'?'click':kind==='input'||kind==='slider'?'input':'change';const handler=()=>onAction?.(el);el.addEventListener(event,handler);return()=>el.removeEventListener(event,handler)},[kind,onAction]);
 useEffect(()=>{let live=true;customElements.whenDefined('sakuga-'+kind).then(()=>{if(live&&ref.current){if(value!==undefined&&ref.current.value!==value)ref.current.value=value;if(checked!==undefined)ref.current.checked=checked;}});return()=>{live=false}},[kind,value,checked]);
 return React.createElement('sakuga-'+kind,{...props,ref,...(value!==undefined?{value}:{}),...(checked?{checked:''}:{})},children);
}
export function toast(message:string){document.querySelector<HTMLElement & {show?:(message:string)=>void}>('sakuga-toast')?.show?.(message)}

