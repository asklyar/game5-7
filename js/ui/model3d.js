window.PM = window.PM || {};
(function(P){
  var VENDOR="assets/vendor/model-viewer.min.js",DRACO="assets/vendor/draco/";
  var loading=null;
  function useLocalDraco(){
    try{
      var MV=self.ModelViewerElement;
      var cls=MV&&MV.ModelViewerElement;
      if(cls&&"dracoDecoderLocation"in cls)cls.dracoDecoderLocation=DRACO;
    }catch(e){}
  }
  function load(){
    if(typeof document==="undefined"||!document.head)return Promise.reject(new Error("no DOM"));
    if(!loading){
      loading=new Promise(function(resolve,reject){
        var s=document.createElement("script");
        s.addEventListener("load",function(){resolve()});
        s.addEventListener("error",function(){loading=null;reject(new Error("model-viewer script failed to load"))});
        s.src=VENDOR;
        document.head.appendChild(s);
      }).then(function(){useLocalDraco()});
    }
    return loading;
  }
  function autoRotateOn(){
    return!P.settings||P.settings.get("animations")!==false;
  }
  function viewer(dex,name,opts){
    opts=opts||{};
    if(typeof document==="undefined"||!document.createElement)return null;
    var url=(P.data&&P.data.modelUrl)?P.data.modelUrl(dex):"";
    if(!url)return null;
    var v=document.createElement("model-viewer");
    if(!opts.compact){
      v.setAttribute("camera-controls","");
      v.setAttribute("interaction-prompt","none");
    }
    if(autoRotateOn()){
      v.setAttribute("auto-rotate","");
      v.setAttribute("rotation-per-second","24deg");
    }
    v.setAttribute("touch-action","none");
    v.setAttribute("shadow-intensity","1");
    v.setAttribute("exposure","0.8");
    v.setAttribute("alt",P.t("detail.model3d.alt",{name:name||""}));
    if(!opts.deferSrc)v.setAttribute("src",url);
    return v;
  }
  P.model3d={load:load,viewer:viewer,autoRotate:autoRotateOn};
})(window.PM);
