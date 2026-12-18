const $=id=>document.getElementById(id),names=['线段定位','平面定位','角度复刻','长宽比例','图形复刻'],icons=['M4 21H48M4 15v12m44-12v12','M10 4h32v32H10zM21 5v30M31 5v30M11 15h30M11 25h30','M46 32H6L37 6M22 32Q22 26 18 22','M4 9h44v24H4zM4 4h44M24 10v22','M4 34L21 5l16 29zM27 13h20v21H27z'],modes=[['中点','三等分','任意点','多点'],['中心','三等分点','任意点','多点'],['角度','角度与长度','夹角','折线','弧线','角度填空','进阶角度填空'],['矩形','椭圆','比例填空'],['一根线','基础图形','几何组合','简笔人物','自定义图片','从点到画']]
let k=0,m=2,diff=1,grid=[0,0],N=3,goal=[],ink=[],redo=[],done=false,active=false,tool=0,free=true,pic=null,step=0,layers=[],anchors=[],mark=false,overlay=true,heat=false,started,limit=0,memory=0,strict=false,session=0,duration=0,plan=[0,1,2,3,4],index=0,log=JSON.parse(savedData.forma||'[]'),factor=1,peek=false,contrast=1,crop=0
const rnd=()=>.09+.82*Math.random(),point=()=>[rnd(),rnd()],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),btn=(s,f,c='')=>'<button class="'+c+'" onclick="'+f+'">'+s+'</button>',sel=(arr,v,f)=>'<select onchange="'+f+'">'+arr.map((s,i)=>'<option value="'+i+'" '+(v==i?'selected':'')+'>'+s+'</option>').join('')+'</select>',shape=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],oval=(x,y,w,h)=>Array.from({length:81},(_,i)=>[x+w*Math.cos(i*Math.PI/40),y+h*Math.sin(i*Math.PI/40)]),guided=()=>k==4&&m==5,dots=()=>k<2||guided()&&[1,2].includes(step),manual=()=>k==4&&m>=4&&pic
function choose(i,j=[2,2,0,0,0][i]){if(i&&diff==2)diff=1;k=i;m=j;step=0;layers=[];mark=false;tool=k==2&&m!=4||k==4&&!m?1:0;next()}
levels[6][0]='九宫定位'
let ratioValue=1,vertical=false,ratioUnit=savedData.ratioUnit==='0.25' ? 0.25 : 0.5
const isDegrees=()=>k===2&&(m===5||m===6)
const angles=[15,30,45,60,75,90]
let sideRatio=1,sideGuess=1,deck=[],degrees=0,guess=null
function nextDegrees(){
 if(!deck.length)deck=angles.slice()
 const index=Math.floor(Math.random()*deck.length)
 degrees=deck.splice(index,1)[0]
 sideRatio=m===6?(1+Math.floor(Math.random()*7))/2:1
 goal=[degreeLine(degrees,sideRatio)]
}
function degreeLine(v,length=1,unit=.72/Math.max(1,sideRatio)){
 const t=v*Math.PI/180
 return [[.14,.86],[.14+unit*length*Math.cos(t),.86-unit*length*Math.sin(t)]]
}
function degreeForm(){
 $('extra').innerHTML=btn('基础','choose(2,5)',m===5?'on':'')+btn('进阶 · 角度与比例','choose(2,6)',m===6?'on':'')
 $('hint').textContent=m===6?'水平线长为 1。填写夹角和另一条线的长度，按 0.5 一档估算（0.5 至 3.5）。':'估算斜线与水平线的夹角。每轮 6 题，每个角度出现一次。'
 $('pad').parentElement.insertAdjacentHTML('beforeend','<form id="ratioForm" style="position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:14px" onsubmit="event.preventDefault();score()"><strong>夹角是多少度？</strong><div style="font-size:26px"><input id="degreeInput" aria-label="角度" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="?" style="background:var(--w);width:105px;text-align:center;font-size:24px"> °</div><small>15°　30°　45°　60°　75°　90°</small></form>')
 if(m===6){
  const form=$('ratioForm')
  form.style.gap='8px'
  form.insertAdjacentHTML('beforeend','<label style="font-size:15px">另一条线 ∶ 水平线<br><input id="sideEstimate" aria-label="相对长度" inputmode="decimal" maxlength="4" autocomplete="off" placeholder="?" style="width:95px;font-size:22px;text-align:center;margin-top:5px;background:var(--w)"> ∶ 1</label>')
 }
}
function degreeDrawing(c,map,size,i){
 if(i&&!done)return
 let origin=map([.14,.86]),[x,y]=origin
 const unit=.72/Math.max(1,sideRatio,i&&guess!==null?sideGuess:1)
 path(c,[origin,map([.14+unit,.86])],'#65796e',2)
 const ray=(v,color,width,length)=>{
  path(c,degreeLine(v,length,unit).map(map),color,width)
  c.beginPath();c.arc(x,y,size*Math.min(.15,unit*.33),-v*Math.PI/180,0);c.strokeStyle=color;c.lineWidth=2;c.stroke()
 }
 if(i&&guess!==null)ray(guess,'#da753c',5,sideGuess)
 if(!i||overlay)ray(degrees,done?'#168575':'#283f37',2.6,sideRatio)
 if(m===6&&done&&(!i||overlay)){
  const rad=degrees*Math.PI/180
  for(let n=1;n<sideRatio;n++){
   const [px,py]=map(degreeLine(degrees,n,unit)[1])
   const dx=5*Math.sin(rad),dy=5*Math.cos(rad)
   path(c,[[px-dx,py-dy],[px+dx,py+dy]],'#168575',2)
  }
 }
}
const quiz=()=>k===3&&m===2
function next(){
factor=diff?(.57+Math.random()*.24):1
let a=rnd(),b=rnd(),w=.31+.54*Math.random(),h=.31+.54*Math.random(),x=(1-w)/2,y=(1-h)/2
if(k<2)goal=(m==0?[[.5,.5]]:m==1?(k?[1/3,2/3].flatMap(i=>[[i,1/3],[i,2/3]]):[[1/3,.5],[2/3,.5]]):Array.from({length:m==2?1:N},()=>k?point():[rnd(),.5])).map(p=>[p])
if(k<2&&m==1)goal=[goal[Math.floor(Math.random()*goal.length)]]
if(k==2||k==4)goal=[[[.11,a],[.89,b]]]
if(isDegrees())nextDegrees()
if(k==2&&m<2){let t=Math.random()*Math.PI;goal=[[-1,1].map(v=>[.5+v*.39*Math.cos(t),.5+v*.39*Math.sin(t)])]}if(k==2&&m==2)goal=[[[.1,a],[.51,.85]],[[.51,.85],[.9,b]]]
if(k==2&&m==3)goal=[[[.1,a],[.3,.19],[.6,.8],[.9,b]]]
if(k==2&&m==4)goal=[oval(.5,.5,.39,.28).slice(7,62)]
if(quiz()){
 ratioValue=1+Math.floor(Math.random()*(4/ratioUnit+1))*ratioUnit
 vertical=Math.random()<.5
 let length=.72+.21*Math.random()
 w=vertical?length/ratioValue:length;h=vertical?length:length/ratioValue
 goal=[shape((1-w)/2,(1-h)/2,w,h)]
}else if(k==3)goal=[m?oval(.5,.5,w/2,h/2):shape(x,y,w,h)]
if(k==4){
if(m==1)goal=[[shape(x,y,w,h),oval(.5,.5,w/2,h/2),[[.1,.85],[a,.12],[.92,.85],[.1,.85]],[[.1,.6],[.28,.14],[.73,.23],[.9,.8],[.45,.92],[.1,.6]]][Math.floor(Math.random()*4)]]
if(m==2)goal=[shape(.14,.36,.44,.45),[[.14,.36],[.33,.2],[.77,.2],[.58,.36]],[[.77,.2],[.77,.65],[.58,.81]],oval(.73,.72,.18,.18)]
if(m>=3)goal=[oval(.5,.27,.105,.11),[[.23,.21],[.48,.035],[.65,.21],[.23,.21]],[[.47,.38],[.28,.73],[.74,.73],[.53,.38]],[[.42,.47],[.25,.54],[.14,.41]],[[.59,.49],[.83,.39]],[[.43,.73],[.39,.93],[.31,.93]],[[.57,.73],[.66,.9],[.75,.9]],[[.46,.27],[.46,.29]],[[.54,.27],[.54,.29]]]
}
reset()}
function reset(){guess=null;$('ratioForm')?.remove();work=null;past=[];pointer=null;ink=[];redo=[];done=false;active=false;overlay=true;heat=false;started=Date.now();$('result').innerHTML='';ui()}
function ui(){
$('tabs').innerHTML=names.map((s,i)=>btn('<svg viewBox="0 0 52 40"><path d="'+icons[i]+'"/><circle cx="'+[30,31,37,24,27][i]+'" cy="'+[21,15,6,9,13][i]+'" r="4"/></svg>'+s,'choose('+i+')',k==i?'on':'')).join('')
$('bar').innerHTML=modes[k].slice(0,6).map((s,i)=>btn(s,'choose(k,'+i+')',i==m||isDegrees()&&i==5?'on':'')).join('')+(k<2&&m==3?sel(Array.from({length:9},(_,i)=>i+2+' 点'),N-2,'N=+this.value+2;next()'):'')+(k==3||isDegrees()?'': '<div class=push>'+sel(k?['等大','异大']:['等长','异长','斜线'],diff,'diff=+this.value;next()')+'</div>')
$('extra').innerHTML=(k>=2&&k!=3&&!dots()&&!strict?[ '画笔','直线','橡皮'].map((s,i)=>btn(s,'tool='+i+';ui()',tool==i?'on':'')).join(''):'')+(k==4&&m>=4?btn(pic?'更换参考图':'上传参考图',"$('file').click()")+(pic?btn('调整图片','adjust()')+btn(mark?'结束标点':'标关键点 '+anchors.length,'mark=!mark;ui()',mark?'on':'')+btn('清除标点','anchors=[];draw()'):''):'')+(k==4&&!guided()?sel(['固定位置','自由等比'],+free,'free=!!+this.value;reset()'):'')+(k&&!strict?btn('辅助线','grids()','push'):'')
if(k==4&&!run&&(!guided()||step==4)){
 if(work)$("extra").innerHTML=""
 $('extra').innerHTML+=btn(work?'更换画作':'上传画作 / 照片','pickWork()','primary')
 if(work)$('extra').innerHTML+=btn('调整画作','editWork()')+btn('返回手绘','removeWork()')
}
$('label').textContent=k<2&&m<2?'示意':'参考'
$('hint').textContent=mark?'在参考图上依次点出关节等关键位置，完成后点「结束标点」。':guided()?['① 拖出人物整体包围框','② 标出上、下、左、右四个极点','③ 对照参考标出结构关键点','④ 用几何图形概括身体，提交后叠图检查','⑤ 沿结构草稿画出最终线稿'][step]:k<2?'在练习'+(k?'方框内':'线段上')+['点出中心位置。','标出全部三等分'+(k?'交点。':'点。'),'点击与橙点比例相同的位置。','依次复刻所有橙点的相对位置。'][m]:k==2?'拖动画出相同的'+modes[k][m]+'，注意倾斜方向。':k==3?'沿对角线拖动，复刻参考图的宽高比，大小不限。':'在练习区复刻参考轮廓。'+(free?'允许平移和等比缩放。':'保持在方框内的相对位置。')
$('pad').parentNode.parentNode.className=k>=2?'drawing':''
if(k<2&&m==1){
 const [u,v]=goal[0][0]
 $('hint').textContent=k?'只标出'+(v<.5?'上':'下')+(u<.5?'左':'右')+'方的三等分交点。':'只标出靠'+(u<.5?'左':'右')+'的三等分点。'
}
if(quiz())setupQuiz()
if(isDegrees())degreeForm()
if(dots())$('hint').textContent+=' 按住已有点可拖动，点空白处添加。'
if(work)$('hint').textContent='已载入画作 · '+(free&&!guided()?'自由等比':'固定位置')+'。提交后查看叠图和轮廓偏差。'
$('pad').previousElementSibling.textContent=work?'我的画作':'练习'
footer();questUI();draw();summary()}
function footer(){ $('mix')?.remove();
$('foot').innerHTML=done?btn('原题重练','reset()')+btn(overlay?'隐藏叠图':'显示叠图','overlay=!overlay;draw();footer()')+(k>=2&&!isDegrees()?btn('热力图','heat=!heat;draw();footer()',heat?'on':''):'')+btn(guided()&&step<4?'下一步 →':'下一题 →','advance()','primary push'):(strict?'':btn('↶ 撤销','undo()')+btn('↷','restore()')+btn('清空','reset()'))+'<span class=push id=clock></span>'+btn('换一题','advance(true)','plain')+'<button class=primary id=check onclick="score()">提交答案 →</button>'
if(run&&!done)$('foot').querySelector(".plain").remove();if(work&&!done)$('foot').innerHTML='<button class="primary push" id=check onclick="score()">提交比对 →</button>'
if(work&&done)$("foot").innerHTML=btn("显示或隐藏叠图","overlay=!overlay;draw()")+btn("热力图","heat=!heat;overlay=true;draw()")+btn("调整比对","editWork()")
if((quiz()||isDegrees())&&!done)$('foot').innerHTML='<span id=clock></span>'+btn('换一题','advance(true)','plain push')+btn('提交答案 →','score()','primary')
else if(!done)$('check').disabled=!ink.length&&!work
}
function undo(){if(dots())return rewind(past,redo);if(ink.length)redo.push(ink.pop());draw();footer()}
function restore(){if(dots())return rewind(redo,past);if(redo.length)ink.push(redo.pop());draw();footer()}
function advance(skip){if(guided()&&!skip&&step<4){layers.push(ink);step++;tool=0;mark=false;reset()}else if(session)choose(plan[++index%plan.length]);else choose(k,m)}
let maps=[],answer=[],errors=[],st,offset
function path(c,line,color,width=2,points=false){
c.beginPath();line.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke()
if(points||line.length==1)for(let [x,y] of line){c.beginPath();c.arc(x,y,6,0,7);c.fillStyle=color;c.fill();c.strokeStyle='white';c.lineWidth=1.5;c.stroke()}
}
function draw(){workPreview();
;['ref','pad'].forEach((id,i)=>{
let el=$(id),W=el.clientWidth,H=el.clientHeight,R=devicePixelRatio||1,c=el.getContext('2d');el.width=W*R;el.height=H*R;c.scale(R,R);c.lineJoin=c.lineCap='round'
let size=(k?Math.min(W*.88,H*.79):W*.78)*(i||k==3||k==2&&m==1?1:factor),angle=!k&&diff==2?(i?-.31:.34):0
if(angle)size=Math.min(size,H*2)
let cs=Math.cos(angle),sn=Math.sin(angle),map=([x,y])=>[W/2+size*((x-.5)*cs-(y-.5)*sn),H/2+size*((y-.5)*cs+(x-.5)*sn)]
if(i)screenPoint=map;maps[i]=e=>{let r=el.getBoundingClientRect(),x=(e.clientX-r.left-W/2)/size,y=(e.clientY-r.top-H/2)/size;return [x*cs+y*sn+.5,k?y*cs-x*sn+.5:.5]}
if(!i&&memory&&Date.now()-started>memory*1000&&!done&&!mark)return
if(isDegrees())return degreeDrawing(c,map,size,i)
let line=(l,col,w,p)=>path(c,l.map(map),col,w,p),dark='#283f37',orange='#e87e45',green='#168575'
if(!i&&k==4&&m==4&&!pic){c.textAlign='center';c.fillStyle='#52645d';c.fillText('请先上传参考图',W/2,H/2);return}
if(!i&&manual())paint(c,W/2-size/2,H/2-size/2,size)
if(!k){line([[0,.5],[1,.5]],dark,2.4);for(let x of [0,1])line([[x,.5-9/size],[x,.5+9/size]],dark,2.4)}
else{
if(k==1||k==4&&(!free||guided()))line(shape(0,0,1,1),k==1?dark:'#b4beb4',k==1?2:1)
let n=strict?0:peek?3:grid[i]
if(n){line(shape(0,0,1,1),'#839a90',1);c.setLineDash([4,4]);for(let j=1;j<n;j++){line([[j/n,0],[j/n,1]],'#849e92',1);line([[0,j/n],[1,j/n]],'#849e92',1)}c.setLineDash([])}
}
if(k===3&&done){
 const figure=i?ink:goal
 if(figure.length)squareCuts(c,map,bounds(figure.flat()),size)
}
if(!i){
if(!manual())goal.forEach(l=>line(l,k<2?orange:dark,2.4))
if(guided()&&step==2&&!manual())targets().forEach(l=>line(l,orange));if(k==4&&m>=4)anchors.forEach(p=>line([p],orange))
}else{
if(guided()){c.globalAlpha=.22;layers.flat().forEach(l=>line(l,green));c.globalAlpha=1}
if(work){paintWork(c,W/2-size/2,H/2-size/2,size);if(showEdges)ink.forEach(l=>line(l,'#e07739',1.5))}
else ink.forEach(l=>line(l,dark,2.5))
if(done&&overlay){c.globalAlpha=work?opacity:.77;answer.forEach(l=>line(l,green,2));c.globalAlpha=1
errors.forEach(([p,q,d])=>{if(heat){let [x,y]=map(p);c.fillStyle=d<.025?'#32b781':d<.06?'#efa51c':'#ef5344';c.fillRect(x-2,y-2,4,4)}else if(dots())line([p,q],orange,2)})}
}
})}
function paint(c,x,y,s){let w=pic.width,h=pic.height,r=s/Math.max(w,h),z=crop/100;c.save();c.filter='grayscale(1) contrast('+contrast+')';c.drawImage(pic,w*z,h*z,w*(1-2*z),h*(1-2*z),x+(s-w*r)/2,y+(s-h*r)/2,w*r,h*r);c.restore()}
$('file').onchange=e=>{let f=e.target.files[0];if(!f)return;let a=new Image;a.onload=()=>{pic=a;anchors=[];crop=0;contrast=1;URL.revokeObjectURL(a.src);choose(4,m)};a.onerror=()=>alert('图片读取失败');a.src=URL.createObjectURL(f);e.target.value=''}
$('ref').onpointerdown=e=>{if(mark&&!done){anchors.push(maps[0](e));ui()}}
function move(e){
if(!active||pointer!==e.pointerId)return
let p=maps[1](e),l=ink.at(-1)
if(tool==2&&!dots()){ink=ink.filter(line=>!samples([line]).some(q=>dist(q,p)<.045));draw();footer();return}
if(dots()){ink[selected][0]=p.map((v,i)=>Math.min(1,Math.max(0,v+shift[i])))}
else if(k==3||guided()&&!step){let [x,y]=st,w=p[0]-x,h=p[1]-y;ink[0]=k==3&&m?oval(x+w/2,y+h/2,w/2,h/2):shape(x,y,w,h)}
else if(tool==1)l[1]=p;else l.push(p)
draw()}
let pointer=null,selected=-1,shift,screenPoint,past=[],work=null,backup,opacity=.85,showEdges=false
function rewind(from,to){
 if(!active&&from.length){to.push(ink);ink=from.pop();draw();footer()}
}
function closestPoint(e){
 const r=$('pad').getBoundingClientRect(),pos=[e.clientX-r.left,e.clientY-r.top]
 let near=-1,radius=e.pointerType==='touch'?20:12
 ink.forEach(([p],i)=>{let d=dist(screenPoint(p),pos);if(d<=radius){near=i;radius=d}})
 return near
}
$('pad').onpointerdown=e=>{
 if(isDegrees()||quiz()||done||active||work||k==4&&m==4&&!pic)return
 st=maps[1](e)
 if(dots()){
  selected=closestPoint(e)
  if(selected<0&&ink.length>=Math.max(1,targets().length)){
   $('result').textContent='点已标满，拖动任意点可调整位置。';return
  }
  $('result').textContent=''
  past.push(ink);ink=ink.map(([p])=>[p.slice()])
  shift=[0,0]
  if(selected<0){selected=ink.length;ink.push([st])}
  else shift=ink[selected][0].map((v,i)=>v-st[i])
 }else{
  if(k==3||guided()&&!step||k==2&&m<2&&tool==1)ink=[]
  if(tool!=2)ink.push([st])
 }
 pointer=e.pointerId;mark=false;active=true;redo=[];e.target.setPointerCapture(pointer);move(e);footer()
}
$('pad').onpointermove=move
$('pad').onpointerup=e=>{if(e.pointerId===pointer){move(e);active=false;pointer=null}}
$('pad').onpointercancel=e=>{if(e.pointerId===pointer){active=false;pointer=null;if(dots())rewind(past,redo)}}
window.onresize=draw
function samples(lines){let a=[];for(let l of lines){a.push(l[0]);for(let i=1;i<l.length;i++){let p=l[i-1],q=l[i],n=Math.ceil(dist(p,q)*100);for(let j=1;j<=n;j++)a.push(p.map((v,t)=>v+(q[t]-v)*j/n))}}return a}
function bounds(a){let x=Infinity,y=x,r=-x,b=-x;for(let [u,v] of a){x=Math.min(u,x);y=Math.min(v,y);r=Math.max(u,r);b=Math.max(v,b)}return {x,y,w:r-x,h:b-y,c:[(x+r)/2,(y+b)/2],s:Math.max(r-x,b-y,.001)}}
function pixels(){if(work)return extractWork(true);
let el=document.createElement('canvas'),s=180;el.width=el.height=s;let c=el.getContext('2d',{willReadFrequently:true});c.fillStyle='white';c.fillRect(0,0,s,s);paint(c,0,0,s)
let a=c.getImageData(0,0,s,s).data,L=[],dark=i=>a[i*4]<178
for(let i=0;i<s*s;i++)if(dark(i)&&(!dark(i+1)||!dark(i-1)||!dark(i+s)||!dark(i-s))){let x=i%s/s,y=Math.floor(i/s)/s;L.push([[x,y],[x+1/s,y]])}
return L}
function targets(){if(!guided())return goal
let ls=manual()?pixels():goal,pts=ls.flat(),b=bounds(pts)
if(!pts.length)return []
if(!step)return [shape(b.x,b.y,b.w,b.h)]
if(step==1)return [1,1,0,0].map((j,i)=>[pts.reduce((a,p)=>(i%2?p[j]>a[j]:p[j]<a[j])?p:a)])
if(step==2)return (anchors.length?anchors:manual()?[]:[[.5,.27],[.5,.38],[.42,.47],[.59,.49],[.43,.73],[.57,.73]]).map(p=>[p])
return ls}
const mean=a=>a.reduce((v,n)=>v+n,0)/a.length,pct=v=>(v*100).toFixed(1)+'%',thin=a=>a.filter((_,i)=>i%Math.ceil(a.length/950)==0)
function score(){
if(done||active)return
if(isDegrees()){
 const field=$('degreeInput'),v=Number(field.value.trim().replace(/°$/,''))
 if(!angles.includes(v)){$('result').textContent='请填入 15、30、45、60、75 或 90。';return}
 sideGuess=m===6?Number($('sideEstimate').value.trim().replace(',','.')):1
 if(!Number.isInteger(sideGuess*2)||sideGuess<.5||sideGuess>3.5){$('result').textContent='请按 0.5 一档填写另一条线的长度，例如 0.5、1 或 1.5。';return}
 if(m===6)$('sideEstimate').blur()
 guess=v;ink=[degreeLine(v,sideGuess)];field.blur();$('ratioForm').remove()
}
if(quiz()){
 const field=$('estimate'),v=Number(field.value.trim().replace(',','.'))
 if(!Number.isInteger(v/ratioUnit)||v<1||v>5){$('result').textContent='请按 '+ratioUnit+' 一档填写 1 到 5 之间的数字，例如 '+(1+ratioUnit)+'。';return}
 let width=vertical?1:v,height=vertical?v:1,unit=.86/Math.max(width,height)
 width*=unit;height*=unit
 ink=[shape((1-width)/2,(1-height)/2,width,height)]
 field.blur();$('ratioForm').remove()
}
if(work){ink=extractWork();if(!ink.length){$('result').textContent='未识别出画作轮廓，请调整提取方式或换一张图片。';return}}
if(!ink.length)return
answer=manual()&&!guided()?pixels():targets();errors=[]
if(!answer.length){$('result').innerText=step==2?'请先点击「标关键点」，在参考图上标注关节。':'未检测到线条，请调整对比度或换用深色线稿。';return}
let A=bounds(answer.flat()),B=bounds(ink.flat()),err,msg='',ratio=(B.w+.0001)/(B.h+.0001)*(A.h+.0001)/(A.w+.0001)-1
if(k===3){
 if(Math.min(B.w,B.h)<.001){$('result').textContent='请拖出有宽度和高度的图形';return}
 ratio=(B.w/B.h)/(A.w/A.h)-1
}
if(isDegrees()){
 err=Math.abs(guess-degrees)/180
 msg='正确角度 '+degrees+'° · 你填了 '+guess+'° · '+(guess===degrees?'答对了！':(guess>degrees?'偏大 ':'偏小 ')+Math.abs(guess-degrees)+'°')
 if(m===6){
  const delta=sideGuess-sideRatio
  err=(Math.min(1,err*4.5)+Math.min(1,Math.abs(delta)/sideRatio*2))/9
  msg+='\n长度比 '+sideRatio+' ∶ 1 · 你填了 '+sideGuess+' ∶ 1 · '+(delta===0?'比例正确':(delta>0?'偏长 ':'偏短 ')+Math.abs(delta))+'\n橙色为你的答案，'
 }
}else if(dots()){
if(ink.length!=answer.length){$('result').innerText='请标满 '+answer.length+' 个点，当前 '+ink.length+' 个。';return}
let pool=answer.flat()
for(let [p] of ink){let q=pool.reduce((a,b)=>dist(p,a)<dist(p,b)?a:b);pool.splice(pool.indexOf(q),1);errors.push([p,q,dist(p,q)])}
err=mean(errors.map(v=>v[2]));let [p,q]=errors[0];msg='平均偏差 '+pct(err)+(ink.length==1?' · '+(err<.001?'准确':(p[0]>q[0]?'偏右 ':'偏左 ')+pct(Math.abs(p[0]-q[0]))+(k?(p[1]>q[1]?' 偏下 ':' 偏上 ')+pct(Math.abs(p[1]-q[1])):'')):'')
}else{
if(B.s<.01){$('result').innerText='请先画出轮廓';return}
let scale=k==4&&free&&!guided()||k==3?B.s/A.s:1
if(k==3||k==4&&free&&!guided()||k==2&&m<=1){
if(k==2&&!m)scale=dist(ink[0][0],ink[0].at(-1))/dist(goal[0][0],goal[0][1])
answer=answer.map(l=>l.map(p=>p.map((v,i)=>B.c[i]+(v-A.c[i])*scale)))}
let a=thin(samples(answer)),b=thin(samples(ink))
function near(src,dst){return src.map(p=>{let best=Infinity,q;for(let t of dst){let d=(p[0]-t[0])**2+(p[1]-t[1])**2;if(d<best){best=d;q=t}}return [p,q,Math.sqrt(best)/(k==4&&free&&!guided()?B.s:1)]})}
errors=near(b,a).concat(near(a,b));err=mean(errors.map(t=>t[2]));msg='双向轮廓偏差 '+pct(err)
if(k==3||k==4&&A.w>.03&&A.h>.03){msg+=' · 宽高比'+(Math.abs(ratio)<.0005?'偏差 ':ratio>0?'偏大 ':'偏小 ')+pct(Math.abs(ratio));if(k==3)err=Math.abs(ratio)}
if(k==2&&m<=1){let ang=l=>Math.atan2(l.at(-1)[1]-l[0][1],l.at(-1)[0]-l[0][0]),v=Math.abs(ang(goal[0])-ang(ink[0]))*180/Math.PI%180;v=Math.min(v,180-v);let len=dist(ink[0][0],ink[0].at(-1))/dist(...goal[0])-1;err=v/180+(m?Math.abs(len):0);msg='角度偏差 '+v.toFixed(1)+'°'+(m?' · 长度偏差 '+pct(Math.abs(len)):'')}
}
done=true;active=false;mark=false
let pts=Math.max(0,Math.round(100-err*(k==3?200:k==2&&m==1?300:450))),review=guided()&&step==3
$('result').innerText=(review?'结构草稿 · 请对照轮廓自评':pts+' 分　'+msg)+'　绿色为参考答案'+(work?'。复杂画面按提取轮廓估算，仅供参考。':'')
if(k===3){
 const a=describeRatio(A),b=describeRatio(B)
 $('result').innerHTML='<strong>'+pts+' 分　'+msg.split(' · ').pop()+'</strong><br>参考 '+a+'<br>你的答案 '+b+'<br><small>以短边为 1，绿色为完整正方形，橙色为余量。'+(m===1?'椭圆按外接矩形切分。':'')+'</small>'
}
if(!review){log.push({t:Date.now(),k,m,step,err,pts,grid:strict?'0,0':grid.join(),diff,time:Math.round((Date.now()-started)/1000),dx:dots()?mean(errors.map(([p,q])=>p[0]-q[0])):null});savedData.forma=JSON.stringify(log.slice(-8000))}
footer();if(work)$('foot').insertAdjacentHTML('afterend','<div id="mix">参考轮廓透明度 <input type="range" min="5" max="100" value="'+opacity*100+'" oninput="opacity=this.value/100;overlay=true;draw()"></div>');draw();summary();if(run)finishQ(pts)}
function modal(title,html){$('box').innerHTML='<div class=row><b>'+title+'</b>'+btn('✕',"$('box').close()",'plain push')+'</div>'+html;$('box').showModal()}
function grids(){modal('辅助线',['参考区','练习区'].map((s,i)=>'<div class=row>'+s+sel(['无','外框','十字线','九宫格'],grid[i],'grid['+i+']=+this.value;draw()')+'</div>').join('')+'<p>按住空格键临时显示九宫格。</p>')}
window.onkeydown=e=>{if(e.code=='Space'&&!run&&!strict&&!$('box').open){e.preventDefault();peek=true;draw()}}
window.onkeyup=e=>{peek=false;draw()}
function adjust(){modal('调整图片','<p>对比度</p><input type=range min=.4 max=4 step=.1 value='+contrast+' oninput="contrast=+this.value;draw()"><p>四周裁剪</p><input type=range min=0 max=40 value='+crop+' oninput="crop=+this.value;anchors=[];draw()"><p>建议使用白底深色线稿。裁剪会清除关键点。</p>')}
function settings(){modal('训练设置','<div class=row>限时（秒）<input type=number min=0 value="'+limit+'" onchange="limit=Math.max(0,+this.value);reset()"></div><div class=row>记忆显示（秒）<input type=number min=0 value="'+memory+'" onchange="memory=Math.max(0,+this.value);reset()"></div><p>设为 0 关闭。修改训练设置会重新开始本题。</p><div class=row><label><input type=checkbox '+(strict?'checked':'')+' onchange="strict=this.checked;tool=k==2&&m!=4?1:0;reset()"> 严格模式</label>'+btn('切换亮暗','document.body.classList.toggle("dark")')+'</div>')}
function daily(){if(session){session=0;$('day').innerText='每日训练';return}
modal('每日训练','<p>勾选专项，每做完一题自动轮换。再次点击计时可提前结束。</p>'+names.map((s,i)=>'<label style="display:block;margin:12px"><input type=checkbox checked class=pick value='+i+'> '+s+'</label>').join('')+'<div class=row>分钟 <input id=mins type=number min=1 value=20 style="width:90px">'+btn('开始训练','begin()','primary')+'</div>')}
function begin(){plan=Array.from(document.querySelectorAll('.pick:checked'),el=>+el.value);if(!plan.length)return;duration=Math.max(1,+$('mins').value)*60;session=Date.now();index=0;$('box').close();choose(plan[0])}
function summary(){let a=log.filter(o=>new Date(o.t).toDateString()==new Date().toDateString());$('below').innerHTML='<span>今日练习　'+a.length+' 题</span><span>平均得分　'+(a.length?Math.round(mean(a.map(o=>o.pts))):'—')+'</span><span>练习时长　'+Math.floor(a.reduce((v,o)=>v+o.time,0)/60)+' 分钟</span>'}
function stats(n=7){let a=log.filter(o=>o.t>Date.now()-86400000*n&&o.k==k&&o.m==m&&o.diff==diff&&o.grid==(strict?'0,0':grid.join())&&o.step==step),dx=a.filter(o=>o.dx!=null)
modal('训练记录','<p>累计 '+log.length+' 题 · 当前专项 '+names[k]+' / '+modes[k][m]+'<br>按当前尺寸与辅助线条件筛选，数据只保存在本设备。</p>'+sel(['近 7 天','近 30 天'],n==30?1:0,'stats(+this.value?30:7)')+(a.length?'<p>'+a.length+' 题 · 平均 '+mean(a.map(o=>o.pts)).toFixed(1)+' 分</p><svg style="width:100%;height:90px" viewBox="0 0 320 104"><polyline stroke="#318669" points="'+a.slice(-50).map((o,i)=>[2+i*314/Math.max(1,Math.min(a.length,50)-1),102-o.pts]).join(' ')+'"/></svg><p>最近成绩（最多 50 题）'+(dx.length?' · 水平平均偏移 '+(mean(dx.map(o=>o.dx))*100).toFixed(2)+'%（正值向右）':'')+'</p>':'<p>暂时还没有相同条件的记录。</p>')+'<div class=row>'+btn('导出记录','saveLog()')+'<label>导入并替换 <input type=file accept=".json" onchange="importLog(this)"></label></div>')}
function saveLog(){let a=document.createElement('a');a.download='forma.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(log)]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function importLog(el){try{let a=JSON.parse(await el.files[0].text());if(!Array.isArray(a)||!a.every(o=>['pts','err','time','t','k','m'].every(p=>Number.isFinite(o[p]))))throw Error();if(confirm('替换本机训练记录？')){savedData.forma=JSON.stringify(a);log=a;stats();summary()}}catch{alert('文件格式有误')}}
setInterval(()=>{let t=Math.floor((Date.now()-started)/1000)
if(session){let s=Math.ceil(duration-(Date.now()-session)/1000);$('day').innerText='结束训练 · '+s+'s';if(s<=0){daily();stats()}}
if(done)return
if(memory&&t>=memory&&t<=memory+1)draw()
if(limit){$('clock').innerText=Math.max(0,limit-t)+'s';if(t>=limit&&!active){if(ink.length||quiz()||isDegrees())score();if(!done){$('ratioForm')?.remove();done=true;$('result').innerText='时间到，答案未完成';answer=targets();errors=[];footer();draw()}}}else $('clock').innerText=''},500)
next()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})

