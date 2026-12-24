window.PM=window.PM||{};
(function(P){
if(P.skills)return;
var R=Object.create(null),IN={keypad:1,choice:1,tiles:1},SJ={math:1,ukr:1,nature:1,eng:1};
function fail(m){throw new Error('PM.skills: '+m)}
function validate(it){
if(it==null||typeof it!=='object'||Array.isArray(it))fail('generated item must be an object, got '+typeof it);
if(typeof it.key!=='string'||it.key.length===0)fail('item.key must be a non-empty string');
var p=it.prompt;
if(p==null||typeof p!=='object'||Array.isArray(p))fail('item.prompt must be an object');
if(typeof p.text!=='string'||p.text.length===0)fail('item.prompt.text must be a non-empty string');
if(p.emoji!=null&&typeof p.emoji!=='string')fail('item.prompt.emoji must be a string or null');
if(!IN[it.input])fail("item.input must be 'keypad', 'choice' or 'tiles'");
if(it.answer==null)fail('item.answer is required');
if(it.input==='choice'){
var os=it.options,seen=Object.create(null),has=0;
if(!Array.isArray(os)||os.length===0)fail("a 'choice' question needs a non-empty options array");
for(var i=0;i<os.length;i++){
var o=os[i];
if(o==null||typeof o!=='object'||Array.isArray(o))fail('choice options must be {label, emoji?} objects');
if(typeof o.label!=='string'||o.label.length===0)fail('each choice option needs a non-empty string label');
if(seen[o.label])fail('choice options must be unique, duplicate label: '+o.label);
seen[o.label]=1;
if(String(o.label)===String(it.answer))has=1;
}
if(!has)fail('choice options must include the correct answer');
}
return it;
}
function register(s){
if(s==null||typeof s!=='object'||Array.isArray(s))fail('register() needs a skill object');
if(typeof s.id!=='string'||s.id.length===0)fail('skill.id must be a non-empty string');
if(typeof s.generate!=='function')fail('skill "'+s.id+'": generate() must be a function');
if(Object.prototype.hasOwnProperty.call(R,s.id))fail('duplicate skill id: "'+s.id+'"');
if(s.subject!==void 0&&!SJ[s.subject])fail('skill "'+s.id+'": subject must be math|ukr|nature|eng');
if(s.grade!==void 0&&[0,1,2,3].indexOf(s.grade)<0)fail('skill "'+s.id+'": grade must be 0, 1, 2 or 3');
s.tiers=s.tiers||1;
R[s.id]=s;
return s;
}
function get(id){return R[id]}
function list(f){
var out=Object.keys(R).map(function(k){return R[k]});
if(!f)return out;
return out.filter(function(s){
if(f.subject&&s.subject!==f.subject)return false;
if(f.grade!==void 0&&s.grade!==f.grade)return false;
return true;
});
}
function next(ids,ctx){
ids=Array.isArray(ids)?ids.slice():[ids];
var pool=[];
for(var i=0;i<ids.length;i++){
var s=R[ids[i]];
if(!s)fail('next(): unknown skill id "'+ids[i]+'"');
pool.push(s);
}
if(pool.length===0)fail('next(): no skills to pick from');
ctx=ctx||{};
var rnd=typeof ctx.rnd==='function'?ctx.rnd:(typeof P.rnd==='function'?P.rnd:Math.random);
var idx=Math.floor(rnd()*pool.length);
if(idx<0||idx>=pool.length)idx=0;
return validate(pool[idx].generate({rnd:rnd,tier:ctx.tier,profile:ctx.profile}));
}
P.skills={register:register,get:get,list:list,next:next,validate:validate};
})(window.PM);
