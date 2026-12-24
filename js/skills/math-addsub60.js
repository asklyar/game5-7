window.PM=window.PM||{};
(function(P){
if(!P.skills||typeof P.skills.register!=='function')return;
if(P.skills.get&&P.skills.get('math.addsub60'))return;
var MAX=60;
function ri(r){return function(a,b){var lo=Math.min(a,b),hi=Math.max(a,b);return lo+Math.floor(r()*(hi-lo+1))}}
function dist(ans,r){
var pool=[];
for(var n=0;n<=MAX;n++)if(n!==ans)pool.push(n);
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
function build(op,a,b,r){
var ans=op==='+'?a+b:a-b,
text=op==='+'?a+' + '+b+' = ?':a+' − '+b+' = ?',
nums=sh([ans].concat(dist(ans,r)),r);
return{key:'',prompt:{text:text,emoji:null},input:'choice',answer:String(ans),options:nums.map(function(n){return{label:String(n),emoji:null}})};
}
P.skills.register({
id:'math.addsub60',subject:'math',grade:2,titleKey:'skill.math.addsub60',tiers:1,
generate:function(ctx){
ctx=ctx||{};
var r=typeof ctx.rnd==='function'?ctx.rnd:P.rnd,ri2=ri(r),it;
if(r()<0.5){
var a=ri2(0,MAX),b=ri2(0,MAX-a);
it=build('+',a,b,ri2);
var n=[a,b].sort(function(x,y){return x-y});
it.key=n[0]+'+'+n[1];
}else{
var c=ri2(0,MAX),d=ri2(0,c);
it=build('−',c,d,ri2);
it.key=c+'-'+d;
}
return it;
}
});
})(window.PM);
