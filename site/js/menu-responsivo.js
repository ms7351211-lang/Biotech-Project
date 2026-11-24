/* Menu compartilhado. Não interfere nos scripts dos questionários e progresso. */
(function () {
  function init() {
    var nav = document.getElementById('navbar');
    if (!nav) return;
    var toggle = nav.querySelector('.nav-mobile-toggle');
    var links = nav.querySelector('.nav-links');
    if (!toggle || !links) return;
    function close() { nav.classList.remove('menu-open'); toggle.setAttribute('aria-expanded','false'); toggle.setAttribute('aria-label','Abrir menu'); }
    toggle.addEventListener('click', function(e) { e.stopPropagation(); var open = nav.classList.toggle('menu-open'); toggle.setAttribute('aria-expanded',String(open)); toggle.setAttribute('aria-label',open ? 'Fechar menu':'Abrir menu'); });
    links.addEventListener('click', function(e) { if (e.target.closest('a')) close(); });
    document.addEventListener('click', function(e) { if (!nav.contains(e.target)) close(); });
    document.addEventListener('keydown', function(e) { if (e.key === 'Escape') close(); });
    window.addEventListener('resize', function() { if (window.innerWidth > 800) close(); });
    // Only provide profile behavior on pages that do not already attach it.
    var page=location.pathname.split('/').pop().toLowerCase();
    if (['index.html','apostila.html','leitura-academica.html','morfologia-humana.html','producao-cientifica.html','raciocinio-cientifico.html','bioinformatica.html','biotecnologia-vegetal.html','etica-biotecnologia.html','bioetica-direitos-humanos.html'].indexOf(page)!==-1) {
      var profile=nav.querySelector('#userProfile'), trigger=nav.querySelector('#userTrigger');
      if (profile && trigger) {
        trigger.addEventListener('click', function(e) { e.stopPropagation(); profile.classList.toggle('open'); });
        document.addEventListener('click',function(e) { if (!profile.contains(e.target)) profile.classList.remove('open'); });
        try {
          var data=JSON.parse(localStorage.getItem('userLoggedIn') || 'null');
          if(data) {
            var name=data.name||'Usuário', email=data.email||'';
            var fields={userTriggerName:name,userCardName:name,userCardEmail:email,userAvatar:name.charAt(0).toUpperCase(),userCardAvatar:name.charAt(0).toUpperCase(),userCardCourse:data.course||'Biotecnologia',userCardId:data.id||'—',userCardSince:data.since||'2026'};
            Object.keys(fields).forEach(function(id){var el=nav.querySelector('#'+id);if(el)el.textContent=fields[id];});
          }
        }catch(e){}
        var logout=nav.querySelector('#logoutBtn');
        // O logout é controlado pelo bootstrap Firebase, inclusive em blog e turmas.
      }
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
