const $=id=>document.getElementById(id),f=n=>n.toLocaleString('en-US'),pos=n=>Math.max(0,n)
const sports={WTN:'Women’s tennis',MTN:'Men’s tennis',WIH:'Women’s ice hockey',MIH:'Men’s ice hockey',WBB:'Women’s basketball',MBB:'Men’s basketball',MBA:'Baseball',WSD:'Women’s swimming & diving',MSD:'Men’s swimming & diving',WTF:'Women’s track & field',MTF:'Men’s track & field',ALL:'All six sports'}
for(const [k,v] of Object.entries(sports))$('sport').add(new Option(v,k))
const levels=['DI','DII','DIII','NAIA','JUCO']
let rows=[]
function draw(){
const sport=$('sport').value,cap=+$('cap').value,first=document.querySelector('input[name=priority]:checked').value=='d1'
rows=teams.filter(x=>(sport=='ALL'||x[0]==sport)&&($('season').value=='all'||x[4])).map(x=>[...x,x[2]<10?1:Math.floor(x[2]*cap/100)])
let d=0,o=0,r=0,left=0,local=0,up=0,more=0
const totals=levels.map(()=>[0,0,0])
for(const k of new Set(rows.map(x=>x[0]))){
let a=0,b=0,c=0,e=0
for(const x of rows)if(x[0]==k){
const i=levels.indexOf(x[1]),over=pos(x[3]-x[7]),room=pos(x[7]-x[3]),t=totals[i]
t[0]++;t[1]+=over;t[2]+=room
if(i===0){a+=over;b+=room}else{c+=over;e+=room}}
const need=pos(a-b),home=Math.min(need,pos(e-c)),away=Math.min(need,e),take=first?away:home
d+=need;o+=c;r+=e;left+=take;local+=Math.min(c,e-take);up+=Math.min(pos(b-a),pos(c-e+take));more+=away-home
}
$('subtitle').textContent=sports[sport]+' at '+cap+'% '+(cap===20?'PCSA limit':'hypothetical limit')
$('headline').textContent=d?f(left)+' of '+f(d)+' D1 players could find a spot at another level.':'D1 has room for every D1 player above the limit.'
$('why').textContent='Teams outside D1 have '+f(r)+' spots under the limit and '+f(o)+' players above it.'+(sport=='ALL'?' Each sport and sex is matched separately.':'')
$('bars').innerHTML=[['D1 players moving out',left,d],['Other players finding a place',local+up,o]].map(([label,n,m])=>'<div class=legend>'+label+'<b>'+f(n)+' of '+f(m)+'</b></div><div class=track><div style="--width:'+(m?100*n/m:0)+'%"></div></div>').join('')
$('trade').textContent=f(d+o-left-local-up)+' entries remain unmatched across all levels. '+(more?'Giving D1 first priority shifts '+f(more)+' places from other players to D1 players.':'Changing priority has no effect here.')
$('levels').innerHTML=totals.map(([n,a,b],i)=>'<tr><td>'+['D1','D2','D3','NAIA','JUCO'][i]+'</td><td>'+n+'</td>'+[a,b,b-a].map(x=>'<td>'+(n?f(x):'')+'</td>').join('')+'</tr>').join('')
$('sample').textContent=f(rows.length)+' fully classified rosters. A blank means no teams qualified for that group.'
schools()
}
function schools(){
const q=$('find').value.toLowerCase().trim(),matches=rows.filter(x=>x[5].toLowerCase().includes(q)).sort((a,b)=>Number(b[5]=='South Florida')-Number(a[5]=='South Florida')||b[3]-b[7]-(a[3]-a[7]))
$('list').textContent=matches.length?'Showing '+Math.min(matches.length,8)+' of '+f(matches.length)+' matches.':'No classified roster found for those filters.'
for(const x of matches.slice(0,8)){const p=document.createElement('p'),a=document.createElement('a');a.textContent=x[5];a.href=x[6];p.append(a,' · '+sports[x[0]]+' · '+(x[4]?'2026–27':'earlier')+' · '+x[3]+' of '+x[2]+' listed international locations. The limit is '+x[7]+'.');$('list').append(p)}
}
document.querySelectorAll('.calculator select, .calculator input[type=radio]').forEach(x=>x.onchange=draw);$('find').oninput=schools;draw()
