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
  const landing=['/otaku/mac/','/otaku/mac/index.html'].includes(location.pathname)
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  function updateMotion(event){
    const transition=event?.viewTransition
    // Canceled transitions are normal if one side opts out, or navigation is interrupted.
    transition?.ready?.catch(error=>{if(error.name!=='AbortError')console.warn(error.message)})
    if(!landing)return
    let calm=motion.matches
    try{calm ||= profile.getItem('otaku-effects')==='0'}catch{}
    document.documentElement.classList.toggle('calm',calm)
    if(calm)transition?.skipTransition()
  }
  updateMotion()
  addEventListener('pageswap',updateMotion)
  addEventListener('pagereveal',updateMotion)
  if(landing){
    motion.addEventListener('change',updateMotion)
    window.clubOnStorage(updateMotion)
  }
})()
