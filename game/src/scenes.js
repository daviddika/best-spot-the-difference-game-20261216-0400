// Second Look — six hand-drawn canvas scenes. Each painter draws the same
// picture twice; on the Twin panel, every dealt difference flips one detail.
// No images, no fonts, no network: every pixel below is painted in code, so
// the Original and the Twin can only ever disagree where a lie was dealt.
export const W = 560, H = 420;
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function fill(c,col,x,y,w,h,r=0){c.fillStyle=col;if(r){rr(c,x,y,w,h,r);c.fill();}else c.fillRect(x,y,w,h);}
function circ(c,col,x,y,r){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();}
function ell(c,col,x,y,rx,ry,rot=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,7);c.fill();}
function poly(c,col,pts){c.fillStyle=col;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))c.lineTo(p[0],p[1]);c.closePath();c.fill();}
function line(c,col,x1,y1,x2,y2,w=3){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function txt(c,s,x,y,size,col,align='center',font='Georgia'){c.fillStyle=col;c.font=`bold ${size}px ${font},serif`;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);}
function cloud(c,x,y,s,col='#ffffff'){ell(c,col,x,y,34*s,15*s);ell(c,col,x-24*s,y+5*s,24*s,11*s);ell(c,col,x+26*s,y+5*s,26*s,12*s);ell(c,col,x+2*s,y-10*s,24*s,13*s);}
function bird(c,x,y,s,col='#334155'){c.strokeStyle=col;c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.arc(x-8*s,y,8*s,3.4,5.9);c.stroke();c.beginPath();c.arc(x+8*s,y,8*s,3.5,6.0);c.stroke();}
function cat(c,x,y,s,body='#f59e0b',belly='#fff7ed'){ell(c,body,x,y,17*s,11*s);circ(c,body,x+15*s,y-9*s,9*s);poly(c,body,[[x+8*s,y-15*s],[x+11*s,y-24*s],[x+15*s,y-15*s]]);poly(c,body,[[x+17*s,y-15*s],[x+22*s,y-23*s],[x+24*s,y-13*s]]);ell(c,belly,x+2*s,y+3*s,10*s,6*s);c.strokeStyle=body;c.lineWidth=4*s;c.beginPath();c.arc(x-18*s,y-4*s,10*s,2.6,5.4);c.stroke();circ(c,'#1f2937',x+18*s,y-10*s,1.6*s);line(c,'#1f2937',x+21*s,y-6*s,x+27*s,y-7*s,1);line(c,'#1f2937',x+21*s,y-4*s,x+27*s,y-2*s,1);}
function person(c,x,y,s,skin,shirt,pants,hat){line(c,pants,x,y+22*s,x-9*s,y+46*s,7*s);line(c,pants,x,y+22*s,x+10*s,y+46*s,7*s);fill(c,shirt,x-11*s,y-6*s,22*s,31*s,8*s);line(c,shirt,x-10*s,y,x-22*s,y+20*s,6*s);line(c,shirt,x+10*s,y,x+21*s,y+16*s,6*s);circ(c,skin,x,y-17*s,11*s);if(hat){ell(c,hat,x,y-25*s,17*s,5*s);fill(c,hat,x-10*s,y-34*s,20*s,10*s,4*s);}else{ell(c,'#3f2d20',x,y-23*s,11*s,7*s);}circ(c,'#222',x-4*s,y-17*s,1.4*s);circ(c,'#222',x+4*s,y-17*s,1.4*s);c.strokeStyle='#8a4b2a';c.lineWidth=1.6;c.beginPath();c.arc(x,y-13*s,4*s,0.3,2.8);c.stroke();}
function tree(c,x,y,s,leaf='#2f9e44',trunk='#7c4a2d'){fill(c,trunk,x-5*s,y-52*s,10*s,54*s,4*s);circ(c,leaf,x,y-78*s,34*s);circ(c,leaf,x-27*s,y-58*s,24*s);circ(c,leaf,x+27*s,y-58*s,25*s);circ(c,'#ffffff33',x-12*s,y-88*s,14*s);}
function lampPost(c,x,y,s,on=true){line(c,'#263238',x,y,x,y-78*s,5*s);line(c,'#263238',x,y-78*s,x+18*s,y-84*s,4*s);if(on){circ(c,'#fde68a55',x+20*s,y-72*s,20*s);circ(c,'#fbbf24',x+20*s,y-72*s,8*s);}else circ(c,'#94a3b8',x+20*s,y-72*s,8*s);fill(c,'#263238',x+12*s,y-84*s,16*s,5*s,2*s);}
function flower(c,x,y,s,petal,center='#facc15'){line(c,'#2f9e44',x,y,x,y-18*s,2.5*s);for(let i=0;i<6;i++){const a=i*Math.PI/3;ell(c,petal,x+Math.cos(a)*7*s,y-22*s+Math.sin(a)*7*s,6*s,4*s,a);}circ(c,center,x,y-22*s,4.5*s);}
function stars(c,seed,n,col='#fff'){const r=rng(seed);for(let i=0;i<n;i++){const x=r()*W,y=r()*260,s=r()*1.8+0.6;c.globalAlpha=0.35+r()*0.65;circ(c,col,x,y,s);}c.globalAlpha=1;}
function grain(c,seed){const r=rng(seed);c.globalAlpha=0.05;for(let i=0;i<260;i++){circ(c,r()>0.5?'#fff':'#000',r()*W,r()*H,r()*2.2);}c.globalAlpha=1;}
function grad(c,stops,y0=0,y1=H){const g=c.createLinearGradient(0,y0,0,y1);for(const [o,col] of stops)g.addColorStop(o,col);c.fillStyle=g;c.fillRect(0,y0,W,y1-y0);}

