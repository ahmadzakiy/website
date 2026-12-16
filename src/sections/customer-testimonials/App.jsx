"use client";
import {useEffect, useRef, useState} from 'react';
import testimonials from './testimonials.json';

function Arrow({previous, disabled, onClick}) {
  return <span className="arrow-border"><button className={`arrow ${previous?'prev':'next'}`} aria-label={previous?'Previous slide':'Next slide'} disabled={disabled} onClick={onClick}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={previous?'M15 4.5 7.5 12 15 19.5':'M9 4.5 16.5 12 9 19.5'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg></button></span>
}

export default function App(){
 const viewport=useRef(null), pointer=useRef(null);
 const [width,setWidth]=useState(1440),[index,setIndex]=useState(0),[drag,setDrag]=useState(0),[dragging,setDragging]=useState(false);
 useEffect(()=>{const ob=new ResizeObserver(([entry])=>setWidth(entry.contentRect.width));ob.observe(viewport.current);return()=>ob.disconnect()},[]);
 const perView=width>=991?2.2:width>=768?1.2:width>=540?1.1:1.05;
 const gap=width>=991?32:width>=768?20:width>=540?16:8;
 const cardWidth=(width-gap*(perView-1))/perView, step=cardWidth+gap;
 const maxOffset=step*testimonials.length-gap-width;
 const maxIndex=Math.ceil(maxOffset/step);
 const offset=Math.min(index*step,maxOffset);
 const go=(n)=>setIndex(Math.max(0,Math.min(maxIndex,n)));
 function down(e){if(e.button!==0)return;pointer.current={x:e.clientX,time:performance.now()};setDragging(true);e.currentTarget.setPointerCapture(e.pointerId)}
 function move(e){if(!pointer.current)return;let delta=e.clientX-pointer.current.x;if((offset===0&&delta>0)||(offset===maxOffset&&delta<0))delta=Math.sign(delta)*Math.pow(Math.abs(delta),.85);setDrag(delta)}
 function up(e){if(!pointer.current)return;const delta=e.clientX-pointer.current.x;const duration=performance.now()-pointer.current.time;pointer.current=null;setDragging(false);setDrag(0);if(Math.abs(delta)>5&&(duration<300||Math.abs(delta)>step*.5))go(index+(delta<0?1:-1));}
 return <main className="testimonial-page"><section className="testimonials" aria-labelledby="testimonial-title"><header><h2 id="testimonial-title">Customer Testimonials</h2><p>Real Results. Real Customers.</p></header><div className="carousel" ref={viewport} aria-roledescription="carousel" aria-label="Customer testimonials" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{pointer.current=null;setDragging(false);setDrag(0)}}><div className="track" style={{gap,transform:`translate3d(${-offset+drag}px,0,0)`,transition:dragging?'none':undefined}}>{testimonials.map((t,i)=><article className="card" key={t.name} role="group" aria-label={`${i+1} / ${testimonials.length}`} style={{width:cardWidth}}><div className="quote-wrap"><img className="mobile-quote-logo" src="https://assets.21st.dev/42nd/studio/6a18e8183e8641be804e41509a92c9a56a2be928f7621701a7bdd1f3238a9a4c/assets/quote-logo.svg" alt="" draggable="false"/><p className="quote">{t.quote}</p></div><div className="card-bottom"><div className="author">{t.avatar&&<img className="portrait" src={t.avatar} alt="" draggable="false"/>}<div className="author-details"><p className="name">{t.name}</p><p className="role">{t.role}</p></div></div><span className="separator"/><img className={`logo logo-${i}`} src={t.logo} alt="" draggable="false" style={{width:i===10?'auto':t.logoWidth}}/></div></article>)}</div></div><nav className="arrows" aria-label="Testimonial navigation"><Arrow previous disabled={index===0} onClick={()=>go(index-1)}/><Arrow disabled={index===maxIndex} onClick={()=>go(index+1)}/></nav></section></main>
}
