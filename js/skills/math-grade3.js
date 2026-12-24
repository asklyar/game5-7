window.PM=window.PM||{};
(function(P){
if(!P.skills||typeof P.skills.register!=='function')return;
if(P.skills.get&&P.skills.get('math.tables3'))return;
function ri(r){return function(a,b){var lo=Math.min(a,b),hi=Math.max(a,b);return lo+Math.floor(r()*(hi-lo+1))}}
function dist(ans,r,lo,hi){
var pool=[];
for(var n=lo;n<=hi;n++)if(n!==ans)pool.push(n);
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
function ci(key,text,answer,nums){
return{key:key,prompt:{text:text,emoji:null},input:'choice',answer:String(answer),options:nums.map(function(n){return{label:String(n),emoji:null}})};
}
P.skills.register({
id:'math.tables3',subject:'math',grade:3,titleKey:'skill.math.tables3',tiers:1,
generate:function(ctx){
ctx=ctx||{};
var r=typeof ctx.rnd==='function'?ctx.rnd:P.rnd,rI=ri(r);
var a=rI(2,9),b=rI(1,10),ans=a*b;
var o=[a,b].sort(function(x,y){return x-y});
var numbers=sh([ans].concat(dist(ans,rI,1,100)),rI);
return ci(o[0]+'*'+o[1],a+' × '+b+' = ?',ans,numbers);
}
});
P.skills.register({
id:'math.divide3',subject:'math',grade:3,titleKey:'skill.math.divide3',tiers:1,
generate:function(ctx){
ctx=ctx||{};
var r=typeof ctx.rnd==='function'?ctx.rnd:P.rnd,rI=ri(r);
var divisor=rI(2,9),quotient=rI(1,10),dividend=divisor*quotient;
var numbers=sh([quotient].concat(dist(quotient,rI,1,10)),rI);
return ci('d:'+dividend+'/'+divisor,dividend+' ÷ '+divisor+' = ?',quotient,numbers);
}
});
})(window.PM);
