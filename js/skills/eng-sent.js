window.PM=window.PM||{};
(function(P){
if(!P.skills||typeof P.skills.register!=='function')return;
if(P.skills.get&&P.skills.get('eng.sent.g2'))return;
var SKILL_ID='eng.sent.g2';
function bank(){return(P.data&&P.data.sentences&&P.data.sentences[SKILL_ID])||[]}
function ri(r){return function(a,b){var lo=Math.min(a,b),hi=Math.max(a,b);return lo+Math.floor(r()*(hi-lo+1))}}
function sh(l,r){var o=l.slice();for(var i=o.length-1;i>0;i--){var j=r(0,i),t=o[i];o[i]=o[j];o[j]=t}return o}
function pick(all,target,r){
var d=[],tp=all.filter(function(s){return s!==target&&s.topic===target.topic});
while(d.length<3&&tp.length>0)d.push(tp.splice(r(0,tp.length-1),1)[0]);
if(d.length<3){
var op=all.filter(function(s){return s!==target});
while(d.length<3&&op.length>0)d.push(op.splice(r(0,op.length-1),1)[0]);
}
return d;
}
P.skills.register({
id:SKILL_ID,subject:'eng',grade:2,tiers:1,
generate:function(ctx){
ctx=ctx||{};
var all=ctx.sentences||bank();
if(!all||all.length<4)throw new Error('PM.skills.'+SKILL_ID+': need at least 4 sentences in bank');
var r=typeof ctx.rnd==='function'?ctx.rnd:P.rnd,rI=ri(r);
var target=all[rI(0,all.length-1)];
var picked=[target].concat(pick(all,target,rI));
var options=[];
for(var i=0;i<picked.length;i++)options.push({label:picked[i].uk,emoji:picked[i].emoji||null});
options=sh(options,rI);
return{key:target.id,prompt:{text:target.en,emoji:target.emoji||null},input:'choice',answer:target.uk,options:options};
}
});
})(window.PM);
