import {playReveal} from './sound.js';
export const wishes = {
  Duck: 'May the little things make you laugh out loud, and the big worries roll right off your back.',
  Lollipop: 'Here’s to sweet surprises, good company, and days worth savoring.',
  Penguin: 'May you find your footing, even on slippery days, and have someone to laugh with along the way.',
  Bear: 'May you feel as loved and cared for as you make others feel.',
  Rocket: 'May the idea you’ve been quietly dreaming about finally take flight.',
  Gingerbread: 'May your home be full of good smells, familiar voices, and laughter that lasts long after dinner.',
  Cactus: 'May you grow at your own pace and bloom in places you never expected.',
  Star: 'On the days you forget how brightly you shine, may someone remind you.'
};
const keys=Object.keys(wishes);
let selected;
try{selected=localStorage.getItem('christmas-gift-v1');}catch{}
if(!keys.includes(selected)) selected=keys[Math.floor(Math.random()*keys.length)];

export {selected};
export function openGift(element){
  playReveal();
  try{localStorage.setItem('christmas-gift-v1',selected);}catch{}
  element.setAttribute('aria-label',selected+'. '+wishes[selected]+' Merry Christmas!');
}
