export const introKey = "selva:intro";

/**
 * Runs before the first paint, so the site is never seen before its intro. Static, trusted code only.
 * Plays on the homepage once per tab, never with reduced motion or a deep link. `/?intro` always plays it.
 * If the film has not started after five seconds, the site is shown without it.
 */
export const introBootstrap = `try{var d=document.documentElement,q=/[?&]intro\\b/.test(location.search);if(location.pathname==='/'&&!location.hash&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&(q||!sessionStorage.getItem('${introKey}'))){d.classList.add('intro');window.__intro=setTimeout(function(){d.classList.remove('intro')},5000)}}catch(e){}`;
