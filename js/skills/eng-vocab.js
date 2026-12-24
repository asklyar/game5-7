window.PM=window.PM||{};
(function(P){
if(!P.skills||typeof P.skills.register!=='function')return;
if(P.skills.get&&P.skills.get('eng.vocab.g0'))return;
function isWord(s){if(typeof s!=='string')return false;var t=s.trim();return t.length>0&&!/\s/.test(t)}
function fmt(s){if(typeof s!=='string')return '';return isWord(s)?s.toUpperCase():s}
function ri(r){return function(a,b){var lo=Math.min(a,b),hi=Math.max(a,b);return lo+Math.floor(r()*(hi-lo+1))}}
function sh(l,r){var o=l.slice();for(var i=o.length-1;i>0;i--){var j=r(0,i),t=o[i];o[i]=o[j];o[j]=t}return o}
function pick(words,target,r){
var d=[],ht=Boolean(target.topic&&typeof target.topic==='string'&&target.topic.trim().length>0);
if(ht){
var tp=words.filter(function(w){return w.en!==target.en&&w.topic===target.topic});
while(d.length<3&&tp.length>0)d.push(tp.splice(r(0,tp.length-1),1)[0]);
}
if(d.length<3){
var op=words.filter(function(w){return w.en!==target.en&&d.every(function(x){return x.en!==w.en})});
while(d.length<3&&op.length>0)d.push(op.splice(r(0,op.length-1),1)[0]);
}
return d;
}
function gen(words,r){
var rI=ri(r);
var target=words[rI(0,words.length-1)];
var ds=pick(words,target,rI);
var all=[target].concat(ds);
var options=[];
for(var i=0;i<all.length;i++)options.push({label:fmt(all[i].en),emoji:all[i].emoji||null});
options=sh(options,rI);
return{key:target.en,prompt:{text:fmt(target.uk),emoji:target.emoji||null},input:'choice',answer:fmt(target.en),options:options};
}
function reg(id,grade,gradeKey){
P.skills.register({
id:id,subject:'eng',grade:grade,titleKey:'skill.'+id,tiers:1,
generate:function(ctx){
ctx=ctx||{};
var words=ctx.words||(P.data&&P.data.words&&P.data.words[gradeKey])||[];
if(!words||words.length<4)throw new Error('PM.skills.'+id+': need at least 4 words in word bank');
var r=typeof ctx.rnd==='function'?ctx.rnd:P.rnd;
return gen(words,r);
}
});
}
reg('eng.vocab.g0',0,'grade0');
reg('eng.vocab.g2',2,'grade2');
reg('eng.vocab.g1',1,'grade1');
reg('eng.vocab.g3',3,'grade3');
})(window.PM);