function paintHarbor(c,d){
 grad(c,[[0,'#7dd3fc'],[0.55,'#bae6fd'],[0.72,'#fef3c7']],0,300);
 if(d.has('sun')){circ(c,'#e2e8f0',468,62,27);circ(c,'#bae6fd',480,54,23);}else{circ(c,'#fde68a66',468,62,42);circ(c,'#fbbf24',468,62,27);for(let i=0;i<8;i++){const a=i*Math.PI/4;line(c,'#f59e0b',468+Math.cos(a)*34,62+Math.sin(a)*34,468+Math.cos(a)*44,62+Math.sin(a)*44,3);}}
 cloud(c,96,58,1);cloud(c,300,44,0.8,'#f8fafc');cloud(c,392,96,0.65);
 if(!d.has('gull'))bird(c,122,78,1.2);bird(c,178,58,0.9);bird(c,250,88,0.7);
 // distant hills + lighthouse
 poly(c,'#5b8c7a',[[0,238],[90,196],[190,238]]);poly(c,'#4a7a68',[[360,238],[470,190],[560,238]]);
 fill(c,'#f8fafc',486,118,34,122,4);fill(c,'#ef4444',486,140,34,18);fill(c,'#ef4444',486,182,34,18);if(!d.has('lighthouse'))fill(c,'#ef4444',486,224,34,16);
 fill(c,'#334155',480,104,46,16,4);circ(c,d.has('lighthouse')?'#64748b':'#fde047',503,112,7);fill(c,'#334155',498,160,10,16,4);
 // sea
 grad(c,[[0,'#38bdf8'],[1,'#0369a1']],238,420);
 const r=rng(41);c.strokeStyle='#e0f2fe88';c.lineWidth=2;for(let i=0;i<42;i++){const x=r()*540+8,y=252+r()*130;c.beginPath();c.arc(x,y,7+r()*10,0.2,2.6);c.stroke();}
 ell(c,'#fef08a99',468,272,44,7);ell(c,'#fef08a66',468,300,60,6);
 // sailboat
 poly(c,'#7c2d12',[[150,292],[292,292],[262,322],[178,322]]);fill(c,'#92400e',150,284,142,10,3);
 line(c,'#5b3a1e',218,284,218,138,5);
 poly(c,d.has('sail')?'#14b8a6':'#ef4444',[[224,146],[224,278],[286,278]]);poly(c,'#fff7ed',[[212,156],[212,278],[158,278]]);
 if(!d.has('flag'))poly(c,'#facc15',[[218,138],[244,146],[218,156]]);
 person(c,248,252,0.72,'#f2c49b','#2563eb','#1e3a8a','#facc15');
 // small boat right
 poly(c,'#065f46',[[356,318],[452,318],[430,340],[376,340]]);line(c,'#5b3a1e',404,318,404,252,4);poly(c,'#fef3c7',[[410,258],[410,312],[446,312]]);poly(c,'#fda4af',[[398,266],[398,312],[368,312]]);
 // dock
 fill(c,'#8b5e34',0,352,W,68);for(let x=0;x<W;x+=46)line(c,'#6d4525',x,352,x,420,3);fill(c,'#a4713f',0,352,W,10);
 for(const x of [38,150,330,512])fill(c,'#6d4525',x,338,12,52,3);
 // buoy
 circ(c,d.has('buoy')?'#facc15':'#ef4444',96,332,15);fill(c,'#fff',82,326,28,8);line(c,'#334155',96,317,96,306,3);circ(c,'#334155',96,303,4);
 // fish stall sign + crates
 fill(c,'#fff7ed',318,238,92,34,5);line(c,'#92400e',330,272,330,318,4);line(c,'#92400e',398,272,398,318,4);txt(c,d.has('sign')?'FESH':'FISH',364,256,22,'#0f766e');
 fill(c,'#b45309',372,338,54,34,3);fill(c,'#d97706',380,318,46,26,3);for(let i=0;i<5;i++)circ(c,'#fb923c',388+i*9,320,6);
 if(!d.has('orange'))circ(c,'#f97316',448,352,11);circ(c,'#fb923c',430,360,9);
 fill(c,'#fef3c7',424,286,40,34,4);fill(c,d.has('window')?'#475569':'#fde047',434,294,20,18,2);poly(c,'#b91c1c',[[418,288],[444,268],[470,288]]);
 if(!d.has('cat'))cat(c,166,382,1.05,'#475569');else cat(c,166,382,1.05,'#f8fafc');
 // barrels, rope, gull on post
 fill(c,'#92400e',52,374,30,38,6);line(c,'#5b3a1e',52,386,82,386,3);line(c,'#5b3a1e',52,400,82,400,3);
 c.strokeStyle='#d6b25e';c.lineWidth=4;c.beginPath();c.arc(286,392,17,0,7);c.stroke();c.beginPath();c.arc(286,392,10,0,7);c.stroke();
 ell(c,'#f8fafc',44,330,13,8);circ(c,'#f8fafc',55,323,6);poly(c,'#f59e0b',[[60,323],[70,326],[60,329]]);
 grain(c,7);
}
function paintBakery(c,d){
 grad(c,[[0,'#fde68a'],[0.6,'#fef3c7'],[1,'#fde9d2']],0,420);
 circ(c,'#fbbf24',66,58,28);cloud(c,470,52,0.9);cloud(c,330,36,0.65);bird(c,180,62,0.9);bird(c,232,84,0.7);
 // neighbouring houses
 fill(c,'#fda4af',0,150,92,210);poly(c,'#9f1239',[[-6,152],[46,104],[98,152]]);fill(c,'#fff7ed',24,196,34,42,3);fill(c,'#7dd3fc',28,200,26,34);fill(c,'#fff7ed',24,272,34,42,3);
 fill(c,'#a5b4fc',468,158,92,202);poly(c,'#4338ca',[[462,160],[514,112],[566,160]]);fill(c,'#fff7ed',492,202,34,42,3);fill(c,'#bae6fd',496,206,26,34);
 // bakery body
 fill(c,'#fff7ed',104,132,352,238);fill(c,'#f5d7b0',104,132,352,16);
 poly(c,'#b45309',[[88,136],[280,66],[472,136]]);poly(c,'#92400e',[[120,124],[280,72],[440,124]]);
 fill(c,'#78350f',368,84,26,44,3);ell(c,'#ffffffaa',382,66,12,8);ell(c,'#ffffff88',394,50,16,10);
 // sign
 fill(c,'#7c2d12',176,142,208,42,10);txt(c,d.has('sign')?'HONEY BAKE':'HONEY BAKERY',280,164,24,'#fde68a');
 // awning stripes
 for(let i=0;i<8;i++){const col=i%2?(d.has('awning')?'#0ea5e9':'#ef4444'):'#fde68a';fill(c,col,124+i*39,212,39,30);circ(c,col,143+i*39,242,19);}
 // window display
 fill(c,'#78350f',126,252,196,104,6);fill(c,'#ffedd5',134,260,180,88,4);
 line(c,'#b45309',134,304,314,304,4);
 // cakes + croissants + jars
 fill(c,'#fda4af',152,282,44,22,4);fill(c,'#fff',158,268,32,16,4);if(!d.has('cherry'))circ(c,'#dc2626',174,262,6);
 fill(c,'#fbbf24',218,284,38,20,4);fill(c,'#f59e0b',224,272,26,14,4);circ(c,'#7c2d12',237,268,5);
 if(!d.has('croissant')){ell(c,'#d97706',286,290,17,10,-0.4);ell(c,'#f59e0b',286,290,10,7,-0.4);}
 for(let i=0;i<4;i++){if(d.has('jars')&&i===3)continue;fill(c,['#fda4af','#a7f3d0','#fde68a','#bfdbfe'][i],148+i*42,318,26,26,5);fill(c,'#92400e',148+i*42,314,26,7,3);}
 if(!d.has('cat'))cat(c,292,332,0.78,'#f59e0b');
 // door + wreath + clock
 fill(c,'#0f766e',348,252,72,118,8);fill(c,'#99f6e4',360,266,48,44,5);circ(c,'#facc15',410,322,5);
 if(!d.has('wreath')){c.strokeStyle='#16a34a';c.lineWidth=7;c.beginPath();c.arc(384,288,15,0,7);c.stroke();circ(c,'#ef4444',372,278,4);circ(c,'#ef4444',396,298,4);}
 circ(c,'#fff',280,116,20);c.strokeStyle='#7c2d12';c.lineWidth=3;c.beginPath();c.arc(280,116,20,0,7);c.stroke();
 const ha=d.has('clock')?2.4:-1.2,ma=d.has('clock')?-0.6:0.9;line(c,'#111',280,116,280+Math.cos(ha)*11,116+Math.sin(ha)*11,3);line(c,'#111',280,116,280+Math.cos(ma)*15,116+Math.sin(ma)*15,2);
 // street, bicycle, lamp, planters
 fill(c,'#d6c2a3',0,370,W,50);for(let x=10;x<W;x+=54)line(c,'#bfa27c',x,420,x+28,370,2);
 lampPost(c,92,392,0.95,!d.has('lamp'));lampPost(c,448,392,0.95,true);
 c.strokeStyle='#334155';c.lineWidth=3;c.beginPath();c.arc(468,382,17,0,7);c.stroke();c.beginPath();c.arc(516,382,17,0,7);c.stroke();line(c,'#dc2626',468,382,490,356,4);line(c,'#dc2626',490,356,516,382,4);line(c,'#dc2626',490,356,486,382,4);
 fill(c,'#b45309',500,338,30,20,3);flower(c,508,344,0.7,d.has('flowers')?'#38bdf8':'#ec4899');flower(c,522,344,0.7,d.has('flowers')?'#a78bfa':'#f43f5e');
 person(c,66,330,0.85,'#8d5a3b','#7c3aed','#312e81','#facc15');
 fill(c,'#b45309',118,356,34,20,3);flower(c,128,362,0.8,'#ef4444');flower(c,142,362,0.8,'#f59e0b');
 grain(c,11);
}
function paintGarden(c,d){
 grad(c,[[0,'#a5f3fc'],[0.55,'#ecfccb'],[1,'#bbf7d0']],0,420);
 circ(c,'#fde047',500,56,26);cloud(c,110,52,0.95);cloud(c,330,40,0.7);bird(c,220,72,0.8);
 tree(c,74,300,1.25);tree(c,492,292,1.05,'#15803d');tree(c,392,250,0.75,'#4ade80');
 // hedge + lawn
 fill(c,'#65a30d',0,300,W,120);ell(c,'#84cc16',120,318,150,34);ell(c,'#84cc16',430,322,160,36);
 const r=rng(23);for(let i=0;i<70;i++){const x=r()*W,y=318+r()*94;line(c,r()>0.5?'#4d7c0f':'#a3e635',x,y,x+3,y-9,2);}
 // path
 poly(c,'#e7d8b7',[[238,420],[306,420],[292,322],[258,322]]);for(let i=0;i<4;i++)ell(c,'#d6c29a',272,398-i*22,24-i*2,8);
 // fountain
 ell(c,'#93c5fd',150,352,72,20);ell(c,'#bfdbfe',150,346,62,15);fill(c,'#cbd5e1',142,286,16,58,5);ell(c,'#e2e8f0',150,288,34,10);circ(c,'#e2e8f0',150,268,13);
 if(!d.has('hat')){ell(c,'#f43f5e',150,258,20,6);fill(c,'#f43f5e',138,242,24,16,5);}
 if(!d.has('fountain')){c.strokeStyle='#38bdf8aa';c.lineWidth=3;for(const dx of[-38,-18,18,38]){c.beginPath();c.arc(150+dx/2,292,Math.abs(dx)/1.4,3.4,5.9);c.stroke();}}
 // birdhouse
 line(c,'#7c4a2d',448,344,448,238,7);fill(c,d.has('birdhouse')?'#38bdf8':'#f59e0b',424,196,48,48,5);poly(c,'#b91c1c',[[416,198],[448,170],[480,198]]);circ(c,'#451a03',448,216,10);line(c,'#7c4a2d',436,234,460,234,4);bird(c,448,160,0.8,'#0369a1');
 // sunflowers + tulips
 for(const [x,y,s] of [[330,344,1],[362,358,0.8],[300,366,0.7]]){line(c,'#2f9e44',x,y,x,y-58*s,4);for(let i=0;i<10;i++){const a=i*Math.PI/5;ell(c,d.has('sunflower')&&x===330?'#fda4af':'#facc15',x+Math.cos(a)*15*s,y-66*s+Math.sin(a)*15*s,10*s,5*s,a);}circ(c,'#78350f',x,y-66*s,11*s);}
 const tulipCols=['#ef4444','#ec4899','#f59e0b','#a855f7','#f43f5e'];
 for(let i=0;i<9;i++)flower(c,36+i*28,404-(i%3)*8,0.9,i===4&&d.has('tulip')?'#38bdf8':tulipCols[i%5]);
 for(let i=0;i<6;i++)flower(c,392+i*26,408-(i%2)*10,0.85,tulipCols[(i+2)%5]);
 // bench + cushion + cat
 fill(c,'#92400e',196,318,118,10,3);fill(c,'#b45309',196,292,118,9,3);fill(c,'#b45309',196,306,118,8,3);line(c,'#451a03',208,328,202,356,5);line(c,'#451a03',302,328,308,356,5);
 if(!d.has('cushion'))fill(c,'#0ea5e9',232,304,44,16,7);
 cat(c,282,306,0.72,'#334155');
 // watering can, frog, mushrooms, butterfly, bee
 fill(c,d.has('can')?'#a855f7':'#14b8a6',96,382,36,26,6);line(c,d.has('can')?'#a855f7':'#14b8a6',132,390,152,376,6);circ(c,'#0f766e',156,374,6);c.strokeStyle='#0f766e';c.lineWidth=4;c.beginPath();c.arc(96,394,13,1.4,4.8);c.stroke();
 if(!d.has('frog')){ell(c,'#22c55e',206,382,17,11);circ(c,'#22c55e',196,370,7);circ(c,'#22c55e',216,370,7);circ(c,'#fff',196,369,4);circ(c,'#fff',216,369,4);circ(c,'#111',196,369,2);circ(c,'#111',216,369,2);}
 for(let i=0;i<(d.has('mushrooms')?2:3);i++){fill(c,'#fff7ed',492+i*24,382,9,18,3);ell(c,'#ef4444',496+i*24,380,15,9);circ(c,'#fff',490+i*24,377,3);circ(c,'#fff',502+i*24,381,2.5);}
 if(!d.has('butterfly')){ell(c,'#c084fc',238,150,15,9,-0.6);ell(c,'#f0abfc',264,150,15,9,0.6);ell(c,'#7e22ce',251,156,4,13);}
 if(!d.has('bee')){ell(c,'#facc15',352,176,12,8);line(c,'#111',348,169,348,183,3);line(c,'#111',356,169,356,183,3);ell(c,'#ffffffaa',350,164,9,5,-0.5);}
 person(c,524,330,0.8,'#f2c49b','#f97316','#166534','#fef3c7');
 grain(c,13);
}
function paintMarket(c,d){
 grad(c,[[0,'#1e1b4b'],[0.55,'#4c1d95'],[1,'#7c2d12']],0,420);stars(c,31,80);
 if(d.has('moon')){circ(c,'#fef3c7',492,58,24);circ(c,'#312e81',482,50,20);}else{circ(c,'#fef3c7',492,58,24);circ(c,'#fde68a',484,50,5);circ(c,'#fde68a',500,66,4);}
 // rooftops silhouette
 poly(c,'#171233',[[0,210],[70,160],[140,210],[210,150],[300,210],[390,158],[470,210],[560,166],[560,420],[0,420]]);
 for(let i=0;i<14;i++)fill(c,i%3?'#fde68a':'#fca5a5',18+i*40,196+(i%4)*14,12,16,2);
 // string lights
 for(const y0 of [96,132]){c.strokeStyle='#fbbf2455';c.lineWidth=2;c.beginPath();c.moveTo(0,y0);c.quadraticCurveTo(280,y0+52,560,y0-6);c.stroke();
  for(let i=0;i<13;i++){if(d.has('bulb')&&y0===96&&i===6)continue;const t=i/12,x=t*560,y=y0+Math.sin(t*Math.PI)*26-3;circ(c,['#fbbf24','#f472b6','#38bdf8','#a3e635'][i%4],x,y+8,5);}}
 // stalls
 function stall(x,awning,sign){fill(c,'#5b3a1e',x,252,150,118);fill(c,'#7c4a2d',x,318,150,16);for(let i=0;i<5;i++)poly(c,i%2?'#fff7ed':awning,[[x-8+i*33,252],[x+25+i*33,252],[x+18+i*33,218],[x-1+i*33,218]]);fill(c,'#fef3c7',x+28,258,94,26,5);txt(c,sign,x+75,272,17,'#7c2d12');}
 stall(28,'#dc2626',d.has('sign')?'SPICE':'SPICES');stall(206,'#0f766e','FRUIT');stall(384,'#7c3aed','LANTERNS');
 // spice cones + jars
 for(let i=0;i<4;i++){poly(c,['#ef4444','#f59e0b','#84cc16','#a855f7'][i],[[48+i*32,318],[62+i*32,288],[76+i*32,318]]);ell(c,'#451a03',62+i*32,318,17,5);}
 // fruit piles
 for(let pile=0;pile<3;pile++){const cols=['#f97316','#ef4444','#a3e635'][pile];for(let i=0;i<6;i++)circ(c,cols,232+pile*46+(i%3)*15,312-Math.floor(i/3)*13,8);if(d.has('fruit')&&pile===0)circ(c,'#1e1b4b',247,286,9);}
 // lanterns for sale
 for(let i=0;i<4;i++){const x=408+i*36,y=302+(i%2)*8;ell(c,i===1&&d.has('lantern')?'#38bdf8':['#ef4444','#f59e0b','#ec4899','#22c55e'][i],x,y,14,18);line(c,'#fde68a',x,y+18,x,y+30,2);}
 // hanging lanterns + banner
 ell(c,'#f59e0b',96,176,17,23);ell(c,d.has('lantern')?'#38bdf8':'#ef4444',280,168,17,23);ell(c,'#ec4899',462,176,17,23);
 for(let i=0;i<7;i++){if(d.has('banner')&&i===3)continue;poly(c,['#f43f5e','#f59e0b','#22c55e','#38bdf8'][i%4],[[150+i*38,196],[180+i*38,196],[165+i*38,222]]);}
 // ground, umbrella, people, cat, glow jars
 fill(c,'#2a1a3e',0,370,W,50);ell(c,'#fbbf2433',280,398,230,18);
 poly(c,d.has('umbrella')?'#22c55e':'#0ea5e9',[[70,330],[150,330],[110,292]]);line(c,'#e2e8f0',110,330,110,382,4);
 person(c,196,330,0.9,'#8d5a3b','#f59e0b','#312e81',d.has('hat')?null:'#dc2626');
 person(c,356,334,0.85,'#f2c49b','#ec4899','#4c1d95','#facc15');
 if(!d.has('cat'))cat(c,478,388,0.95,'#f8fafc');
 for(let i=0;i<3;i++){fill(c,'#fef3c7',36+i*30,382,20,26,5);circ(c,d.has('jar')&&i===1?'#64748b':'#fbbf24',46+i*30,395,7);}
 grain(c,17);
}
function paintLibrary(c,d){
 grad(c,[[0,'#3b2a4a'],[1,'#241a33']],0,420);
 fill(c,'#5b3a5e',0,0,W,420);for(let x=0;x<W;x+=70)line(c,'#4a2f4e',x,0,x,420,2);
 // arched window
 fill(c,'#1e293b',398,36,122,190,58);fill(c,'#0f172a',408,46,102,170,48);stars(c,53,24);
 circ(c,'#fef3c7',478,92,19);if(!d.has('star')){txt(c,'★',438,78,22,'#fde047');txt(c,'★',492,150,15,'#fde047');}
 line(c,'#8b5e34',459,46,459,216,5);line(c,'#8b5e34',408,130,510,130,5);
 // bookshelves
 function shelf(x,y,w,seed){fill(c,'#4a2c17',x,y,w,238,4);const r=rng(seed);const cols=['#b91c1c','#0f766e','#1d4ed8','#b45309','#7c3aed','#15803d','#be185d','#0369a1'];
  for(let row=0;row<4;row++){let bx=x+10;const by=y+14+row*56;while(bx<x+w-22){const bw=11+r()*10,bh=36+r()*10;fill(c,cols[Math.floor(r()*cols.length)],bx,by+44-bh,bw,bh,2);line(c,'#fde68a88',bx+2,by+50-bh,bx+bw-2,by+50-bh,2);bx+=bw+3;}fill(c,'#6d4525',x+4,by+44,w-8,7,2);}}
 shelf(24,44,168,61);shelf(206,44,168,67);
 if(d.has('book'))fill(c,'#facc15',96,112,17,44,2); // one spine turns gold
 if(d.has('gap'))fill(c,'#2a1a33',286,224,20,44); // a book vanishes
 // clock + portrait
 circ(c,'#fef3c7',459,262,27);c.strokeStyle='#b45309';c.lineWidth=5;c.beginPath();c.arc(459,262,27,0,7);c.stroke();
 const ha=d.has('clock')?0.4:-2.0;line(c,'#111',459,262,459+Math.cos(ha)*14,262+Math.sin(ha)*14,4);line(c,'#111',459,262,459+Math.cos(1.1)*19,262+Math.sin(1.1)*19,3);
 fill(c,'#b45309',398,306,74,88,4);fill(c,'#334155',406,314,58,72,3);circ(c,'#f2c49b',435,344,17);ell(c,'#1e293b',435,376,22,14);
 if(!d.has('portrait')){ell(c,'#dc2626',435,328,24,7);fill(c,'#dc2626',420,306,30,22,4);}else{line(c,'#111',424,354,446,354,5);}
 // rug + floor
 fill(c,'#3a2438',0,352,W,68);ell(c,'#7f1d3d',250,392,190,30);ell(c,'#9f2d4d',250,392,140,20);ell(c,'#fbbf2455',250,392,90,12);
 // reading table, lamp, teacup, open book
 fill(c,'#6d4525',150,322,220,14,4);line(c,'#4a2c17',168,336,160,388,7);line(c,'#4a2c17',352,336,360,388,7);
 line(c,'#334155',196,322,196,272,5);poly(c,d.has('lamp')?'#38bdf8':'#f59e0b',[[172,274],[220,274],[208,242],[184,242]]);circ(c,'#fde68a66',196,282,30);
 poly(c,'#fff7ed',[[238,322],[282,310],[282,332],[238,340]]);poly(c,'#ffedd5',[[282,310],[326,322],[326,340],[282,332]]);line(c,'#b45309',282,310,282,332,2);
 ell(c,'#fff',340,318,15,7);fill(c,'#0ea5e9',330,306,20,13,4);
 if(!d.has('steam')){c.strokeStyle='#e2e8f0aa';c.lineWidth=2.5;for(const dx of[-5,5]){c.beginPath();c.arc(340+dx,292,7,3.6,6.2);c.stroke();}}
 // armchair + cat + globe + plant + ladder
 fill(c,'#7c2d4e',52,292,86,76,16);fill(c,'#9f3a63',64,278,62,58,14);fill(c,'#7c2d4e',44,318,26,44,10);fill(c,'#7c2d4e',120,318,26,44,10);
 if(!d.has('cat'))cat(c,96,326,0.85,'#f59e0b');
 circ(c,'#38bdf8',516,338,30);ell(c,'#22c55e',504,326,14,9,-0.5);ell(c,'#22c55e',528,350,12,8,0.6);if(!d.has('globe')){c.strokeStyle='#facc15';c.lineWidth=3;c.beginPath();c.ellipse(516,338,38,12,-0.35,0,7);c.stroke();}
 line(c,'#451a03',516,368,516,392,6);fill(c,'#451a03',492,390,48,8,3);
 fill(c,'#b45309',24,382,34,30,5);for(let i=0;i<(d.has('plant')?3:6);i++){const a=-1.2+i*0.45;ell(c,'#22c55e',41+Math.cos(a)*20,372+Math.sin(a)*16,14,6,a);}
 c.strokeStyle='#8b5e34';c.lineWidth=6;line(c,'#8b5e34',388,392,414,120,6);line(c,'#8b5e34',424,392,450,120,6);
 for(let i=0;i<6;i++)line(c,'#a4713f',394+i*4,356-i*42,430+i*4,356-i*42,5);
 grain(c,19);
}
function paintStation(c,d){
 grad(c,[[0,'#0b1026'],[0.6,'#172554'],[1,'#1e3a5f']],0,420);stars(c,71,110);
 // planet + ring
 circ(c,'#38bdf8',472,86,42);ell(c,'#22c55e',454,72,20,12,-0.4);ell(c,'#a3e635',488,102,16,10,0.4);ell(c,'#e0f2fe88',462,60,22,8);
 if(!d.has('ring')){c.strokeStyle='#fbbf24';c.lineWidth=7;c.beginPath();c.ellipse(472,92,72,18,-0.22,0,7);c.stroke();}
 if(!d.has('star'))txt(c,'★',86,64,26,'#fde047');txt(c,'★',170,110,15,'#bae6fd');
 // station window frame
 c.strokeStyle='#64748b';c.lineWidth=18;rr(c,14,14,532,392,36);c.stroke();c.strokeStyle='#94a3b8';c.lineWidth=3;rr(c,26,26,508,368,28);c.stroke();
 for(const [x,y] of [[40,40],[520,40],[40,380],[520,380],[280,28],[280,392]])circ(c,'#cbd5e1',x,y,5);
 // floor + hydroponic shelves
 fill(c,'#1f2a44',28,348,504,58);for(let x=48;x<540;x+=52)line(c,'#334155',x,348,x,406,3);ell(c,'#38bdf833',280,380,220,16);
 function shelf(x,y,w){fill(c,'#334155',x,y,w,8,3);fill(c,'#475569',x,y+52,w,8,3);line(c,'#64748b',x+6,y,x+6,y+60,4);line(c,'#64748b',x+w-6,y,x+w-6,y+60,4);
  for(let i=0;i<5;i++){const px=x+18+i*(w-30)/4;fill(c,'#e2e8f0',px-11,y-16,22,16,3);for(let j=0;j<4;j++){const a=-1.1+j*0.7;ell(c,'#4ade80',px+Math.cos(a)*13,y-24+Math.sin(a)*9,11,5,a);}}}
 shelf(48,258,190);shelf(48,180,190);
 // tomato vine right
 line(c,'#16a34a',452,348,452,196,5);for(let i=0;i<7;i++){const y=210+i*20;ell(c,'#22c55e',452+(i%2?22:-22),y,20,9,i%2?0.5:-0.5);}
 const tomatoes=d.has('tomato')?3:5;for(let i=0;i<tomatoes;i++)circ(c,'#ef4444',432+(i%3)*22,238+Math.floor(i/3)*44,10);
 // solar panel
 fill(c,'#1d4ed8',292,120,104,64,5);for(let i=1;i<4;i++)line(c,'#93c5fd',292+i*26,120,292+i*26,184,2);line(c,'#93c5fd',292,152,396,152,2);
 if(d.has('panel'))fill(c,'#0b1026',344,120,26,32);
 line(c,'#94a3b8',344,184,344,214,6);
 // astronaut
 ell(c,'#f8fafc',300,292,30,42);circ(c,'#f8fafc',300,238,27);ell(c,d.has('visor')?'#f59e0b':'#164e63',300,240,19,16);ell(c,'#bae6fd99',292,232,8,5,-0.5);
 fill(c,d.has('patch')?'#22c55e':'#ef4444',282,272,15,12,3);fill(c,'#38bdf8',304,272,15,12,3);
 line(c,'#e2e8f0',272,282,238,316,13);line(c,'#e2e8f0',328,282,360,258,13);circ(c,'#f8fafc',362,256,9);
 line(c,'#e2e8f0',286,330,278,372,14);line(c,'#e2e8f0',314,330,326,372,14);ell(c,'#94a3b8',274,376,15,7);ell(c,'#94a3b8',330,376,15,7);
 // robot helper
 fill(c,'#cbd5e1',150,300,52,44,12);fill(c,'#94a3b8',162,262,28,30,9);circ(c,d.has('robot')?'#ef4444':'#22d3ee',176,276,8);line(c,'#94a3b8',176,262,176,246,3);circ(c,'#facc15',176,243,5);
 fill(c,'#0ea5e9',162,312,28,18,4);line(c,'#94a3b8',150,316,128,336,8);line(c,'#94a3b8',202,316,224,300,8);ell(c,'#64748b',176,352,26,8);
 // drone, gauge, flowers, wrench, cat in helmet bubble
 ell(c,'#e2e8f0',404,246,20,11);circ(c,'#38bdf8',404,246,6);line(c,'#94a3b8',386,238,368,228,4);line(c,'#94a3b8',422,238,440,228,4);ell(c,'#cbd5e1',364,226,13,4);ell(c,'#cbd5e1',444,226,13,4);
 if(d.has('drone'))fill(c,'#0b1026',384,232,42,28); // drone vanishes into shadow panel
 circ(c,'#f8fafc',92,110,24);c.strokeStyle='#64748b';c.lineWidth=4;c.beginPath();c.arc(92,110,24,0,7);c.stroke();
 const ga=d.has('gauge')?0.7:-2.2;line(c,'#dc2626',92,110,92+Math.cos(ga)*17,110+Math.sin(ga)*17,4);txt(c,'O₂',92,132,13,'#334155');
 flower(c,492,398,1.0,d.has('flower')?'#38bdf8':'#ec4899');flower(c,522,402,0.85,'#a855f7');
 if(!d.has('wrench')){c.save();c.translate(238,150);c.rotate(0.7);fill(c,'#cbd5e1',-4,-22,8,40,3);circ(c,'#cbd5e1',0,-24,9);circ(c,'#172554',5,-28,6);c.restore();}
 circ(c,'#bae6fd55',92,330,34);cat(c,86,338,0.8,'#f59e0b');c.strokeStyle='#e0f2fe';c.lineWidth=3;c.beginPath();c.arc(92,330,34,0,7);c.stroke();
 grain(c,29);
}
export const SCENES=[
 {id:'harbor',name:'Sunrise Harbor',place:'Chapter I · The Quay',seed:101,paint:paintHarbor,blurb:'Gulls, sails and a lighthouse that cannot keep a secret.',diffs:[
  ['sun',468,62,'The sun has gone pale'],['gull',122,78,'A gull has vanished'],['sail',252,214,'The red sail turned teal'],['flag',232,146,'The pennant is missing'],['lighthouse',503,160,'The lighthouse lost a stripe'],['sign',364,256,'FISH became FESH'],['buoy',96,330,'The buoy turned yellow'],['window',444,302,'The cottage window went dark'],['orange',448,352,'An orange rolled away'],['cat',166,378,'The dock cat changed its coat']]},
 {id:'bakery',name:'Honey Bakery',place:'Chapter II · Morning Street',seed:202,paint:paintBakery,blurb:'Croissants, jars and one very suspicious clock.',diffs:[
  ['awning',280,228,'The awning stripes turned blue'],['sign',280,164,'The sign lost its Y'],['clock',280,116,'The clock tells another time'],['cherry',174,262,'The cherry is gone'],['croissant',286,290,'A croissant was eaten'],['jars',274,330,'A jam jar vanished'],['cat',292,330,'The window cat slipped away'],['wreath',384,288,'The door wreath is missing'],['lamp',112,318,'The street lamp went out'],['flowers',515,336,'The bicycle flowers changed colour']]},
 {id:'garden',name:'Lantern Garden',place:'Chapter III · The Green Hour',seed:303,paint:paintGarden,blurb:'Frogs, fountains and a butterfly on the loose.',diffs:[
  ['butterfly',251,152,'The butterfly flew off'],['bee',352,174,'The bee is missing'],['hat',150,252,'The statue lost its hat'],['fountain',150,300,'The fountain stopped spraying'],['birdhouse',448,214,'The birdhouse turned blue'],['sunflower',330,278,'A sunflower blushed pink'],['cushion',254,312,'The bench cushion vanished'],['can',114,392,'The watering can turned purple'],['frog',206,378,'The frog hopped away'],['mushrooms',532,382,'A mushroom disappeared']]},
 {id:'market',name:'Night Market',place:'Chapter IV · Lantern Row',seed:404,paint:paintMarket,blurb:'Spice cones and lanterns under a crescent moon.',diffs:[
  ['moon',492,58,'The moon became a crescent'],['bulb',280,118,'A string bulb went dark'],['lantern',280,168,'The great lantern turned blue'],['banner',282,208,'A banner flag is missing'],['sign',103,272,'SPICES lost its S'],['fruit',247,292,'An orange vanished from the pile'],['umbrella',110,314,'The umbrella turned green'],['hat',196,298,'A market hat disappeared'],['cat',478,384,'The white cat slipped away'],['jar',76,394,'A glow jar went dark']]},
 {id:'library',name:'Clock Library',place:'Chapter V · The Quiet Stacks',seed:505,paint:paintLibrary,blurb:'Gold spines, a portrait and tea going cold.',diffs:[
  ['star',438,78,'A star outside the window vanished'],['book',104,134,'One book spine turned gold'],['gap',296,246,'A book left the shelf'],['clock',459,262,'The library clock lies'],['portrait',435,330,'The portrait lost its red hat'],['lamp',196,258,'The reading lamp turned blue'],['steam',340,290,'The tea stopped steaming'],['cat',96,324,'The armchair cat is gone'],['globe',516,338,'The globe lost its golden ring'],['plant',41,366,'The plant lost half its leaves']]},
 {id:'station',name:'Orbital Greenhouse',place:'Chapter VI · Low Orbit',seed:606,paint:paintStation,blurb:'Tomatoes, a robot gardener and one floating wrench.',diffs:[
  ['ring',472,92,'The planet lost its ring'],['star',86,64,'A bright star vanished'],['gauge',92,110,'The oxygen gauge swung'],['wrench',238,140,'The floating wrench drifted off'],['panel',357,136,'A solar cell went dark'],['visor',300,240,'The visor turned amber'],['patch',289,278,'The mission patch changed colour'],['robot',176,276,'The robot eye turned red'],['tomato',452,252,'Two tomatoes are missing'],['flower',492,376,'The space flower turned blue']]},
].map(s=>({...s,diffs:s.diffs.map(([id,x,y,label])=>({id,x,y,label}))}));
export function paintScene(ctx,scene,activeIds,twin){
 ctx.clearRect(0,0,W,H);ctx.save();
 scene.paint(ctx,twin?activeIds:new Set());
 ctx.restore();
}
