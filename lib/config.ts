import {defaultGallery} from './gallery';
const coffee = {id:'coffee',title:'Buy me a coffee',subtitle:'Support my work',url:'https://payments.vishant.me/',icon:'coffee',featured:false,visible:true};
export const defaults = { gallery:defaultGallery,
 name:'Vishant', handle:'', bio:'A little curious. A little creative.\nWelcome to my corner of the internet.', tagline:'Somewhere between dreams & everyday life.', avatar:'/vishant-profile.jpeg', accent:'#b8a3e8', theme:'dusk', petals:true, intensity:55, status:'Taking it one day at a time', footer:'Stay a little. Find something you love.',
 links:[
 {id:'linkedin',title:'LinkedIn',subtitle:'Connect with me and follow my work.',url:'https://www.linkedin.com/in/vishant-kataria',icon:'linkedin',featured:true,visible:true},
 {id:'github',title:'GitHub',subtitle:'Take a look through my repositories.',url:'https://github.com/vishant-kataria',icon:'github',featured:false,visible:true},
 {id:'portfolio',title:'My portfolio',subtitle:'Get to know me through my projects.',url:'https://vishant.me',icon:'globe',featured:false,visible:true},
 {id:'instagram',title:'Instagram',subtitle:'Find me on Instagram as @vishant_xyz_.',url:'https://www.instagram.com/vishant_xyz_/',icon:'instagram',featured:false,visible:true},
 {id:'kryfo',title:'Chat with me on Kryfo',subtitle:'Say hello to @programmer.',url:'https://relay.kryfo.app/@programmer',icon:'chat',featured:false,visible:true},coffee]
};
export type Config = typeof defaults;
// Apply the requested links once to profiles saved before this revision.
// Later admin saves retain their own links, including an intentionally empty list.
export function currentConfig(stored: (Config & {linksRevision?:number;profileRevision?:number}) | null): Config {
 if (!stored) return defaults;
 return {...stored, gallery:stored.gallery ?? defaultGallery, ...(stored.profileRevision === 3 ? {} : {name:defaults.name,handle:defaults.handle,avatar:defaults.avatar}), links: stored.linksRevision === 3 ? stored.links :
   stored.linksRevision !== 2 ? defaults.links :
   stored.links.length >= 40 || stored.links.some(l=>l.id===coffee.id || /^https?:\/\/payments\.vishant\.me(?:[/?#]|$)/i.test(l.url))
    ? stored.links : [...stored.links,coffee]};
}
