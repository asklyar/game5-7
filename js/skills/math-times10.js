window.PM=window.PM||{};
(function(P){
if(!P.skills||typeof P.skills.register!=='function')return;
if(P.skills.get&&P.skills.get('math.times10'))return;
var LO=1,HI=100;
function ri(r){return function(a,b){var lo=Math.min(a,b),hi=Math.max(a,b);return lo+Math.floor(r()*(hi-lo+1))}}
function dist(ans,r){
var pool=[];
for(var n=LO;n<=HI;n++)if(n!==ans)pool.push(n);
pool.sort(function(x,y){return Math.abs(x-ans)-Math.abs(y-ans)});
pool=pool.slice(0,6);
var out=[];
while(out.length<3)out.push(pool.splice(r(0,pool.length-1),1)[0]);
return out;
}
function sh(a,r){
for(var i=a.length-1;i>0;i--){var j=r(0,i),t=a[i];a[i]=a[j];a[j]=t}
return a;
}
P.skills.register({
id:'math.times10',subject:'math',grade:2,titleKey:'skill.math.times10',tiers:1,
generate:function(ctx){
ctx=ctx||{};
var r=typeof ctx.rnd==='function'?ctx.rnd:P.rnd,rI=ri(r);
var a=rI(1,10),b=rI(1,10),ans=a*b;
var text=a+' × '+b+' = ?';
var o=[a,b].sort(function(x,y){return x-y});
var numbers=sh([ans].concat(dist(ans,rI)),rI);
return{key:o[0]+'*'+o[1],prompt:{text:text,emoji:null},input:'choice',answer:String(ans),options:numbers.map(function(n){return{label:String(n),emoji:null}})};
}
});
})(window.PM);
