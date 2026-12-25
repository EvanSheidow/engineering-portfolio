'use strict';
const find = query => document.querySelector(query);
const all = query => document.querySelectorAll(query);

find('.print')?.addEventListener('click', () => window.print());

function activate(button) {
  for (const option of button.parentElement.querySelectorAll('button')) {
    option.setAttribute('aria-pressed', String(option === button));
  }
}
// Travel along one path so the tip clears the fixture, even when steps are skipped.
const model = find('.motion');
if (model) {
  const steps = [
    'The tip is on the joint. Select a step to follow the iron to the cleaner.',
    'The Z motor lifts the tip clear of the fixture.',
    'The X motor carries the raised tip across to the cleaning station.',
    'The cup turns while the tip is in the brass wool. Lifting the tip stops the cup.'
  ];
  const stops = [0, 345, 1010, 1410];
  const head=model.querySelector('.head'), tip=model.querySelector('.tip');
  const wool=model.querySelector('.wool'), stripe=model.querySelector('.index-mark');
  const note=model.querySelector('figcaption');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let position=0, selected=0, angle=0, last=0, frame=0;
  const ease = value => {
    const x = Math.max(0,Math.min(1,value));
    return x*x*(3-2*x);
  };
  function draw(now) {
    frame=0;
    if (!model.getClientRects().length) return;
    const dt=last ? Math.min(65,Math.max(0,now-last)) : 0;
    last=now;
    const target=stops[selected];
    position=reduce.matches?target:position+Math.max(-dt,Math.min(dt,target-position));
    const x = 310*ease((position-stops[1])/(stops[2]-stops[1]));
    const y = -40*ease(position/stops[1])+48*ease((position-stops[2])/(stops[3]-stops[2]));
    head.setAttribute('transform','translate('+x+' 0)');
    tip.setAttribute('transform','translate(0 '+y+')');
    const engaged=position===stops[3] && selected===3;
    const rotating=engaged && !reduce.matches;
    model.classList.toggle('engaged',engaged);
    if (rotating) {
      angle=(angle+dt*.245)%360;
      wool.setAttribute('transform','rotate('+angle+')');
      // The index stripe passes behind the cylindrical wall for half a turn.
      const a=angle*Math.PI/180, z=Math.cos(a);
      const dx=-41*Math.sin(a);
      stripe.setAttribute('transform','translate('+dx+' '+(11*(z-1))+')');
      stripe.setAttribute('visibility',z>0?'visible':'hidden');
      stripe.setAttribute('stroke-width',Math.max(.8,5.5*z));
    }
    const text=position===target ? steps[selected] :
      position>stops[2] ? (selected===3 ? 'The tip descends into the brass wool.' : 'The cleaner stops as the tip lifts out of the wool.') :
      position>stops[1] ? 'The carriage moves along the rail with the tip raised.' :
      selected===0 ? 'The tip descends to the joint.' : 'The tip lifts clear of the fixture.';
    if(note.textContent!==text) note.textContent=text;
    if(position!==target || rotating) frame=requestAnimationFrame(draw);
  }
  function renderStep() {
    if(frame) cancelAnimationFrame(frame);
    last=0;
    draw(performance.now());
  }
  for (const button of model.querySelectorAll('[data-station]')) {
    button.addEventListener('click',()=>{
      activate(button);
      selected=Number(button.dataset.station);
      renderStep();
    });
  }
  reduce.addEventListener('change',renderStep);
  window.addEventListener('hashchange',()=>requestAnimationFrame(renderStep));
}
const slider = find('#tempo');
if (slider) {
  function showTime() {
    const bpm = Number(slider.value);
    find('.tempo output').textContent = bpm+' BPM';
    find('#gap').textContent = Math.round(60000/bpm)+' ms per beat';
    find('.timing b').style.width = bpm/6+'%';
    slider.setAttribute('aria-valuetext',bpm+' beats per minute');
  }
  slider.addEventListener('input',showTime);
  showTime();
}
if (window.PhotoSwipeLightbox && window.PhotoSwipe) {
  for(const gallery of all('.photos,.drive')) {
    const viewer=new PhotoSwipeLightbox({
      gallery,children:'a',pswpModule:PhotoSwipe,bgOpacity:.95,
      showHideAnimationType:'fade',loop:false
    });
    viewer.init();
  }
}
