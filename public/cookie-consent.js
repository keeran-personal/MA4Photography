/* No analytics or marketing scripts are currently installed. This records only the visitor's choice. */
(() => {
  if (/^\/admin\/?$/.test(location.pathname)) return;
  const name = 'ma4_cookie_consent_v1';
  const read = () => document.cookie.split(';').map(v => v.trim()).find(v => v.startsWith(name + '='))?.split('=')[1];
  let panel;
  function close() { panel?.remove(); panel = undefined; }
  function save(value) {
    document.cookie = `${name}=${value}; Path=/; Max-Age=15552000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
    close();
    document.dispatchEvent(new CustomEvent('ma4:cookie-consent', {detail: {optional: value === 'accepted'}}));
  }
  function show(focus = false) {
    if (panel) { if (focus) panel.querySelector('button').focus(); return; }
    panel = document.createElement('aside');
    panel.className = 'ma4-cookie-panel';
    panel.setAttribute('aria-labelledby', 'ma4-cookie-title');
    panel.innerHTML = `<h2 id="ma4-cookie-title">Your cookie choices</h2><p>We use essential cookies to remember your preference and protect admin sign-in. Optional analytics and advertising cookies are not currently used.</p><details><summary>Cookie &amp; privacy information</summary><p>Your preference is saved for 180 days. Admin login uses an essential session cookie. Our website uses Google Fonts; booking and contact links open WhatsApp, and social and map links open external services with their own privacy policies. You can change your choice at any time in the footer.</p></details><div class="ma4-cookie-actions"><button type="button" data-choice="essential">Essential only</button><button type="button" data-choice="accepted">Accept optional cookies</button></div>`;
    panel.addEventListener('click', e => { const choice = e.target.closest('[data-choice]')?.dataset.choice; if (choice) { save(choice); if (focus) document.querySelector('[data-cookie-settings]')?.focus(); } });
    document.body.append(panel);
    if (focus) panel.querySelector('button').focus();
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-cookie-settings]')) show(true); });
  if (!['accepted','essential'].includes(read())) show();
})();
