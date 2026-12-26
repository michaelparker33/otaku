const link=document.querySelector('#open')
function target(){
  const path=location.hash.slice(1)
  const valid=/^(?:manga\/(?:title\/\d{1,12}|read\/\d{1,12}\/\d{1,6}(?:\.\d{1,8})?|updates)|anime\/(?:show\/\d{1,12}|episode\/\d{1,12}\/[1-9]\d{0,5}|watch))$/.test(path)
  link.hidden=!valid
  if(valid)link.href='otakuclub://'+path
  else link.removeAttribute('href')
}
target()
addEventListener('hashchange',target)
fetch('../update.json',{cache:'no-store',credentials:'omit'}).then(r=>r.ok?r.json():null).then(data=>{
  if(!data||!/^\d+\.\d+\.\d+$/.test(data.version)||!Number.isSafeInteger(data.bytes))return
  document.querySelector('#version').textContent='MAC · V'+data.version
  document.querySelector('#size').textContent=' · '+Math.round(data.bytes/1e6)+' MB'
}).catch(()=>{})
