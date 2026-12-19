'use client';
import {useEffect,useState,useRef} from 'react';
import {Coffee,ArrowUpRight,ArrowUp,ArrowDown,Share2,Volume2,VolumeX,Shuffle,Sparkles,Camera as Instagram,Code2 as Github,Music,Mail,Globe,Play as Youtube,Heart,Plus,Trash2,LogOut,ArrowLeft,Eye,Link as LinkIcon,User,Save,MessageCircle,BriefcaseBusiness} from 'lucide-react';
import {defaults,Config} from '@/lib/config';
import {PaperNotice} from './paper-notice';
import Link from 'next/link';
import Image from 'next/image';

import {basePath} from '@/lib/site-path';
import GalleryEditor from './gallery-editor';
import {Images,EyeOff,LoaderCircle} from 'lucide-react';
import Wallpaper, {useAdminScene} from './wallpaper';
import './paper.css';
import './studio.css';
import AdminArrival from './admin-arrival';
const icons:Record<string,typeof Globe>={sparkles:Sparkles,instagram:Instagram,github:Github,music:Music,mail:Mail,globe:Globe,youtube:Youtube,heart:Heart,linkedin:BriefcaseBusiness,chat:MessageCircle,coffee:Coffee};
function Field({label,value,onChange,type='text'}:{label:string;value:string;onChange:(s:string)=>void;type?:string}){return <label className="field"><span>{label}</span><input type={type} value={value} onChange={event=>onChange(event.target.value)}/></label>}
const androidPackages = new Map([
  ['linkedin.com', 'com.linkedin.android'],
  ['instagram.com', 'com.instagram.android'],
  ['github.com', 'com.github.android'],
]);

function profileHref(value: string) {
  if (typeof navigator === 'undefined' || !/Android/i.test(navigator.userAgent)) return value;
  if (!URL.canParse(value)) return value;
  const url = new URL(value);
  const app = androidPackages.get(url.hostname.replace(/^www\./, ''));
  if (url.protocol !== 'https:' || url.port || url.username || url.password || url.hash) return value;
  // For other destinations, Android resolves the link using its registered handlers.
  const packageField = app ? ';package=' + app : '';
  return 'intent://' + url.host + url.pathname + url.search +
    '#Intent;scheme=https;action=android.intent.action.VIEW' + packageField +
    ';S.browser_fallback_url=' + encodeURIComponent(url.href) + ';end';
}

