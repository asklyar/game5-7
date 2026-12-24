(function(P){
if(!P||!P.skills)return;
var SKILLS=[
{id:'nat0.animals',grade:0},
{id:'nat0.seasons',grade:0},
{id:'nat0.fruitveg',grade:0},
{id:'nat0.body',grade:0},
{id:'nat2.animalgroups',grade:2},
{id:'nat2.plants',grade:2},
{id:'nat2.foodchain',grade:2},
{id:'nat2.water',grade:2},
{id:'nat2.calendar',grade:2},
{id:'nat2.ukraine',grade:2},
{id:'nat2.safety',grade:2},
{id:'nat1.seasons',grade:1},
{id:'nat1.plants',grade:1},
{id:'nat1.animals',grade:1},
{id:'nat1.safety',grade:1},
{id:'nat3.communities',grade:3},
{id:'nat3.air',grade:3},
{id:'nat3.protect',grade:3}
];
function bank(id){return(P.data&&P.data.nature&&P.data.nature[id])||[]}
function sh(a,r){
for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}
return a;
}
function mk(id){
return function(ctx){
var items=bank(id);
if(items.length===0)throw new Error('PM.skills: no content for '+id);
var rnd=typeof ctx.rnd==='function'?ctx.rnd:Math.random;
var idx=Math.min(items.length-1,Math.floor(rnd()*items.length));
var it=items[idx];
var options=sh(it.o.map(function(o){return{label:o[0],emoji:o[1]||null}}),rnd);
return{key:id+':'+idx,prompt:{text:it.q,emoji:null},input:'choice',answer:it.a,options:options};
};
}
SKILLS.forEach(function(s){
P.skills.register({id:s.id,subject:'nature',grade:s.grade,tiers:1,generate:mk(s.id)});
});
})(window.PM);
