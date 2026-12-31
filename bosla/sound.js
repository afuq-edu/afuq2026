/* أصوات طبيعية غير موسيقية تُولَّد في المتصفح: خشب السفينة، قطرة ماء، ورق، شراع، بحر */
window.SND=(function(){
var C=null,on=true,sea=null;try{on=localStorage.getItem('bosla:snd')!=='0';}catch(e){}
function ctx(){if(!C){var A=window.AudioContext||window.webkitAudioContext;if(!A)return null;C=new A();}if(C.state==='suspended')C.resume();return C;}
function noise(c,s,brown){var n=Math.floor(c.sampleRate*s),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0),l=0;for(var i=0;i<n;i++){var w=Math.random()*2-1;if(brown){l=(l+.02*w)/1.02;d[i]=l*3.2;}else d[i]=w;}return b;}
function burst(f,q,dur,vol,type,f2){var c=ctx();if(!c)return;var s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;s.buffer=noise(c,dur);b.type=type||'bandpass';b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+dur);b.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.02,dur/6));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b);b.connect(g);g.connect(c.destination);s.start();}
function drop(f,delay,vol){var c=ctx();if(!c)return;var o=c.createOscillator(),g=c.createGain(),t=c.currentTime+(delay||0);o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.3,t+.07);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol||.12,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.11);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.13);}
var F={tap:function(){burst(1100,5,.05,.5);burst(420,4,.06,.35);},on:function(){burst(900,6,.05,.45);drop(420,.02,.08);},off:function(){burst(520,5,.07,.4);},
 no:function(){burst(170,3,.14,.9);burst(130,3,.2,.6);},ok:function(){drop(380,0,.13);drop(520,.09,.09);},page:function(){burst(2600,.8,.22,.10,'bandpass',900);},
 sail:function(){burst(300,.6,.75,.28,'bandpass',900);},stamp:function(){burst(150,2,.16,1);burst(900,2,.05,.4);}};
function play(n){if(!on||!F[n])return;try{F[n]();}catch(e){}}
return {play:play,isOn:function(){return on;},toggle:function(){on=!on;try{localStorage.setItem('bosla:snd',on?'1':'0');}catch(e){}if(on)play('on');return on;},
 sea:function(){if(sea){var s=sea;sea=null;s.g.gain.linearRampToValueAtTime(0,C.currentTime+.6);setTimeout(function(){s.s.stop();s.l.stop();},700);return false;}
  var c=ctx();if(!c)return false;var s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),w=c.createGain(),l=c.createOscillator(),lg=c.createGain();s.buffer=noise(c,6,true);s.loop=true;f.type='lowpass';f.frequency.value=700;g.gain.value=0;g.gain.linearRampToValueAtTime(.35,c.currentTime+1.5);w.gain.value=.6;l.frequency.value=.13;lg.gain.value=.38;l.connect(lg);lg.connect(w.gain);s.connect(f);f.connect(w);w.connect(g);g.connect(c.destination);s.start();l.start();sea={s:s,l:l,g:g};return true;}};
})();
