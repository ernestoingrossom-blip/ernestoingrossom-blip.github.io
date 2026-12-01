(() => {
  'use strict';
  const mathPage = document.querySelector('[data-page="mathematics"]');
  let ready = false, typesetDone = false, rendering = false;
  function typesetWhenVisible() {
    if (!mathPage || mathPage.hidden || rendering || typesetDone) return;
    if (!window.MathJax || !MathJax.startup || !MathJax.startup.promise) return;
    rendering = true;
    MathJax.startup.promise.then(() => MathJax.typesetPromise([mathPage]))
      .then(() => { typesetDone = true; })
      .catch(err => { console.error('TeX rendering failed:',err); })
      .finally(() => { rendering = false; });
  }
  window.PuzzleMathTypeset = function(element) {
    if(!mathPage || mathPage.hidden || !typesetDone || !window.MathJax || !MathJax.typesetPromise)return;
    MathJax.typesetPromise([element]).catch(err=>console.error('TeX update failed:',err));
  };
  window.addEventListener('hashchange', () => {
    /* The routing handler runs first and unhides Mathematics. */
    typesetWhenVisible();
  });
  if (window.MathJax && MathJax.startup && MathJax.startup.promise) {
    MathJax.startup.promise.then(() => typesetWhenVisible());
  }
  typesetWhenVisible();
  window.PuzzlePanicTeXTest = {getTypeset:()=>typesetDone, getEngine:()=>window.MathJax?.version || null};
})();
