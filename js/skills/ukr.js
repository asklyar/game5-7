(function(P){
if(!P||!P.skills)return;
var SKILLS=[
{id:'ukr0.letters',grade:0},
{id:'ukr0.firstletter',grade:0},
{id:'ukr0.pictureword',grade:0},
{id:'ukr0.syllables',grade:0},
{id:'ukr2.vowels',grade:2},
{id:'ukr2.alphabet',grade:2},
{id:'ukr2.stress',grade:2},
{id:'ukr2.gender',grade:2},
{id:'ukr2.sentence',grade:2},
{id:'ukr1.softsign',grade:1},
{id:'ukr1.capital',grade:1},
{id:'ukr1.syllables',grade:1},
{id:'ukr1.wordsentence',grade:1},
{id:'ukr3.partsofspeech',grade:3},
{id:'ukr3.opposites',grade:3},
{id:'ukr3.synonyms',grade:3}
];
var PAD={
'ukr0.syllables':function(){return['1','2','3','4']},
'ukr2.sentence':function(a){
var m=/^(.*?)([.!?]?)$/.exec(a);
var b=m[1],e=m[2],l=b.charAt(0).toLowerCase()+b.slice(1);
return[l+e,b+'',l+''];
}
};
function bank(id){return(P.data&&P.data.ukr&&P.data.ukr[id])||[]}
function sh(a,r){
for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}
return a;
}
function pad(list,id,answer,r){
if(!PAD[id]||list.length>=4)return list;
var have={};
list.forEach(function(o){have[o[0]]=1});
var extra=PAD[id](answer).filter(function(c){return c!==answer&&!have[c]});
extra=sh(extra,r);
while(list.length<4&&extra.length)list.push([extra.shift(),'']);
return list;
}
function mk(id){
return function(ctx){
var items=bank(id);
if(items.length===0)throw new Error('PM.skills: no content for '+id);
var rnd=typeof ctx.rnd==='function'?ctx.rnd:Math.random;
var idx=Math.min(items.length-1,Math.floor(rnd()*items.length));
var it=items[idx];
var pairs=pad(it.o.slice(),id,it.a,rnd);
var options=sh(pairs.map(function(o){return{label:o[0],emoji:o[1]||null}}),rnd);
return{key:id+':'+idx,prompt:{text:it.q,emoji:it.p||null},input:'choice',answer:it.a,options:options};
};
}
SKILLS.forEach(function(s){
P.skills.register({id:s.id,subject:'ukr',grade:s.grade,tiers:1,generate:mk(s.id)});
});
})(window.PM);