function Profile({config,preview=false,shuffle}:{config:Config;preview?:boolean;shuffle?:()=>void}){
 const coffee=config.links.find(link=>link.id==='coffee' && link.visible);
 const desktopTarget = !preview && typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ? '_blank' : undefined;
 const avatar = !config.avatar || config.avatar === '/vishant-profile.jpeg'
   ? basePath + '/cat.webp' : config.avatar;
 return (
   <><article className="paper">
     <header className="paper-head">
       <Image unoptimized src={avatar} width={96} height={96} alt="" key={avatar}
         onError={event => { event.currentTarget.src = basePath + '/cat.webp'; }} />
       <div className="paper-copy">
         <div className="paper-title">
           <h1>{config.name}</h1>
           {!config.gallery.fixed && config.gallery.items.filter(item=>item.chance>0).length>1 && <button aria-label="Shuffle wallpaper" title="Shuffle wallpaper" onClick={shuffle} disabled={preview}>
             <Shuffle size={21}/>
           </button>}
         </div>
         {config.handle && <small>{config.handle}</small>}
         <p>{config.bio}</p>
         {config.status?.trim() && <small>{config.status}</small>}
       </div>
     </header>
     {config.links.filter(link => link.visible && link!==coffee).map(link => {
       const Icon = icons[link.icon] || Globe;
       return (
         <a className="paper-link" key={link.id} href={preview ? undefined : profileHref(link.url)}
           target={desktopTarget} rel="noopener noreferrer" title={link.subtitle}>
           <Icon size={23} strokeWidth={1.8}/>
           <span>{link.title}</span>
           <ArrowUpRight size={19}/>
         </a>
       );
     })}
   </article>
   {coffee && <a className="paper coffee-slip" href={preview ? undefined : profileHref(coffee.url)} target={desktopTarget} rel="noopener noreferrer">
     <Coffee aria-hidden="true" size={18} strokeWidth={1.6}/>
     <span>{coffee.title}<small>Powered by Vishant Payment</small></span>
     <ArrowUpRight aria-hidden="true" size={14}/>
   </a>}</>
 );
}
export default function Experience({admin=false}:{admin?:boolean}){
 const [config,setConfig]=useState<Config>(defaults),[saved,setSaved]=useState(''),[ready,setReady]=useState(false),[error,setError]=useState(''),[authenticated,setAuthenticated]=useState(false),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[tab,setTab]=useState('links'),[muted,setMuted]=useState(true),[preview,setPreview]=useState(false);
 const [showPassword,setShowPassword]=useState(false);
 const [notice,setNotice]=useState({text:'',id:0});
 function toast(text:string){setNotice(old=>({text,id:old.id+1}))}
 const audio=useRef<AudioContext|null>(null);
 useEffect(()=>{let live=true;Promise.all([fetch(basePath+'/api/settings').then(r=>{if(!r.ok)throw Error('Your links could not be loaded. Please refresh.');return r.json() as Promise<Config>}),admin?fetch(basePath+'/api/auth').then(r=>r.json() as Promise<{authenticated:boolean}>):Promise.resolve(null)]).then(([data,auth])=>{if(live){setConfig(data);setSaved(JSON.stringify(data));setAuthenticated(!!auth?.authenticated);setReady(true)}}).catch(e=>{if(live)setError(e.message)});return()=>{live=false;audio.current?.close()}},[admin]);
 const dirty=saved!==JSON.stringify(config);
 useEffect(()=>{const h=(e:BeforeUnloadEvent)=>{if(admin&&authenticated&&dirty){e.preventDefault();e.returnValue=''}};window.addEventListener('beforeunload',h);return()=>window.removeEventListener('beforeunload',h)},[dirty,admin,authenticated]);
 function update<K extends keyof Config>(key:K,value:Config[K]){setConfig(c=>({...c,[key]:value}))}
 function updateLink<K extends keyof Config['links'][number]>(id:string,key:K,value:Config['links'][number][K]){setConfig(c=>({...c,links:c.links.map(l=>l.id===id?{...l,[key]:value}:l)}))}
 async function login() {
   if (busy) return;
   setShowPassword(false);
   setBusy(true);
   setError('');
   try {
     const response = await fetch(basePath+'/api/auth', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({ password }),
     });
     const result = await response.json().catch(() => null) as { ok?: boolean; error?: string } | null;
     if (!response.ok || result?.ok !== true) {
       throw new Error(result?.error || 'Sign-in failed (HTTP ' + response.status + '). Refresh the page and try again.');
     }
     setAuthenticated(true);
     setPassword('');
     toast('Welcome back!');
   } catch (error) {
     setError(error instanceof Error ? error.message : 'Sign-in failed. Please try again.');
   } finally {
     setBusy(false);
   }
 }
 async function save(){if(busy)return;setBusy(true);setError('');try{const r=await fetch(basePath+'/api/settings',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({...config,gallery:{items:config.gallery.items,fixedIndex:config.gallery.items.findIndex(item=>item.source===config.gallery.fixed)}})});const d=await r.json() as {error?:string;gallery:Config['gallery']};if(!r.ok){if(r.status===401)setAuthenticated(false);throw Error(d.error)}const published={...config,gallery:d.gallery};setConfig(published);setSaved(JSON.stringify(published));toast('Changes saved.')}catch(e){setError(e instanceof Error ? e.message : 'Save failed. Please try again.')}finally{setBusy(false)}}
 async function share(){try{await navigator.clipboard.writeText(location.origin + basePath);toast('Link copied!')}catch{toast('Copy the address from your browser to share.')} }
 async function sound(){if(!audio.current){const ctx=new AudioContext();audio.current=ctx;const gain=ctx.createGain();gain.gain.value=.018;gain.connect(ctx.destination);[130.81,196,261.63,329.63].forEach((frequency,i)=>{const osc=ctx.createOscillator();osc.type='sine';osc.frequency.value=frequency;const g=ctx.createGain();g.gain.value=.25;osc.connect(g);g.connect(gain);osc.start(ctx.currentTime+i*.4)})}if(muted){await audio.current.resume();setMuted(false)}else{await audio.current.suspend();setMuted(true)}}
 function move(index:number,delta:number){setConfig(c=>{const links=[...c.links];[links[index],links[index+delta]]=[links[index+delta],links[index]];return {...c,links}})}
 const background=useAdminScene(config.gallery,admin && ready);
 const wallpaperStyle=background ? {backgroundImage:'url('+background+')'} : undefined;
 if (!admin) return (
   <><Wallpaper gallery={config.gallery} ready={ready || Boolean(error)}>
     {shuffle => <>
       {ready ? <Profile config={config} shuffle={shuffle}/> : error && <p className="paper">{error}</p>}
       <div className="paper-tools">
         <button onClick={sound} aria-label={muted?'Play ambient tones':'Mute ambient tones'}>
           {muted ? <VolumeX size={17}/> : <Volume2 size={17}/>}
         </button>
         <button onClick={share} aria-label="Copy page link"><Share2 size={16}/></button>
       </div>

     </>}
   </Wallpaper><PaperNotice notice={notice}/></>
 );
 return <main className="world studio">
 <AdminArrival background={background} ready={ready||Boolean(error)}>
 <div className="studio-scene" aria-hidden="true" style={wallpaperStyle}/>
 <header className="topbar"><Link className="wordmark" href="/">{config.name}</Link></header>
 {!ready?<div className="loading" role="status">{error}</div>:admin?!authenticated?<section className="login-panel"><div className="envelope" aria-hidden="true"/>
 <h1>Welcome back.</h1><p>Sign in to tend to your little corner.</p><form noValidate onSubmit={e=>{e.preventDefault();if(!password){setError('Enter your password to sign in.');document.getElementById('admin-password')?.focus();return}login()}}>
 <div className="login-field">
   <label htmlFor="admin-password">Admin password</label>
   <div className="password-box">
     <input id="admin-password" name="password" type={showPassword?'text':'password'} autoComplete="current-password"
       required readOnly={busy} value={password} onChange={e=>{setPassword(e.target.value);if(error)setError('')}}
       aria-invalid={!!error} aria-describedby={error?'login-error':undefined}/>
     <button type="button" aria-label={showPassword?'Hide password':'Show password'} disabled={busy}
       onClick={()=>setShowPassword(value=>!value)}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button>
   </div>
 </div>
 {error&&<p id="login-error" className="error" role="alert">{error}</p>}<button type="submit" className="primary-action" disabled={busy}>{busy?<>Signing in… <LoaderCircle className="login-spinner" size={16}/></>:<>Sign in <ArrowUpRight size={16}/></>}</button></form><Link className="back-link" href="/"><ArrowLeft size={14}/> Back to links</Link></section>:<section className="admin-layout"><div className="editor"><div className="editor-header"><h1>Page editor</h1></div><div className="editor-toolbar"><div className="save-state"><span className={dirty?'unsaved':''}/>{dirty?'Unsaved changes':'All changes saved'}</div><button className="text-button" onClick={async()=>{if(dirty&&!confirm('Discard your unsaved changes and sign out?'))return;await fetch(basePath+'/api/auth',{method:'DELETE'});setAuthenticated(false);setConfig(JSON.parse(saved))}}><LogOut size={15}/> Sign out</button></div><nav className="editor-tabs" aria-label="Editor sections">{([['links','Links',LinkIcon],['profile','Profile',User],['gallery','Wallpapers',Images]] as const).map(([key,label,Icon])=><button key={key} className={tab===key?'active':''} onClick={()=>setTab(key)}><Icon size={16}/>{label}</button>)}</nav>
 {tab==='gallery'?<GalleryEditor gallery={config.gallery} busy={busy} update={value=>update('gallery',value)}/>:tab==='links'?<div className="edit-section"><div className="section-title"><div><h2>Links</h2></div><span className="count">{config.links.length}/40</span></div><p className="helper">Reorder links or choose which ones appear on your page.</p>{config.links.map((l,i)=><article className="edit-link" key={l.id}><div className="edit-link-top"><span className="index">{String(i+1).padStart(2,'0')}</span><strong>{l.title||'New link'}</strong><div className="row-actions"><button disabled={i===0} onClick={()=>move(i,-1)} aria-label={'Move '+l.title+' up'}><ArrowUp size={15}/></button><button disabled={i===config.links.length-1} onClick={()=>move(i,1)} aria-label={'Move '+l.title+' down'}><ArrowDown size={15}/></button><button onClick={()=>{if(confirm('Remove this link?'))update('links',config.links.filter(x=>x.id!==l.id))}} aria-label={'Delete '+l.title}><Trash2 size={15}/></button></div></div><Field label="Title" value={l.title} onChange={v=>updateLink(l.id,'title',v)}/><Field label="Description" value={l.subtitle} onChange={v=>updateLink(l.id,'subtitle',v)}/><Field label="Destination URL" type="url" value={l.url} onChange={v=>updateLink(l.id,'url',v)}/><div className="link-options"><label>Icon <select value={l.icon} onChange={e=>updateLink(l.id,'icon',e.target.value)}>{Object.keys(icons).map(k=><option key={k}>{k}</option>)}</select></label><label><input type="checkbox" checked={l.featured} onChange={event=>updateLink(l.id,'featured',event.target.checked)}/>Featured</label><label><input type="checkbox" checked={l.visible} onChange={event=>updateLink(l.id,'visible',event.target.checked)}/>Visible</label></div></article>)}<button className="add-link" disabled={config.links.length>=40} onClick={()=>update('links',[...config.links,{id:crypto.randomUUID(),title:'New link',subtitle:'A new little discovery',url:'https://',icon:'globe',featured:false,visible:true}])}><Plus size={16}/> Add a link</button></div>:<div key="profile" className="edit-section"><h2>The person behind the links</h2><p className="helper">A few words that feel like you.</p><Field label="Display name" value={config.name} onChange={v=>update('name',v)}/><Field label="Handle" value={config.handle} onChange={v=>update('handle',v)}/><label className="field"><span>Bio</span><textarea rows={3} value={config.bio} onChange={e=>update('bio',e.target.value)}/></label><Field label="Avatar image URL (https)" type="url" value={config.avatar} onChange={v=>update('avatar',v)}/><p className="helper">Leave blank for your illustrated avatar.</p><Field label="Status" value={config.status} onChange={v=>update('status',v)}/><Field label="Side note" value={config.tagline} onChange={v=>update('tagline',v)}/><Field label="Footer message" value={config.footer} onChange={v=>update('footer',v)}/></div>}
 {error&&<p className="error" role="alert">{error}</p>}<div className="save-bar"><button className="text-button mobile-preview" onClick={()=>setPreview(!preview)}><Eye size={16}/> Preview</button><button className="primary-action" onClick={save} disabled={busy||!dirty}><Save size={16}/>{busy?"Saving…":"Save changes"}</button><a href={basePath} target="_blank" className="text-button">View page <ArrowUpRight size={15}/></a></div></div><aside className={'preview-column '+(preview?'show-preview':'')}><div className="preview-label"><span/> LIVE PREVIEW<button className="text-button mobile-preview" onClick={()=>setPreview(false)}>Close</button></div><div className="phone-preview" style={wallpaperStyle}><Profile config={config} preview/></div></aside></section>:null}
 </AdminArrival>
 <PaperNotice notice={notice}/>
 </main>
}



