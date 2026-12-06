(() => {
  const app = document.getElementById('app');
  const KEY = 'pjr-registros-v1';
  let cfg = {}, conteudo = {};

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmtData = d => { try { return new Date(d + 'T12:00:00').toLocaleDateString('pt-BR'); } catch { return d || ''; } };
  const lerRegistros = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const salvarRegistros = r => localStorage.setItem(KEY, JSON.stringify(r));

  async function carregar() {
    const [c, k] = await Promise.all([
      fetch('data/config.json').then(r => r.json()),
      fetch('data/conteudo.json').then(r => r.json())
    ]);
    cfg = c; conteudo = k;
    document.getElementById('nomeParoquia').textContent = cfg.paroquia;
    document.getElementById('rodape').textContent = `${cfg.igreja} · ${cfg.paroquia} · ${cfg.endereco}`;
  }

  const views = {
    inicio() {
      const hor = (conteudo.horarios || []).map(h => `<tr><td><b>${esc(h.dia)}</b></td><td>${esc(h.hora)}</td></tr>`).join('');
      return `<h2 class="sec">Avisos paroquiais</h2>` +
        (conteudo.avisos || []).map(a => `<article class="card"><h3>${esc(a.titulo)}</h3><div class="data">${fmtData(a.data)}</div><p>${esc(a.texto)}</p></article>`).join('') +
        (hor ? `<div class="card"><h3>Horários</h3><table>${hor}</table></div>` : '') +
        `<p class="data">Atualizado em ${fmtData(conteudo.atualizadoEm)}</p>`;
    },
    liturgia() {
      const l = conteudo.liturgia || { itens: [] };
      return `<h2 class="sec">${esc(l.titulo)}</h2>` +
        l.itens.map(i => `<div class="card"><div class="rotulo">${esc(i.rotulo)}</div><p>${esc(i.texto)}</p></div>`).join('');
    },
    cantos() {
      return `<h2 class="sec">Cantos</h2>` +
        (conteudo.cantos || []).map(c => `<details class="card"><summary><b>${esc(c.titulo)}</b></summary><pre class="letra">${esc(c.letra)}</pre></details>`).join('');
    },
    intencao() { return formulario('intencao'); },
    dizimo() { return formulario('dizimo'); },
    secretaria() {
      const regs = lerRegistros();
      const linhas = regs.map((r, i) => `<tr><td>${new Date(r.criadoEm).toLocaleString('pt-BR')}</td><td>${r.tipo === 'dizimo' ? 'Dízimo' : 'Intenção'}</td><td>${resumo(r)}</td></tr>`).join('');
      return `<h2 class="sec">Painel da secretaria</h2>
        <div class="aviso nao-print">Na v1, os registros ficam <b>salvos apenas neste aparelho</b> (navegador). Use "Gerar PDF" para guardar ou imprimir. Envio centralizado entra na próxima versão.</div>
        <div class="card">
          <div class="somente-print"><h2>${esc(cfg.paroquia)} — Relatório</h2><p>${esc(cfg.endereco)}</p></div>
          ${regs.length ? `<table><thead><tr><th>Data</th><th>Tipo</th><th>Dados</th></tr></thead><tbody>${linhas}</tbody></table>` : '<p>Nenhum registro neste aparelho.</p>'}
        </div>
        <button class="btn" id="pdf">Gerar PDF</button>
        <button class="btn sec" id="csv">Baixar CSV</button>
        <button class="btn perigo" id="limpar">Apagar registros</button>`;
    },
    qrcodes() {
      const base = cfg.siteUrl || location.origin + location.pathname;
      const itens = [['Avisos', '#/inicio'], ['Liturgia', '#/liturgia'], ['Cantos', '#/cantos'], ['Intenção de missa', '#/intencao'], ['Dízimo', '#/dizimo']];
      return `<h2 class="sec">QR Codes para afixar</h2>
        <div class="aviso nao-print">Estes códigos apontam para <b>${esc(base)}</b>. Depois do deploy, abra esta página no endereço definitivo (ou preencha <code>siteUrl</code> em data/config.json) e imprima.</div>
        <div class="grid-qr">${itens.map(([n, h]) => `<div class="qr" data-url="${esc(base + h)}"><div class="img"></div><p>${esc(n)}</p></div>`).join('')}</div>
        <button class="btn nao-print" onclick="window.print()">Imprimir</button>`;
    }
  };

  function resumo(r) {
    const d = r.dados;
    return Object.entries(d).filter(([, v]) => v).map(([k, v]) => `<b>${esc(k)}:</b> ${esc(v)}`).join('<br>');
  }

  function formulario(tipo) {
    const dizimo = tipo === 'dizimo';
    return `<h2 class="sec">${dizimo ? 'Cadastro de dizimista' : 'Intenção para a Santa Missa'}</h2>
      <form class="card" id="form" data-tipo="${tipo}">
        <label for="nome">Nome completo</label><input id="nome" name="Nome" required autocomplete="name">
        <label for="tel">Telefone / WhatsApp</label><input id="tel" name="Telefone" type="tel" required autocomplete="tel">
        ${dizimo ? `
          <label for="email">E-mail (opcional)</label><input id="email" name="E-mail" type="email" autocomplete="email">
          <label for="end">Endereço</label><input id="end" name="Endereço" autocomplete="street-address">
          <label for="pastoral">Pastoral / movimento (opcional)</label><input id="pastoral" name="Pastoral">
        ` : `
          <label for="tipoInt">Tipo de intenção</label>
          <select id="tipoInt" name="Tipo"><option>Ação de graças</option><option>Pelos falecidos</option><option>Saúde / enfermos</option><option>Outra</option></select>
          <label for="intencao">Intenção</label><textarea id="intencao" name="Intenção" rows="3" required></textarea>
          <label for="dataMissa">Data desejada</label><input id="dataMissa" name="Data desejada" type="date">
        `}
        <label><input type="checkbox" required style="width:auto"> Autorizo o uso destes dados pela secretaria paroquial apenas para esta finalidade (LGPD).</label>
        <button class="btn" type="submit">Enviar</button>
      </form><div id="retorno"></div>`;
  }

  function aoEnviar(form) {
    const dados = {};
    new FormData(form).forEach((v, k) => { dados[k] = v; });
    const reg = { tipo: form.dataset.tipo, criadoEm: new Date().toISOString(), dados };
    const regs = lerRegistros(); regs.push(reg); salvarRegistros(regs);
    const texto = `${form.dataset.tipo === 'dizimo' ? 'Cadastro de dízimo' : 'Intenção de missa'}\n` + Object.entries(dados).map(([k, v]) => `${k}: ${v}`).join('\n');
    const ret = document.getElementById('retorno');
    let extra = '';
    const zap = (cfg.whatsappSecretaria || '').replace(/\D/g, '');
    if (zap) extra += `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${zap}?text=${encodeURIComponent(texto)}">Enviar à secretaria pelo WhatsApp</a>`;
    if (cfg.emailSecretaria) extra += `<a class="btn sec" href="mailto:${esc(cfg.emailSecretaria)}?subject=${encodeURIComponent(cfg.paroquia)}&body=${encodeURIComponent(texto)}">Enviar por e-mail</a>`;
    ret.innerHTML = `<div class="ok"><b>Registro salvo neste aparelho.</b> Obrigado!${extra}</div>`;
    form.reset();
  }

  function aposRender(rota) {
    const form = document.getElementById('form');
    if (form) form.addEventListener('submit', e => { e.preventDefault(); aoEnviar(form); });
    if (rota === 'secretaria') {
      document.getElementById('pdf').onclick = () => window.print();
      document.getElementById('limpar').onclick = () => { if (confirm('Apagar todos os registros deste aparelho?')) { salvarRegistros([]); render(); } };
      document.getElementById('csv').onclick = () => {
        const regs = lerRegistros();
        const linhas = [['data', 'tipo', 'dados']].concat(regs.map(r => [r.criadoEm, r.tipo, Object.entries(r.dados).map(([k, v]) => `${k}: ${v}`).join(' | ')]));
        const csv = linhas.map(l => l.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
        a.download = 'registros-paroquia.csv'; a.click();
      };
    }
    if (rota === 'qrcodes' && window.qrcode) {
      document.querySelectorAll('.qr').forEach(el => {
        const q = qrcode(0, 'M'); q.addData(el.dataset.url); q.make();
        el.querySelector('.img').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
      });
    }
  }

  function render() {
    const rota = (location.hash.replace(/^#\//, '') || 'inicio');
    const r = views[rota] ? rota : 'inicio';
    app.innerHTML = views[r]();
    document.querySelectorAll('#abas a').forEach(a => a.classList.toggle('ativa', a.dataset.r === r));
    aposRender(r);
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', render);
  carregar().then(render).catch(() => { app.innerHTML = '<div class="card">Não foi possível carregar o conteúdo. Tente novamente.</div>'; });
})();
