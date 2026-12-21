(() => {
  'use strict';
  const expectedHash = '62676d1df582cb492bf9a19987b742e852f61c514848eca970576e65dcf77ba9';
  const caseId = 'livro-vivo-poder-total-2026-12-20';
  const dates = ['2025-12-10','2026-12-20','2026-12-20','2025-12-10 / 2026-12-20','2026-12-20','2025-12-10','2025-12-10','2025-12-10','2026-12-20'];
  const byId = id => document.getElementById(id);
  const editor = byId('source-editor');
  const output = byId('book-render');
  const status = byId('status');
  const layersNav = byId('layers');
  let original = '';
  let currentLayer = 'all';
  let sourceHash = expectedHash;

  const digest = async value => {
    const bytes = new TextEncoder().encode(value);
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(hash)].map(n => n.toString(16).padStart(2, '0')).join('');
  };
  const storageRead = key => {
    try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; }
    catch { return []; }
  };
  const storageAppend = (key, value) => {
    const list = storageRead(key);
    list.push(value);
    localStorage.setItem(key, JSON.stringify(list));
    return list.length;
  };
  const notice = message => { status.textContent = message; };
  const appendEvent = async (action, payload, layers) => {
    try {
      const key = 'kobllux.livro-vivo.events.v1';
      const entries = storageRead(key);
      const payloadSha256 = await digest(JSON.stringify(payload));
      if (entries.some(entry => entry.action === action && entry.payload_sha256 === payloadSha256)) return false;
      const event = { schema: 'kobllux.livro-vivo.event.v1', id: crypto.randomUUID(), case_id: caseId, window_id: 'livro-vivo', action, occurred_at: new Date().toISOString(), parent_sha256: entries.at(-1)?.sha256 || null, source_sha256: sourceHash, layers, payload_sha256: payloadSha256 };
      event.sha256 = await digest(JSON.stringify(event));
      storageAppend(key, event);
      return true;
    } catch (error) { notice(`Ação concluída; histórico local indisponível: ${error.message}`); return false; }
  };
  const addInline = (element, text) => {
    const expression = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g;
    let start = 0;
    for (const match of text.matchAll(expression)) {
      element.append(document.createTextNode(text.slice(start, match.index)));
      const child = document.createElement(match[2] ? 'strong' : match[3] ? 'em' : 'code');
      child.textContent = match[2] || match[3] || match[4];
      element.append(child);
      start = match.index + match[0].length;
    }
    element.append(document.createTextNode(text.slice(start)));
  };
  const isSpecial = line => /^(#{1,4} |---\s*$|\||> |[-*] |\d+\. |::|\[\[btn:)/.test(line);
  const renderBlocks = (text, target) => {
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length;) {
      const line = lines[i].trim();
      if (!line) { i++; continue; }
      if (/^---\s*$/.test(line)) { target.append(document.createElement('hr')); i++; continue; }
      if (line.startsWith('|')) {
        const wrap = document.createElement('div'); wrap.className = 'table-wrap';
        const table = document.createElement('table'); let rowNo = 0;
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          const rowText = lines[i++].trim();
          if (/^\|[\s\-:|]+\|$/.test(rowText)) continue;
          const row = document.createElement('tr');
          for (const cellText of rowText.replace(/^\||\|$/g, '').split('|')) {
            const cell = document.createElement(rowNo ? 'td' : 'th'); addInline(cell, cellText.trim()); row.append(cell);
          }
          table.append(row); rowNo++;
        }
        wrap.append(table); target.append(wrap); continue;
      }
      const heading = line.match(/^(#{1,4})\s+(.+)$/);
      if (heading) { const element = document.createElement('h' + heading[1].length); addInline(element, heading[2]); target.append(element); i++; continue; }
      const marker = line.match(/^\[\[btn:([^|]+)\|([^]]+)\]\]/);
      if (marker) { const element = document.createElement('span'); element.className = 'marker'; element.textContent = marker[2] + ' · ação local disponível acima'; target.append(element); i++; continue; }
      if (line.startsWith('::')) { const element = document.createElement('div'); element.className = 'callout' + (line.startsWith('::success') ? ' success' : ''); addInline(element, line.replace(/^::\w+\s*/, '')); target.append(element); i++; continue; }
      if (line.startsWith('> ')) { const element = document.createElement('blockquote'); addInline(element, line.slice(2)); target.append(element); i++; continue; }
      const bullet = line.match(/^([-*] |\d+\. )(.+)$/);
      if (bullet) { const element = document.createElement('p'); element.className = 'bullet'; addInline(element, (bullet[1] === '- ' || bullet[1] === '* ' ? '• ' : bullet[1]) + bullet[2]); target.append(element); i++; continue; }
      const paragraph = [line]; i++;
      while (i < lines.length && lines[i].trim() && !isSpecial(lines[i].trim())) paragraph.push(lines[i++].trim());
      const element = document.createElement('p'); addInline(element, paragraph.join(' ')); target.append(element);
    }
  };
  const sections = text => {
    const chunks = text.split(/^# CAMADA (\d+)\s*$/m);
    const result = [];
    for (let i = 1; i < chunks.length; i += 2) result.push({ number: Number(chunks[i]), body: '# CAMADA ' + chunks[i] + '\n' + chunks[i + 1] });
    return { intro: chunks[0], layers: result };
  };
  const render = () => {
    const parsed = sections(editor.value);
    output.replaceChildren(); layersNav.replaceChildren();
    const all = document.createElement('button'); all.type = 'button'; all.textContent = 'Todas'; all.setAttribute('aria-current', String(currentLayer === 'all')); all.addEventListener('click', () => { currentLayer = 'all'; render(); }); layersNav.append(all);
    for (const layer of parsed.layers) {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = String(layer.number); button.title = `Camada ${layer.number}`; button.setAttribute('aria-current', String(currentLayer === layer.number)); button.addEventListener('click', () => { currentLayer = layer.number; render(); }); layersNav.append(button);
    }
    if (currentLayer === 'all') renderBlocks(parsed.intro, output);
    const selected = currentLayer === 'all' ? parsed.layers : parsed.layers.filter(layer => layer.number === currentLayer);
    for (const layer of selected) {
      const section = document.createElement('section'); section.dataset.layerId = String(layer.number);
      const date = document.createElement('p'); date.className = 'layer-date'; date.textContent = `Data declarada · ${dates[layer.number - 1] || 'não identificada'}`; section.append(date);
      renderBlocks(layer.body, section); output.append(section);
    }
    byId('layer-count').textContent = `${selected.length} / ${parsed.layers.length}`;
  };
  const updateVersions = () => { byId('version-count').textContent = `Histórico local: ${storageRead('kobllux.livro-vivo.versions.v1').length} versões`;
  };
  const mapZpr = () => {
    const fields = [['Espaço_id','espaco-id'],['Tempo_id','tempo-id'],['Estado_id','estado-id']];
    const values = Object.fromEntries(fields.map(([key, id]) => [key, byId(id).value.trim() || 'Branco ativo']));
    values.status = byId('zpr-status').value;
    byId('zpr-output').textContent = Object.entries(values).map(([key, value]) => `${key}: ${value}`).join('\n') + '\n\nFonte da ação: camada 5. A escolha e a interpretação são suas.';
    return values;
  };
  async function boot() {
    try {
      const response = await fetch('./book.md', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      original = await response.text(); sourceHash = await digest(original);
      if (sourceHash !== expectedHash) throw new Error('o hash da fonte não corresponde ao livro recebido');
      editor.value = original;
      byId('source-hash').textContent = sourceHash.slice(0, 16) + '…'; byId('source-hash').title = sourceHash;
      render(); updateVersions();
      notice('Nove camadas carregadas da fonte verificada. As ações desta página são locais; não há geração remota de IA.');
    } catch (error) { notice(`Não foi possível carregar o Livro Vivo: ${error.message}`); return; }
    editor.addEventListener('input', render);
    byId('action-magia').addEventListener('click', async () => { currentLayer = 2; render(); notice('Magia: exibindo os pilares já escritos na camada 2. O item 6 da Síntese Fractal continua intencionalmente ausente.'); await appendEvent('magia', { layer: 2 }, [2]); });
    byId('action-poder').addEventListener('click', async () => { currentLayer = 'all'; render(); notice('Poder Total: nove camadas reunidas na leitura; o Markdown fonte permanece em KODUX.'); await appendEvent('poder-total', { layers: 9 }, [1,2,3,4,5,6,7,8,9]); });
    byId('action-grito').addEventListener('click', async () => { byId('zpr').hidden = false; byId('zpr').scrollIntoView({ behavior: 'smooth', block: 'start' }); notice('Grito de Ajuda: mapa ZPR opcional aberto. Os campos ficam neste navegador até você escolher guardá-los.'); await appendEvent('grito-aberto', { layer: 5 }, [5]); });
    byId('action-download').addEventListener('click', async () => { const blob = new Blob([editor.value], { type: 'text/markdown;charset=utf-8' }); const link = document.createElement('a'); const url = URL.createObjectURL(blob); link.href = url; link.download = 'KOBLLUX-Livro-Vivo.md'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); notice('Markdown baixado com o texto atual do KODUX.'); await appendEvent('download-markdown', { sha256: await digest(editor.value) }, [1,2,3,4,5,6,7,8,9]); });
    byId('save-version').addEventListener('click', async () => { const text = editor.value; const hash = await digest(text); const key = 'kobllux.livro-vivo.versions.v1'; const versions = storageRead(key); if (versions.some(version => version.sha256 === hash) || hash === sourceHash) { notice('Esta versão já está registrada pela origem ou no histórico local.'); return; } try { storageAppend(key, { id: crypto.randomUUID(), sha256: hash, parent_sha256: versions.at(-1)?.sha256 || sourceHash, occurred_at: new Date().toISOString(), text }); updateVersions(); notice('Nova versão acrescentada ao histórico local. A fonte original permanece preservada.'); await appendEvent('versao-guardada', { sha256: hash }, [1,2,3,4,5,6,7,8,9]); } catch (error) { notice(`Não foi possível guardar a versão: ${error.message}`); } });
    byId('restore-source').addEventListener('click', async () => { editor.value = original; currentLayer = 'all'; render(); notice('A fonte original voltou ao editor. O histórico de versões foi preservado.'); await appendEvent('fonte-restaurada', { sha256: sourceHash }, [1,2,3,4,5,6,7,8,9]); });
    byId('zpr-map').addEventListener('click', () => { mapZpr(); notice('Mapa ZPR apresentado apenas nesta página.'); });
    byId('zpr-save').addEventListener('click', async () => { const values = mapZpr(); const key = 'kobllux.livro-vivo.zpr.v1'; try { const hash = await digest(JSON.stringify(values)); if (storageRead(key).some(entry => entry.sha256 === hash)) { notice('Este mapa já consta no histórico local.'); return; } storageAppend(key, { id: crypto.randomUUID(), sha256: hash, occurred_at: new Date().toISOString(), source_sha256: sourceHash, values }); await appendEvent('zpr-guardado', { sha256: hash }, [5]); notice('Mapa ZPR acrescentado ao histórico local deste navegador.'); } catch (error) { notice(`Não foi possível guardar o mapa: ${error.message}`); } });
  }
  boot();
})();
