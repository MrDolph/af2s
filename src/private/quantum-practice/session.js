/* Recheck the instructor session before revealing restored tabs or a cached page. */
(function () {
  'use strict';
  const root = document.documentElement;
  let checking = false;
  function hide() { root.setAttribute('data-auth-pending', ''); }
  async function check() {
    hide();
    if (checking) return;
    checking = true;
    try {
      const response = await fetch('/quantum-practice-lab/session.json', {
        credentials: 'same-origin', cache: 'no-store', redirect: 'error',
      });
      if (!response.ok || (await response.json()).authenticated !== true) throw Error('Sign in required');
      if (document.visibilityState !== 'hidden') root.removeAttribute('data-auth-pending');
    } catch {
      window.location.replace('/minitab/admin/login');
    } finally { checking = false; }
  }
  window.addEventListener('pagehide', hide);
  window.addEventListener('pageshow', check);
  window.addEventListener('focus', check);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' ? hide() : check());
  setInterval(() => { if (document.visibilityState !== 'hidden') check(); }, 30000);
  check();
})();