function setRatioUnit(unit){
 if(unit===ratioUnit)return
 ratioUnit=unit
 try{savedData.ratioUnit=String(unit)}catch{}
 next()
}
function setupQuiz(){
 $('extra').innerHTML='精度 '+[0.5,0.25].map(u=>btn(String(u),'setRatioUnit('+u+')',u===ratioUnit?'on':'')).join('')
 $('hint').textContent='短边为 1，按 '+ratioUnit+' 一档估算长边，例如 '+(ratioUnit===0.25?'1、1.25、1.5、1.75。':'1、1.5、2、2.5。')
 const input='<input aria-label="估计长边" id="estimate" type="text" inputmode="decimal" autocomplete="off" placeholder="?" maxlength="8" style="width:112px;background:var(--w);font-size:25px;text-align:center">'
 $('pad').parentElement.insertAdjacentHTML('beforeend','<form id="ratioForm" style="position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:16px" onsubmit="event.preventDefault();score()"><strong>宽 ∶ 高</strong><div style="font-size:25px">'+(vertical?'1 ∶ '+input:input+' ∶ 1')+'</div><small>输入数字，按回车或提交</small></form>')
}
function splitRatio(b){
 let tall=b.h>b.w,unit=Math.min(b.w,b.h),n=Math.round(Math.max(b.h,b.w)/unit*1e8)/1e8
 return {tall,unit,n,count:Math.floor(n),rest:n-Math.floor(n)}
}
function describeRatio(b){
 const {tall,n,count,rest}=splitRatio(b),fmt=v=>+v.toFixed(3)
 return '<b style="font-size:16px">'+(tall?'1 ∶ '+fmt(n):fmt(n)+' ∶ 1')+'</b>　'+count+' 个正方形'+(rest>.0005?' + '+fmt(rest):'')
}
function squareCuts(c,map,b,size){
 const {unit,tall,count,rest}=splitRatio(b)
 if(unit<=0)return
 const [x,y]=map([b.x,b.y]),u=unit*size
 c.save();c.translate(x,y);if(tall)c.transform(0,1,1,0,0,0)
 c.strokeStyle='#498673';c.lineWidth=1.2
 for(let j=0;j<count;j++){
  c.fillStyle=j%2?'#8dbd9e55':'#8dbd9e2b';c.fillRect(j*u,0,u,u);c.strokeRect(j*u,0,u,u)
 }
 if(rest>0){c.fillStyle='#ef955688';c.fillRect(count*u,0,rest*u,u);c.strokeStyle='#d87636';c.strokeRect(count*u,0,rest*u,u)}
 c.restore()
}
function pickWork(){
 if(m===4&&!pic){$('result').textContent='请先上传参考图，再选择你的画作。';return}
 const input=document.getElementById("workFile")||document.createElement('input');input.id='workFile';input.hidden=true;input.value='';document.body.appendChild(input)
 input.type='file';input.accept='image/*'
 input.onchange=()=>{
  const file=input.files[0];if(!file)return
  const img=new Image(),url=URL.createObjectURL(file)
  img.onload=()=>{
   URL.revokeObjectURL(url)
   if(!work)backup={ink,redo}
   work={img,left:0,right:0,top:0,bottom:0,mode:0,threshold:42}
   mark=false;showEdges=false;opacity=.85
   refreshWork();ui()
  }
  img.onerror=()=>{URL.revokeObjectURL(url);alert('无法读取图片，请从 Procreate 导出 PNG 或 JPEG 文件。')}
  img.src=url
 }
 input.click()
}
function removeWork(){
 work=null;ink=backup.ink;redo=backup.redo;backup=null;done=false;heat=false;started=Date.now();$('result').textContent='';ui()
}
function paintWork(c,x,y,s){
 const {img,left,right,top,bottom}=work
 let w=img.width*(100-left-right)/100,h=img.height*(100-top-bottom)/100,r=s/Math.max(w,h)
 c.fillStyle='white';c.fillRect(x,y,s,s)
 c.drawImage(img,img.width*left/100,img.height*top/100,w,h,x+(s-w*r)/2,y+(s-h*r)/2,w*r,h*r)
}
function extractWork(reference=false){
 const el=document.createElement('canvas'),s=240
 el.width=el.height=s
 const c=el.getContext('2d',{willReadFrequently:true})
 c.fillStyle='white';c.fillRect(0,0,s,s)
 if(reference)paint(c,0,0,s);else paintWork(c,0,0,s)
 const a=c.getImageData(0,0,s,s).data,g=new Float32Array(s*s),lines=[]
 for(let i=0;i<g.length;i++)g[i]=(a[4*i]*.299+a[4*i+1]*.587+a[4*i+2]*.114)
 const {mode,threshold:t}=work
 for(let y=1;y<s-1;y++)for(let x=1;x<s-1;x++){
  let i=y*s+x,v=g[i]
  if(mode===1){
   const cut=245-t*1.65
   if(v>cut||Math.max(g[i-1],g[i+1],g[i-s],g[i+s])<=cut)continue
  }else{
   let dx=(g[i+1]-g[i-1])*2+g[i-s+1]-g[i-s-1]+g[i+s+1]-g[i+s-1]
   let dy=(g[i+s]-g[i-s])*2+g[i+s-1]-g[i-s-1]+g[i+s+1]-g[i-s+1]
   if(Math.hypot(dx,dy)<t*4)continue
  }
  lines.push([[x/s,y/s],[(x+1)/s,y/s]])
 }
 return lines
}
function refreshWork(){
 done=false;overlay=true;heat=false;started=Date.now();ink=extractWork();redo=[]
 $('result').textContent=ink.length?'':'未提取到轮廓，请尝试降低阈值。'
 footer();draw()
}
function editWork(){
 if(!work)return
 modal('调整画作','<p>纸上速写可裁掉桌面和多余边缘。左右图使用相同的轮廓提取方式。</p>'+sel(['照片或色块 · 边缘','白底线稿 · 深色线'],work.mode,'work.mode=+this.value;refreshWork()')+
 [['threshold','阈值'],['left','左裁'],['right','右裁'],['top','上裁'],['bottom','下裁']].map(([key,name])=>'<label class=row>'+name+'<input style="flex:1;min-width:0" type=range min="'+(key==='threshold'?5:0)+'" max="'+(key==='threshold'?120:45)+'" value="'+work[key]+'" oninput="work[&quot;'+key+'&quot;]=+this.value;this.nextSibling.value=this.value;refreshWork()"><output>'+work[key]+'</output></label>').join('')+
 '<canvas id=preview style="height:180px"></canvas><div class=row><label><input type=checkbox '+(showEdges?'checked':'')+' onchange="showEdges=this.checked;draw()">显示橙色提取轮廓</label>'+btn('完成',"$('box').close()",'primary push')+'</div>')
 draw()
}
function workPreview(){
 const el=$('preview');if(!work||!el||!$('box').open)return
 el.width=el.clientWidth*2;el.height=360
 let c=el.getContext('2d'),s=Math.min(el.width,360),x=(el.width-s)/2,y=(360-s)/2
 paintWork(c,x,y,s);c.fillStyle='#e76222bb'
 for(let [[u,v]] of ink)c.fillRect(x+s*u,y+s*v,2,2)
}
