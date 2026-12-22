(() => {
  'use strict';
  if (window.KOBLivroVivoBridge) return;
  const sourceHash = '62676d1df582cb492bf9a19987b742e852f61c514848eca970576e65dcf77ba9';
  const bookUrl = '../07-portal/livro-vivo/';
  const bookFile = bookUrl + 'book.md';
  const header = document.querySelector('#tl2-header .tl2-actions');
  if (!header) return;
  const openButton = document.createElement('button');
  openButton.type = 'button';
  openButton.id = 'kob-livro-vivo-open';
  openButton.title = 'Abrir Cérebro Oráculo · Livro Vivo';
  openButton.setAttribute('aria-haspopup', 'dialog');
  openButton.setAttribute('aria-controls', 'kob-livro-vivo-dialog');
  openButton.textContent = '◈ Livro Vivo';
  header.append(openButton);

  const dialog = document.createElement('dialog');
  dialog.id = 'kob-livro-vivo-dialog';
  dialog.setAttribute('aria-label', 'Cérebro Oráculo · Livro Vivo');
  const frame = document.createElement('div'); frame.className = 'kob-livro-frame';
  const head = document.createElement('div'); head.className = 'kob-livro-head';
  const title = document.createElement('strong'); title.textContent = '◈ Cérebro Oráculo · Livro Vivo';
  const closeButton = document.createElement('button'); closeButton.type = 'button'; closeButton.textContent = 'Fechar'; closeButton.setAttribute('aria-label', 'Fechar Livro Vivo');
  head.append(title, closeButton);
  const iframe = document.createElement('iframe'); iframe.src = bookUrl; iframe.title = 'Livro Vivo · KODUX e BLLUE'; iframe.loading = 'lazy'; iframe.referrerPolicy = 'same-origin';
  const foot = document.createElement('div'); foot.className = 'kob-livro-foot';
  const message = document.createElement('p'); message.className = 'kob-livro-status'; message.setAttribute('role', 'status'); message.textContent = 'A fonte só entra no Tabelista quando você escolher carregar.';
  const loadButton = document.createElement('button'); loadButton.type = 'button'; loadButton.id = 'kob-livro-vivo-load'; loadButton.textContent = 'Carregar no Tabelista';
  foot.append(message, loadButton); frame.append(head, iframe, foot); dialog.append(frame); document.body.append(dialog);

  const hashText = async value => {
    const bytes = new TextEncoder().encode(value);
    const result = await crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(result)].map(n => n.toString(16).padStart(2, '0')).join('');
  };
  const appendReceipt = async () => {
    try {
      const event = { schema: 'kobllux.livro-vivo.import.v1', action: 'load-into-tabelista', case_id: 'livro-vivo-poder-total-2026-12-20', window_id: '78tl', source_sha256: sourceHash, occurred_at: new Date().toISOString() };
      event.sha256 = await hashText(JSON.stringify(event));
      const key = 'infodose::v3::livro-vivo::event::' + event.sha256;
      if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(event));
    } catch (error) { console.warn('[Livro Vivo] recibo local indisponível', error); }
  };
  const open = () => { if (dialog.open) return; if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', ''); };
  const close = () => { if (!dialog.open) return; if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open'); };
  const load = async () => {
    loadButton.disabled = true;
    message.textContent = 'Conferindo o Markdown de origem…';
    try {
      const response = await fetch(bookFile, { cache: 'no-store' });
      if (!response.ok) throw new Error('fonte indisponível (' + response.status + ')');
      const markdown = await response.text();
      if (await hashText(markdown) !== sourceHash) throw new Error('hash da fonte diferente do arquivo recebido');
      const input = document.getElementById('srcText');
      if (!input || typeof window.autoBuildNested !== 'function') throw new Error('editor aninhado indisponível');
      input.value = markdown;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      window.autoBuildNested(markdown);
      window.KOBActive?.set('Livro Vivo · Poder Total', markdown);
      await appendReceipt();
      close();
      if (typeof window.toast === 'function') window.toast('Livro Vivo carregado no Tabelista');
    } catch (error) { message.textContent = 'Não foi possível carregar: ' + error.message; }
    finally { loadButton.disabled = false; }
  };
  openButton.addEventListener('click', open);
  closeButton.addEventListener('click', close);
  dialog.addEventListener('close', () => openButton.focus());
  loadButton.addEventListener('click', load);
  window.KOBLivroVivoBridge = { open, close, load, sourceHash };
})();
