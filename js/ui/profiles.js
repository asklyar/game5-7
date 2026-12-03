/* ============ PROFILES UI (E04) ============
   Start screen ("who plays"), the new-kid form and the menu switcher.
   Kid names are written with textContent only (never innerHTML). */
(function(){
  var P = window.PM;
  if (!P || !P.profiles) return;

  var chosenAvatar = null;
  var chosenGrade = null;

  function $(id){ return document.getElementById(id); }

  function enterMenu(){
    onProfileChanged();
    updateSwitchButton();
    show("menu");
  }

  function choose(id){
    P.profiles.setActive(id);
    enterMenu();
  }

  function renderCards(){
    var box = $("profileCards");
    box.innerHTML = "";
    var list = P.profiles.list();
    list.forEach(function(kid){
      var b = document.createElement("button");
      b.type = "button";
      b.className = "kid-card";
      b.setAttribute("data-testid", "kid-card");
      b.setAttribute("data-profile-id", kid.id);
      var av = document.createElement("span");
      av.className = "kid-avatar";
      av.textContent = kid.avatar;
      var nm = document.createElement("span");
      nm.className = "kid-name";
      nm.textContent = kid.name;
      b.appendChild(av);
      b.appendChild(nm);
      b.onclick = function(){ choose(kid.id); };
      box.appendChild(b);
    });
    $("profileAddRow").hidden = list.length >= P.profiles.MAX;
    $("profileFull").hidden = list.length < P.profiles.MAX;
    $("profileBackRow").hidden = !P.profiles.activeId();
  }

  function showPicker(){
    $("profileForm").hidden = true;
    $("profileCards").hidden = false;
    renderCards();
    show("profiles");
  }

  function setPressed(buttons, value){
    buttons.forEach(function(b){
      var on = b.getAttribute("data-value") === String(value);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.classList.toggle("selected", on);
    });
  }

  function setError(key){
    $("profileError").textContent = key ? P.t(key) : "";
  }

  function showForm(){
    chosenAvatar = P.profiles.AVATARS[0];
    chosenGrade = null;
    $("profileName").value = "";
    setPressed(avatarButtons(), chosenAvatar);
    setPressed(gradeButtons(), "");
    setError("");
    $("profileCards").hidden = true;
    $("profileAddRow").hidden = true;
    $("profileFull").hidden = true;
    $("profileBackRow").hidden = true;
    $("profileForm").hidden = false;
    show("profiles");
  }

  function avatarButtons(){
    return Array.prototype.slice.call($("profileAvatars").querySelectorAll("button"));
  }
  function gradeButtons(){
    return Array.prototype.slice.call($("profileGradeRow").querySelectorAll("button"));
  }

  function buildAvatarGrid(){
    var grid = $("profileAvatars");
    P.profiles.AVATARS.forEach(function(emoji){
      var b = document.createElement("button");
      b.type = "button";
      b.className = "avatar-btn";
      b.setAttribute("data-value", emoji);
      b.textContent = emoji;
      b.onclick = function(){
        chosenAvatar = emoji;
        setPressed(avatarButtons(), emoji);
      };
      grid.appendChild(b);
    });
  }

  function saveNewKid(){
    var name = P.profiles.sanitizeName($("profileName").value);
    if (!name){ setError("profiles.nameError"); return; }
    if (chosenGrade !== 0 && chosenGrade !== 2){ setError("profiles.gradeError"); return; }
    var res = P.profiles.create({ name: name, avatar: chosenAvatar, grade: chosenGrade });
    if (res.ok){ enterMenu(); return; }
    if (res.reason === "full"){ showPicker(); return; }
    setError(res.reason === "name" ? "profiles.nameError" : "profiles.gradeError");
  }

  function updateSwitchButton(){
    var btn = $("profileSwitch");
    var kid = P.profiles.active();
    btn.hidden = !kid;
    if (kid){
      // U01: avatar + name; the aria-label says that a tap switches the player.
      $("whoAvatar").textContent = kid.avatar;
      $("whoName").textContent = kid.name;
      btn.setAttribute("aria-label", P.t("profiles.switch", { name: kid.name }));
    }
  }

  function wire(){
    buildAvatarGrid();
    $("profileName").placeholder = P.t("profiles.namePlaceholder");
    $("profileName").setAttribute("maxlength", String(P.profiles.NAME_MAX));
    $("profileAdd").onclick = showForm;
    $("profileSave").onclick = saveNewKid;
    $("profileCancel").onclick = showPicker;
    $("profileBack").onclick = enterMenu;
    $("profileSwitch").onclick = showPicker;
    $("profileGrade0").onclick = function(){ chosenGrade = 0; setPressed(gradeButtons(), 0); setError(""); };
    $("profileGrade2").onclick = function(){ chosenGrade = 2; setPressed(gradeButtons(), 2); setError(""); };
    $("profileGrade0").setAttribute("data-value", "0");
    $("profileGrade2").setAttribute("data-value", "2");
  }

  // Start-up routing: no kid -> create one; one kid -> straight to the menu;
  // several kids -> the start-screen picker.
  function boot(){
    P.profiles.migrate({ g0: P.t("profiles.legacy0"), g2: P.t("profiles.legacy2") });
    wire();
    var list = P.profiles.list();
    if (list.length === 0){ showForm(); return; }
    if (list.length === 1){
      P.profiles.setActive(list[0].id);
      enterMenu();
      return;
    }
    showPicker();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
