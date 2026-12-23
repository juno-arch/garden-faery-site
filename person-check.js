// The "I am a person" box for this site's message forms (Dec 22 2026). A form asks for it with data-wf-check.
// Our own server says whether the box is on, and the box comes from there in a small frame. When the check is switched
// off, or the server can't be reached, the form works as it always did.
(function () {
  var BASE = 'https://bookings.gardenfaery.love', URL_ = BASE + '/api/webfaery/contact/garden-faery';
  var list = [];
  function find(form) { for (var i = 0; i < list.length; i++) if (list[i].form === form) return list[i]; return null; }
  function box(s) {
    if (s.frame) return;
    var f = document.createElement('iframe');
    f.title = 'Check that you are a person';
    f.src = URL_ + '/check?o=' + encodeURIComponent(location.origin);
    f.style.cssText = 'border:0;width:300px;max-width:100%;height:65px;display:block;margin:4px auto 12px;background:transparent';
    s.frame = f;
    var b = s.form.querySelector('button[type=submit]');
    b.parentNode.insertBefore(f, b);
  }
  function load(s) {
    return fetch(URL_ + '/token').then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ok) { s.t = d.t; if (d.turnstile) box(s); }
    }).catch(function () {});
  }
  window.wfPerson = {
    // what to send along with the message, or null while the box still needs a tick
    proof: function (form) {
      var s = find(form);
      if (!s) return {};
      if (s.frame && !s.pass) return null;
      var out = { t: s.t };
      if (s.pass) out['cf-turnstile-response'] = s.pass;
      return out;
    },
    // a pass works once: a fresh box after every send
    again: function (form) {
      var s = find(form);
      if (!s) return;
      s.pass = '';
      load(s);
      if (s.frame && s.frame.contentWindow) s.frame.contentWindow.postMessage({ wfTurnstile: 'reset' }, BASE);
    }
  };
  window.addEventListener('message', function (ev) {
    if (ev.origin !== BASE || !ev.data || ev.data.wfTurnstile !== 1) return;
    list.forEach(function (s) {
      if (s.frame && ev.source === s.frame.contentWindow) s.pass = typeof ev.data.token === 'string' ? ev.data.token : '';
    });
  });
  function start() {
    Array.prototype.forEach.call(document.querySelectorAll('form[data-wf-check]'), function (form) {
      var s = { form: form, t: '', pass: '', frame: null };
      list.push(s);
      load(s);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
