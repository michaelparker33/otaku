// Keep OTAKU backups, imports and preferences separate from other Pages projects.
;(()=>{
  const prefix='club1/'
  const keys=()=>Object.keys(localStorage).filter(k=>k.startsWith(prefix))
  const profile=window.clubProfile={
    get length(){return keys().length},
    key:i=>keys()[i]?.slice(prefix.length)??null,
    getItem:k=>localStorage.getItem(prefix+k),
    setItem:(k,v)=>localStorage.setItem(prefix+k,v),
    removeItem:k=>localStorage.removeItem(prefix+k)
  }
  window.clubOnStorage=fn=>addEventListener('storage',event=>{
    if(event.storageArea!==localStorage||event.key&&!event.key.startsWith(prefix))return
    fn({key:event.key?.slice(prefix.length)||null,storageArea:profile,newValue:event.newValue})
  })
})()

