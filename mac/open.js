'use strict'
;(()=>{
  const byId=id=>document.getElementById(id)
  const root=document.documentElement
  const body=document.body
  const open=byId('open')
  const flip=byId('flip')
  const share=byId('share')
  const front=document.querySelector('.front')
  const calm=()=>root.classList.contains('calm')
  function cover(anime){
    body.dataset.side=anime?'anime':'manga'
    byId('red').setAttribute('aria-hidden',String(anime))
    byId('blue').setAttribute('aria-hidden',String(!anime))
    byId('side').textContent=anime?'Anime cover':'Manga cover'
  }
  function target(){
    // Never hand arbitrary URLs or query parameters to the native app.
    const path=location.hash.slice(1)
    const valid=/^(?:manga\/(?:title\/[1-9]\d{0,11}|read\/[1-9]\d{0,11}\/\d{1,6}(?:\.\d{1,8})?|updates)|anime\/(?:show\/[1-9]\d{0,11}|episode\/[1-9]\d{0,11}\/[1-9]\d{0,5}|watch))$/.test(path)
    // The published app accepts up to 12 digits. Longer catalog IDs need a title search.
    const finder=/^manga\/(?:title\/[1-9]\d{12}|read\/[1-9]\d{12}\/\d{1,6}(?:\.\d{1,8})?)$/.test(path)
    byId('intro').hidden=finder
    byId('find').hidden=!finder
    byId('action').textContent=finder?'Open Manga Finder':'Open in OTAKU'
    open.hidden=!valid&&!finder
    if(finder)open.href='otakuclub://manga/find'
    else if(valid)open.href='otakuclub://'+path
    else open.removeAttribute('href')
    // Keep keyboard order consistent with the primary action, share, then secondary download.
    const primary=open.hidden?byId('download'):open
    if(primary.nextElementSibling!==share)primary.after(share)
    cover(valid&&path.startsWith('anime/'))
  }
  target()
  addEventListener('hashchange',target)
  flip.hidden=false
  flip.addEventListener('click',()=>cover(body.dataset.side!=='anime'))
  const belt=document.querySelector('.belt')
  const repeat=belt.firstElementChild
  for(let i=1;i<4;i++)belt.append(repeat.cloneNode(true))
  requestAnimationFrame(()=>requestAnimationFrame(()=>body.classList.add('ready')))

  // In-page navigation must leave an in-app episode or chapter in the URL.
  for(const a of document.querySelectorAll('a[href^="#"]')){
    a.addEventListener('click',event=>{
      if(event.button!==0||event.altKey||event.ctrlKey||event.shiftKey||event.metaKey)return
      event.preventDefault()
      const bottom=a.hash==='#install'
      const focus=bottom?byId('install'):document.querySelector('.logo')
      focus.focus({preventScroll:true})
      const section=bottom?focus:front
      section.scrollIntoView({block:'start',behavior:calm()?'instant':'smooth'})
    })
  }

  // Sharing the installer never shares someone's current book or episode.
  const url='https://michaelparker33.github.io/otaku/mac/'
  let restore
  share.hidden=false
  share.addEventListener('click',async()=>{
    const tip=share.querySelector('.tip')
    const manual=byId('manual')
    clearTimeout(restore)
    share.classList.remove('copied')
    tip.textContent='Copy link'
    try{
      await navigator.clipboard.writeText(url)
      manual.hidden=true
      tip.textContent='Link copied'
      byId('notice').textContent='Download page link copied.'
      share.classList.add('copied')
      restore=setTimeout(()=>{
        share.classList.remove('copied')
        tip.textContent='Copy link'
        byId('notice').textContent=''
      },2100)
    }catch{
      manual.hidden=false
      const input=manual.querySelector('input')
      input.value=url
      input.focus()
      input.select()
      byId('notice').textContent='Link selected. Copy it to share the download page.'
    }
  })
  fetch('../update.json',{cache:'no-store',credentials:'omit'}).then(r=>r.ok?r.json():null).then(data=>{
    if(!data||!/^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(data.version)||!Number.isSafeInteger(data.bytes)||data.bytes<=0)return
    byId('version').textContent='v'+data.version
    byId('size').textContent=Math.max(1,Math.round(data.bytes/1e6))+' MB'
    byId('size').hidden=false
  }).catch(()=>{})

  // Keep the pointer and scroll layers independent from the cover change.
  let frame=0,x=0,y=0
  const style=front.style
  function paint(){
    frame=0
    const still=calm()
    const progress=still?0:Math.min(1,Math.max(0,scrollY)/front.offsetHeight)
    const px=value=>value.toFixed(2)+'px'
    style.setProperty('--dx',px(still?0:x))
    style.setProperty('--dy',px(still?0:y))
    style.setProperty('--scroll',px(progress*54))
    style.setProperty('--slide-y',px(progress*32))
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
  front.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'||calm())return
    x=(event.clientX/innerWidth-.5)*14
    y=(event.clientY/innerHeight-.5)*10
    schedule()
  })
  front.addEventListener('pointerleave',()=>{x=y=0;schedule()})
  addEventListener('scroll',schedule,{passive:true})
  addEventListener('resize',schedule)
  addEventListener('pageshow',schedule)
  new MutationObserver(()=>{x=y=0;schedule()}).observe(root,{attributes:true,attributeFilter:['class']})
})()
