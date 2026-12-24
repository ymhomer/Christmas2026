import {selected,openGift} from './selection.js';

const card=document.getElementById('card');
const canvas=document.querySelector('canvas');
let opened=false;

function showCard(){
  canvas.hidden=true;
  card.hidden=false;
  const image=new Image();
  image.src='./cards/'+selected+'.webp';
  function open(){
    if(opened)return;
    opened=true;
    openGift(card);
    card.src=image.src;
    card.alt=card.getAttribute('aria-label');
    card.removeAttribute('role');
    card.removeAttribute('tabindex');
  }
  card.addEventListener('click',open);
  card.addEventListener('keydown',event=>{
    if(event.key==='Enter'||event.key===' '){
      event.preventDefault();
      open();
    }
  });
}

if(!window.WebGL2RenderingContext || !window.DecompressionStream || !window.PointerEvent){
  showCard();
}else{
  import('./gift.js').catch(showCard);
}
