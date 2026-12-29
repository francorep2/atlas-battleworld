// Imágenes propias: se guardan en IndexedDB, solo en este navegador.
const open=()=>new Promise((ok,no)=>{const q=indexedDB.open('atlas-bw',1);q.onupgradeneeded=()=>q.result.createObjectStore('img');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})
const run=async(mode,fn)=>{const db=await open();return new Promise((ok,no)=>{const t=db.transaction('img',mode),q=fn(t.objectStore('img'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})}
export const load=n=>run('readonly',s=>s.get(n))
export const save=(n,v)=>run('readwrite',s=>s.put(v,n))
