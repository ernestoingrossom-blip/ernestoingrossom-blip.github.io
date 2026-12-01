(() => {
  'use strict';
  const names={midnight:'Midnight Atlas',ivory:'Ivory Ledger',arcade:'Arcade 1987',glass:'Prismatic Glass',graphite:'Graphite Studio'};
  const choices=[...document.querySelectorAll('[data-theme-choice]')];
  const links=[...document.querySelectorAll('[data-route-link]')];
  const routes=[...document.querySelectorAll('[data-page]')];
  let saved='midnight';
  try { saved=localStorage.getItem('puzzle-panic-style') || 'midnight'; } catch (_e) {}
  const setTheme=name=>{
    if(!names[name])return;
    document.body.dataset.theme=name;
    document.querySelector('#activeThemeLabel').textContent=names[name];
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===name)));
    try {localStorage.setItem('puzzle-panic-style',name);} catch (_e) {}
  };
  const renderRoute=()=>{
    const requested=location.hash.replace(/^#\/?/,'').toLowerCase();
    const name=['home','play','mathematics'].includes(requested)?requested:'home';
    routes.forEach(page=>{
      const active=page.dataset.page===name;
      page.hidden=!active;
      page.setAttribute('aria-hidden',String(!active));
    });
    links.forEach(link=>{
      const active=link.dataset.routeLink===name;
      if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
    });
    document.title= name==='home'?'Puzzle Panic — Choose Your Style':name==='play'?'Puzzle Panic — Play 8×8':'Puzzle Panic — Mathematics';
    window.scrollTo(0,0);
  };
  choices.forEach(b=>b.addEventListener('click',()=>setTheme(b.dataset.themeChoice)));
  window.addEventListener('hashchange',renderRoute);
  setTheme(saved);
  renderRoute();
  window.PuzzlePanicThemeTest={setTheme,getTheme:()=>document.body.dataset.theme};
  window.PuzzlePanicNavTest={getPage:()=>[...routes].find(p=>!p.hidden)?.dataset.page};
})();
