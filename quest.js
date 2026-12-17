const savedData=(()=>{try{return window.localStorage}catch{return {}}})()
const levels=[
['寻找中点',0,0,0],['方框中心',1,0,0],['三等分线',0,1,0],
['等长移点',0,2,0],['异长移点',0,2,1],['斜线移点',0,2,2],
['九宫四点',1,1,1],['方框移点',1,2,1],['三点关系',1,3,1],
['斜线方向',2,0,0],['矩形比例',3,0,0],['椭圆比例',3,1,0],
['方向与长度',2,1,0],['双线夹角',2,2,1],['连续折线',2,3,1],
['基础轮廓',4,1,1],['几何组合',4,2,1],['魔女速写',4,3,1]]
const ranks=['菜鸟画师','见习画师','比例学徒','定位能手','造型画师','速写高手','形准大师']
let best=JSON.parse(savedData.formaStars||'[]'),run=null,drill=-1,prior=null
const passed=()=>levels.filter((_,i)=>best[i]>=60).length,rank=()=>ranks[Math.floor(passed()/3)],stars=v=>v>=90?3:v>=75?2:v>=60?1:0,medals=v=>'<span class=gold>'+'★'.repeat(stars(v))+'<i>'+'★'.repeat(3-stars(v))+'</i></span>'
function badge(){$('quest').innerHTML='⚑ 闯关 · '+rank()}
function mapPage(){
let n=passed(),total=best.reduce((s,v)=>s+stars(v),0)
modal('闯关模式','<div class=rank><strong>'+rank()+'</strong>　'+n+' / 18 关　★ '+total+' / 54<progress max=18 value='+n+'></progress>'+(n==18?'全关通关，继续挑战满星！':'再过 '+(3-n%3)+' 关晋升「'+ranks[Math.floor(n/3)+1]+'」')+'</div><p>每关 3 题，取平均分。60 分 ★ 及格，75 分 ★★ 良好，90 分 ★★★ 优秀。一星解锁下一关，重挑战保留最高分。进度保存在本机浏览器。</p>'+btn(n==18?'重温最终关':'挑战第 '+(n+1)+' 关 · '+levels[Math.min(n,17)][0],'launch('+Math.min(n,17)+')','primary full')+levels.map(([s],i)=>(i%3?'':'<h4>第 '+(1+i/3)+' 章　'+['基础定位','线段比例','平面关系','角度与比例','结构线','等比速写'][i/3]+'</h4>')+'<button class="stage '+(i==n?'on':'')+'" '+(i>n?'disabled':'onclick="launch('+i+')"')+'>'+String(i+1).padStart(2,'0')+'　'+s+'<span class=push>'+(i>n?'未解锁':best[i]==null?'待挑战':best[i]+' 分')+'</span>'+medals(best[i])+'</button>').join(''))
}
function launch(i,practice=false){
if(i>passed()||!levels[i])return
$('box').close()
if(!prior)prior={k,m,diff,N,grid,limit,memory,strict,free}
session=0;$('day').innerText='每日训练';grid=[0,0];limit=memory=0;strict=false;free=true;peek=false;N=3
drill=practice?i:-1;run=practice?null:{i,scores:[]}
question(i)}
function question(i){
let [,a,b,d]=levels[i];diff=d;choose(a,b)
if(run&&a==4){
let j=run.scores.length
if(b==1)goal=[[ [[.14,.84],[.45,.12],[.87,.84],[.14,.84]],oval(.5,.5,.35,.24),[[.14,.35],[.5,.1],[.88,.4],[.71,.88],[.24,.81],[.14,.35]] ][j]]
if(b==2&&j==1)goal=[shape(.18,.2,.35,.57),oval(.63,.62,.23,.23),[[.52,.38],[.68,.12],[.87,.38],[.52,.38]]]
if(b==2&&j==2)goal=[oval(.33,.36,.21,.21),shape(.35,.47,.5,.37),[[.12,.85],[.25,.56],[.49,.85],[.12,.85]]]
if(b==3&&j==1)goal=goal.map(l=>l.map(([x,y])=>[1-x,y]))
if(b==3&&j==2){goal[3]=[[.42,.47],[.23,.32],[.22,.11]];goal[4]=[[.59,.49],[.74,.55],[.86,.7]];goal[5]=[[.43,.73],[.27,.87],[.19,.83]]}
draw()}
}
function leave(show=false){
run=null;drill=-1
if(prior){let a=prior;prior=null;({diff,N,grid,limit,memory,strict,free}=a);choose(a.k,a.m)}
if(show)mapPage()}
function questUI(){
document.body.classList.toggle('challenge',!!run)
let i=run?run.i:drill
$('notice').innerHTML=i<0?'':'<strong>'+(run?'第 '+(i+1)+' 关 · '+levels[i][0]+'　'+(run.scores.length+1)+' / 3':'专项强化 · '+levels[i][0])+'</strong>'+btn(run?'退出闯关':'返回挑战',run?'leave(true)':'launch(drill)','push')+(run?'':btn('结束','leave()'))
if(run&&done){$("foot").innerHTML=btn("叠图","overlay=!overlay;draw()")+btn(run.scores.length<3?"下一题 →":"查看成绩 →",run.scores.length<3?"question(run.i)":"report()","primary push")}if(run){$("extra").innerHTML=!done&&k>=2&&k!=3?['画笔','直线','橡皮'].map((s,i)=>btn(s,'tool='+i+';ui()',tool==i?'on':'')).join(''):''
if(k==2&&m<=1)$('extra').innerHTML=''
$('hint').textContent+='　'+(k==3?'按宽高比偏差计分。':k==2&&m==0?'只评方向。':k==2&&m==1?'按角度和长度偏差计分。':dots()?'按平均位置偏差计分。':'按双向轮廓偏差计分。')}}
function finishQ(pts){
let {i,scores}=run;scores.push(pts)
$('foot').innerHTML=btn('查看叠图 / 隐藏','overlay=!overlay;draw()')+(k>=2?btn('热力图','heat=!heat;draw()'):'')+btn(scores.length<3?'下一题 →':'查看成绩 →',scores.length<3?'question(run.i)':'report()','primary push')
if(scores.length<3)return
run.avg=Math.round(mean(scores));run.old=rank();run.fresh=best[i]==null||best[i]<60;best[i]=Math.max(best[i]||0,run.avg);savedData.formaStars=JSON.stringify(best);badge();report()}
function report(){
let {i,avg,old,fresh,scores}=run
modal(avg<60?'再练一轮':stars(avg)==3?'三星优秀！':'挑战成功！','<div class=rank><strong>'+avg+' 分　</strong>'+medals(avg)+'<p>三题得分　'+scores.join('　·　')+'<br>本关最佳　'+best[i]+' 分</p>'+(old!=rank()?'晋升为「'+rank()+'」！':rank())+'</div><p>'+(avg<60?'距离本次及格还差 '+(60-avg)+' 分。练习「'+levels[i][0]+'」后可直接回来挑战。':i==17?'已完成全部关卡！':(fresh?'已解锁':'下一关')+' · '+levels[i+1][0])+'</p><div class=row>'+(avg>=60&&i<17?btn('下一关','launch('+ (i+1)+')','primary'):'')+btn('去专项练习','launch('+i+',true)',avg<60?'primary':'')+btn('重新挑战','launch('+i+')')+btn('关卡地图',"$('box').close();leave(true)")+'</div>')}
window.addEventListener("DOMContentLoaded",badge)
