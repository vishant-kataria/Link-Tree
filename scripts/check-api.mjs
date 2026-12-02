import assert from 'node:assert/strict';
const request=async (...args)=>{await new Promise(r=>setTimeout(r,350));const response=await fetch(...args);if(response.status===503)console.log(await response.clone().text());return response};
const base=process.env.TEST_BASE_URL||'http://localhost:3000/link-tree';
const original=await (await request(base+'/api/settings')).json();
assert.equal(original.theme,'dusk');
let r=await request(base+'/api/settings',{method:'PUT',headers:{Origin:new URL(base).origin,'Content-Type':'application/json'},body:JSON.stringify(original)});assert.equal(r.status,401);await r.text();
r=await request(base+'/api/auth',{method:'POST',headers:{Origin:new URL(base).origin,'Content-Type':'application/json'},body:JSON.stringify({password:'wrong'})});assert.equal(r.status,401);await r.text();
r=await request(base+'/api/auth',{method:'POST',headers:{Origin:new URL(base).origin,'Content-Type':'application/json'},body:JSON.stringify({password:process.env.TEST_ADMIN_PASSWORD})});assert.equal(r.status,200);await r.text();const cookie=r.headers.get('set-cookie').split(';')[0];assert.match(r.headers.get('set-cookie'),/HttpOnly/);
const headers={Origin:new URL(base).origin,Cookie:cookie,'Content-Type':'application/json'};
r=await request(base+'/api/settings',{method:'PUT',headers,body:JSON.stringify({...original,links:[{...original.links[0],url:'javascript:alert(1)'}]})});assert.equal(r.status,400);await r.text();
r=await request(base+'/api/settings',{method:'PUT',headers:{...headers,Origin:'https://evil.example'},body:JSON.stringify(original)});assert.equal(r.status,401);await r.text();
r=await request(base+'/api/settings',{method:'PUT',headers,body:JSON.stringify({...original,status:'Persistence check'})});assert.equal(r.status,200);await r.text();assert.equal((await(await request(base+'/api/settings')).json()).status,'Persistence check');
r=await request(base+'/api/settings',{method:'PUT',headers,body:JSON.stringify(original)});assert.equal(r.status,200);await r.text();
await request(base+'/api/auth',{method:'DELETE',headers});assert.equal((await(await request(base+'/api/auth',{headers})).json()).authenticated,false);
console.log('PASS: public read, unauthorized writes, wrong password, valid login, safe URLs, origin checks, persistence, restore, logout.');





