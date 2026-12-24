window.PM = window.PM || {};
(function(P){
  var CONTAINER_IDS=["caughtStripMenu"];
  var COUNT_IDS=["stripCountMenu"];
  var SHOW_MAX=5;
  function has(obj,key){return Object.prototype.hasOwnProperty.call(obj,key)}
  function cmpId(a,b){
    if(a.length!==b.length)return a.length-b.length;
    return a<b?-1:(a>b?1:0);
  }
  function orderIds(collection,catalog,order){
    var byId={};
    (catalog||[]).forEach(function(p){byId[p.id]=p});
    var coll=(collection&&typeof collection==="object")?collection:{};
    function isCaught(id){
      if(!has(byId,id)||!has(coll,id))return false;
      var cur=coll[id];
      return typeof cur==="number"&&isFinite(cur)&&cur>=0&&
        cur<byId[id].stages.length&&Math.floor(cur)===cur;
    }
    var out=[];
    var seen={};
    function take(id){
      if(seen[id]||!isCaught(id))return;
      seen[id]=true;
      out.push(id);
    }
    (Array.isArray(order)?order:[]).forEach(function(id){
      if(typeof id==="string")take(id);
    });
    Object.keys(coll).sort(cmpId).forEach(take);
    return out;
  }
  function model(collection,catalog,order){
    var byId={};
    (catalog||[]).forEach(function(p){byId[p.id]=p});
    return orderIds(collection,catalog,order).slice(-SHOW_MAX).map(function(id){
      var p=byId[id];
      var st=p.stages[collection[id]];
      return {id:id,name:st.name,dex:st.dex,emoji:st.emoji||p.emoji||"⭐"};
    });
  }
  function modelUrl(dex){
    return (P.data&&P.data.modelUrl)?P.data.modelUrl(dex):"";
  }
  function whenPainted(fn){
    if(typeof requestAnimationFrame==="function"){
      requestAnimationFrame(function(){requestAnimationFrame(fn)});
    }else{
      setTimeout(fn,0);
    }
  }
  function makeIcon(item,isNew){
    var wrap=document.createElement("button");
    wrap.type="button";
    wrap.className="strip-icon"+(isNew?" strip-new":"");
    wrap.setAttribute("aria-label",item.name);
    wrap.setAttribute("data-pokemon-id",item.id);
    wrap.setAttribute("data-action","open-poke");
    wrap.setAttribute("data-arg",item.id);
    var emoji=document.createElement("span");
    emoji.className="strip-emoji";
    emoji.textContent=item.emoji;
    emoji.setAttribute("aria-hidden","true");
    var url=modelUrl(item.dex);
    var viewer=(url&&P.model3d&&P.model3d.viewer)
      ?P.model3d.viewer(item.dex,item.name,{deferSrc:true,compact:true})
      :null;
    if(!viewer){
      wrap.appendChild(emoji);
      return wrap;
    }
    wrap.appendChild(viewer);
    wrap.appendChild(emoji);
    viewer.addEventListener("load",function(){
      emoji.style.display="none";
    });
    whenPainted(function(){
      P.model3d.load().then(function(){
        viewer.setAttribute("src",url);
      },function(){});
    });
    return wrap;
  }
  function render(items,opts){
    var newId=opts&&opts.newId;
    var total=opts&&typeof opts.total==="number"?opts.total:null;
    if(total!==null){
      var opened=items?items.length:0;
      var text=P.t("strip.count",{opened:opened,total:total,left:Math.max(0,total-opened)});
      COUNT_IDS.forEach(function(id){
        var el=document.getElementById(id);
        if(el)el.textContent=text;
      });
    }
    CONTAINER_IDS.forEach(function(cid){
      var el=document.getElementById(cid);
      if(!el)return;
      el.setAttribute("aria-label",P.t("strip.label"));
      el.innerHTML="";
      if(!items||items.length===0){
        var empty=document.createElement("p");
        empty.className="strip-empty";
        empty.textContent=P.t("strip.empty");
        el.appendChild(empty);
      }else{
        items.forEach(function(item){
          el.appendChild(makeIcon(item,item.id===newId));
        });
      }
    });
  }
  P.strip={
    orderIds:orderIds,
    model:model,
    render:render
  };
})(window.PM);
