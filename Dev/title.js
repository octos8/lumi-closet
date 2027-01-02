import {openingArt} from './opening.js'
// The title screen in front of the closet. facts() tells whether there is a game to go on with.
export function titleScreen(root,art,{facts,blocked}){
 const show=openingArt(root,art),main=document.querySelector('main'),menu=root.querySelector('.openMenu'),still=matchMedia('(prefers-reduced-motion:reduce)')
 let open=true,leaving=false;show.play();main.inert=true
 // Privacy and contact are a page of the website.
 if(location.hostname.endsWith('.github.io'))root.querySelector('.openInfo').innerHTML='<a href="info.html">개인정보 · 문의</a>'
 const api={
  get open(){return open},
  get leaving(){return leaving},
  step(p,words){if(root.classList.contains('warm'))p=90+p/10;root.style.setProperty('--p',p+'%');root.querySelector('#opening').textContent=words},
  // The bar makes room for the way in.
  ready(){
   const bar=root.querySelector('#loading');if(bar)bar.hidden=true
   const f=facts(),button=(act,words,cls='',sub='')=>{const b=document.createElement('button');b.type='button';b.dataset.act=act;b.className=cls;b.textContent=words;if(sub){const s=document.createElement('small');s.textContent=sub;b.append(s)}return b}
   menu.replaceChildren(...f.going?[button('begin','이어하기','',f.next),button('reset','처음부터','again')]:[button('begin','화면을 눌러 시작','tap')])
   root.classList.toggle('tapAll',!f.going);menu.firstChild.focus({preventScroll:true,focusVisible:false})
  },
  show(){root.classList.remove('go');root.hidden=false;open=true;leaving=false;main.inert=true;show.play();api.ready()},
  // Opens onto the game like a curtain. then runs when the way is free.
  leave(then){
   if(leaving||!open)return
   leaving=true;root.classList.add('go')
   setTimeout(()=>{api.hide();then?.()},still.matches?30:850)
  },
  // The bar stays in the page, hidden, until the closet can be used.
  hide(){open=leaving=false;root.hidden=true;root.classList.remove('go');menu.replaceChildren();show.stop();main.inert=!!blocked();root.querySelector('#loading')?.remove()}
 }
 root.addEventListener('click',e=>{if(root.classList.contains('tapAll')&&!e.target.closest('button,a'))menu.querySelector('button')?.click()})
 return api
}
