{
const $ = id => document.getElementById(id);
const ic = nome => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${nome}"/></svg>`;

// ---------- quem está votando (anônimo: só um código aleatório neste aparelho) ----------
let votante = guarda.ler(CHAVES.votante, null);
if (!votante) {
  votante = self.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  guarda.gravar(CHAVES.votante, votante);
}
const porId = new Map(VISIVEIS.map(p => [p.id, p]));
const escolhas = new Set(guarda.ler(CHAVES.escolhas, []).filter(id => porId.has(id)));
let idade = guarda.ler(CHAVES.idade, "");
let filtro = "Todas";

// ---------- ordem sorteada, fixa para cada pessoa (as primeiras peças não levam vantagem) ----------
let semente = guarda.ler(CHAVES.semente, 0);
if (!semente) { semente = 1 + Math.floor(Math.random() * 2 ** 31); guarda.gravar(CHAVES.semente, semente); }
const rnd = (a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(semente);
const ordem = VISIVEIS.slice();
for (let i = ordem.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
const categorias = [...new Set(VISIVEIS.map(p => p.categoria))];

// ---------- envio para a planilha (só se houver endpoint em config.js) ----------
let enviando = false;
function registrar(acao, produto = "") {
  const ev = { votante, produto, acao, idade, t: Date.now() };
  if (!CONFIG.endpoint) { if (emPrevia) guarda.gravar(CHAVES.log, [...guarda.ler(CHAVES.log, []), ev]); return; }
  guarda.gravar(CHAVES.fila, [...guarda.ler(CHAVES.fila, []), ev]);
  enviar();
}
function enviar() {
  if (enviando || !CONFIG.endpoint) return;
  const fila = guarda.ler(CHAVES.fila, []);
  if (!fila.length) return;
  enviando = true;
  let ok = false;
  fetch(CONFIG.endpoint, { method: "POST", mode: "no-cors", keepalive: true, body: JSON.stringify({ eventos: fila }) })
    .then(() => { ok = true; guarda.gravar(CHAVES.fila, guarda.ler(CHAVES.fila, []).slice(fila.length)); })
    .catch(() => {})
    .finally(() => { enviando = false; if (ok) enviar(); });
}
addEventListener("online", enviar);

// ---------- pedaços de HTML ----------
function preco(p) {
  if (!CONFIG.mostrarPreco || p.preco == null) return "";
  const n = CONFIG.parcelas, parcela = p.preco / n;
  const parc = n > 1 && parcela >= (CONFIG.parcelaMinima || 0) ? `<small>ou ${n}x de ${reais(parcela)} sem juros</small>` : "";
  return `<p class="preco">${reais(p.preco)}${parc}</p>`;
}
const botao = p => `<button class="quero" data-quero="${esc(p.id)}" aria-pressed="${escolhas.has(p.id)}">${ic("coracao")}<span>${escolhas.has(p.id) ? "Na minha lista" : "Eu compraria"}</span></button>`;

// Fotos deslizáveis (card e detalhe).
function galeria(p, noCard) {
  const fotos = fotosDe(p);
  const imgs = fotos.map((f, i) => `<img src="${esc(f)}" alt="${esc(p.nome)}, foto ${i + 1} de ${fotos.length}" ${noCard || i ? 'loading="lazy"' : ""} draggable="false">`).join("");
  const extra = fotos.length > 1
    ? `<div class="pontos">${fotos.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</div>
       <button class="seta ant" data-seta="-1" aria-label="Foto anterior">${ic("seta")}</button>
       <button class="seta prox" data-seta="1" aria-label="Próxima foto">${ic("seta")}</button>` : "";
  return `<div class="galeria"><div class="rolo"${noCard ? ` data-abrir="${esc(p.id)}"` : ""}>${imgs}</div>${extra}<span class="selo">${ic("coracao")}Na lista</span></div>`;
}
const card = p => `<article class="card${escolhas.has(p.id) ? " sim" : ""}" data-id="${esc(p.id)}">
  ${galeria(p, true)}
  <div class="info"><span class="cat">${esc(p.categoria)} · ${refTxt(p)}</span>
  <h3><button class="nome-peca" data-abrir="${esc(p.id)}">${esc(p.nome)}</button></h3>${preco(p)}${botao(p)}</div>
</article>`;

// ---------- desenho da página ----------
function desenharFiltros() {
  const lista = ["Todas", ...categorias, "Minha lista"];
  $("filtros").innerHTML = lista.map(c => `<button class="chip" data-filtro="${esc(c)}" aria-pressed="${filtro === c}">${esc(c)}${c === "Minha lista" ? ` (${escolhas.size})` : ""}</button>`).join("");
}
function desenharGrade() {
  const lista = ordem.filter(p => filtro === "Todas" || (filtro === "Minha lista" ? escolhas.has(p.id) : p.categoria === filtro));
  $("grade").innerHTML = lista.length ? lista.map(card).join("")
    : `<p class="vazio">${filtro === "Minha lista" ? "Sua lista está vazia. Toque no coração das peças que você compraria." : "Nenhuma peça nesta categoria."}</p>`;
}
function desenharVitrine() {
  const fotos = (CONFIG.vitrine?.length ? CONFIG.vitrine : VISIVEIS.map(capaDe)).slice(0, 3);
  $("vitrine").innerHTML = fotos.map(f => `<figure><img src="${esc(f)}" alt=""></figure>`).join("");
}
function atualizarContagem() {
  const n = escolhas.size;
  $("n").textContent = n;
  $("nb").textContent = n === 1 ? "1 peça" : `${n} peças`;
  $("barra").classList.toggle("on", n > 0);
  $("final").hidden = n === 0;
  const f = document.querySelector('[data-filtro="Minha lista"]');
  if (f) f.textContent = `Minha lista (${n})`;
}

let tempoToast;
function toast(txt) {
  const t = $("toast");
  t.textContent = txt;
  t.classList.add("on");
  clearTimeout(tempoToast);
  tempoToast = setTimeout(() => t.classList.remove("on"), 1800);
}

function alternar(id) {
  const p = porId.get(id);
  if (!p) return;
  const sim = !escolhas.has(id);
  sim ? escolhas.add(id) : escolhas.delete(id);
  guarda.gravar(CHAVES.escolhas, [...escolhas]);
  registrar(sim ? "add" : "remove", id);
  document.querySelectorAll(`[data-quero="${CSS.escape(id)}"]`).forEach(b => {
    b.setAttribute("aria-pressed", sim);
    b.querySelector("span").textContent = sim ? "Na minha lista" : "Eu compraria";
    if (sim) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
  });
  document.querySelectorAll(`.card[data-id="${CSS.escape(id)}"], .det[data-id="${CSS.escape(id)}"]`).forEach(c => c.classList.toggle("sim", sim));
  atualizarContagem();
  toast(sim ? `${p.nome} entrou na sua lista` : `${p.nome} saiu da sua lista`);
}

function abrir(id) {
  const p = porId.get(id);
  if (!p) return;
  const d = $("det");
  d.dataset.id = p.id;
  d.classList.toggle("sim", escolhas.has(p.id));
  d.innerHTML = `<button class="fechar" data-fechar aria-label="Fechar">×</button>${galeria(p, false)}
    <div class="info"><span class="cat">${esc(p.categoria)} · ${refTxt(p)}</span><h3>${esc(p.nome)}</h3>${preco(p)}
    ${p.descricao ? `<p class="desc">${esc(p.descricao)}</p>` : ""}${botao(p)}</div>`;
  d.showModal();
}

// ---------- lista final para copiar e enviar ----------
function mensagem() {
  const lista = VISIVEIS.filter(p => escolhas.has(p.id)).sort((a, b) => a.ref - b.ref);
  const total = lista.reduce((s, p) => s + (p.preco || 0), 0);
  const com = (guarda.ler(CHAVES.comentario, "") || "").trim();
  const linhas = [`${CABECALHO}:`, "",
    ...lista.map(p => `• ${refTxt(p)} · ${p.nome}${CONFIG.mostrarPreco && p.preco != null ? " · " + reais(p.preco) : ""}`), "",
    `${lista.length} ${lista.length === 1 ? "peça" : "peças"}${CONFIG.mostrarPreco ? " · " + reais(total) : ""}`];
  if (idade) linhas.push(`Idade: ${idade}`);
  if (com) linhas.push(`Comentário: ${com}`);
  return linhas.join("\n");
}

function linksEnvio() {
  const links = [];
  if (CONFIG.whatsapp) links.push(`<a class="btn" href="https://wa.me/${esc(CONFIG.whatsapp.replace(/\D/g, ""))}?text=${encodeURIComponent(mensagem())}" target="_blank" rel="noopener" id="zap">Enviar pelo WhatsApp</a>`);
  if (CONFIG.instagram) links.push(`<a class="btn" href="https://ig.me/m/${esc(CONFIG.instagram.replace(/^@/, ""))}" target="_blank" rel="noopener">Abrir nosso Instagram</a>`);
  return links.join("");
}
const ondeColar = () => CONFIG.instagram && CONFIG.whatsapp ? "na nossa conversa do Instagram ou do WhatsApp"
  : CONFIG.instagram ? "na nossa conversa do Instagram" : CONFIG.whatsapp ? "na nossa conversa do WhatsApp" : "na conversa com a gente";

function desenharFim() {
  const lista = VISIVEIS.filter(p => escolhas.has(p.id)).sort((a, b) => a.ref - b.ref);
  const d = $("fim");
  if (!lista.length) {
    d.innerHTML = `<div class="caixa"><button class="fechar" data-fechar aria-label="Fechar">×</button>
      <h2>Sua lista está vazia</h2><p class="sub">Toque no coração das peças que você compraria. Depois é só voltar aqui.</p>
      <div class="acoes"><button class="btn cheio" data-fechar>Ver as peças</button></div></div>`;
    return;
  }
  const total = lista.reduce((s, p) => s + (p.preco || 0), 0);
  d.innerHTML = `<div class="caixa">
    <button class="fechar" data-fechar aria-label="Fechar">×</button>
    <h2>Obrigada!</h2>
    <p class="sub">Confira sua lista, copie e mande ${ondeColar()}.</p>
    <ul class="escolhidas">${lista.map(p => `<li>
      <img src="${esc(capaDe(p))}" alt="">
      <div><b>${esc(p.nome)}</b><small>${refTxt(p)}${p.preco != null ? " · " + reais(p.preco) : ""}</small></div>
      <button class="tirar" data-tirar="${esc(p.id)}" aria-label="Tirar ${esc(p.nome)} da lista">×</button></li>`).join("")}</ul>
    <p class="total"><span>${lista.length} ${lista.length === 1 ? "peça" : "peças"}</span>${CONFIG.mostrarPreco ? `<b>${reais(total)}</b>` : ""}</p>
    <fieldset class="idade"><legend>Sua idade (opcional)</legend>
      <div class="chips">${IDADES.map(i => `<button class="chip" data-idade="${i}" aria-pressed="${idade === i}">${i}</button>`).join("")}</div></fieldset>
    <label class="rotulo" for="comentario">Quer contar algo? (opcional)</label>
    <textarea id="comentario" rows="2" placeholder="Ex.: queria esse colar também em dourado"></textarea>
    <button class="btn cheio grande" id="copiar">${ic("copiar")}<span>Copiar minha lista</span></button>
    <p class="status" id="statusCopia" role="status"></p>
    <div class="acoes" id="links">${linksEnvio()}</div>
    <details class="ver-texto"><summary>Ver o texto da lista</summary><textarea id="texto" readonly rows="8"></textarea></details>
    ${linkSite ? '<button class="link" id="compartilhar">Mandar o site para uma amiga</button>' : ""}
  </div>`;
  $("comentario").value = guarda.ler(CHAVES.comentario, "");
  $("texto").value = mensagem();
}
function atualizarTexto() {
  if ($("texto")) $("texto").value = mensagem();
  if ($("zap")) $("zap").href = `https://wa.me/${CONFIG.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(mensagem())}`;
}
function abrirFim() { desenharFim(); if (!$("fim").open) $("fim").showModal(); }

async function copiar() {
  const t = mensagem();
  const ok = await copiarTexto(t);
  const b = $("copiar");
  if (ok) {
    b.classList.add("feito");
    b.innerHTML = `${ic("certo")}<span>Lista copiada</span>`;
    $("statusCopia").textContent = `Agora é só colar ${ondeColar()}.`;
  } else {
    // Último recurso: mostra o texto já selecionado para ela copiar à mão.
    const ta = $("texto");
    ta.value = t;
    ta.closest("details").open = true;
    ta.focus(); ta.select();
    $("statusCopia").textContent = "Não consegui copiar sozinho: selecione o texto abaixo e copie.";
  }
}

// Dentro de outra página (como no claude.ai) o endereço desta janela não é o link público.
const linkSite = CONFIG.linkSite || (self === top ? location.href.split("#")[0] : "");
async function compartilhar() {
  const url = linkSite;
  try {
    // Dentro de um quadro (claude.ai) o compartilhamento do celular é bloqueado: vai direto para copiar o link.
    if (navigator.share && self === top) { await navigator.share({ title: CONFIG.loja, text: "Me ajuda a escolher? Toque no coração das semijoias que você compraria:", url }); return; }
  } catch (e) { if (e.name === "AbortError") return; }
  toast(await copiarTexto(url) ? "Link do site copiado. É só colar na conversa com a sua amiga." : url);
}

// ---------- galeria: pontinhos e setas ----------
document.addEventListener("scroll", e => {
  const r = e.target;
  if (!(r instanceof Element) || !r.classList.contains("rolo")) return;
  const i = Math.round(r.scrollLeft / r.clientWidth);
  r.parentElement.querySelectorAll(".pontos i").forEach((p, k) => p.classList.toggle("on", k === i));
}, true);

// ---------- cliques ----------
document.addEventListener("click", e => {
  const t = e.target;
  if (t.matches("dialog")) return t.close(); // clique fora do conteúdo
  const s = t.closest("[data-seta]");
  if (s) { const r = s.parentElement.querySelector(".rolo"); r.scrollBy({ left: r.clientWidth * +s.dataset.seta, behavior: "smooth" }); return; }
  const q = t.closest("[data-quero]"); if (q) return alternar(q.dataset.quero);
  const a = t.closest("[data-abrir]"); if (a) return abrir(a.dataset.abrir);
  if (t.closest("[data-concluir]")) return abrirFim();
  const x = t.closest("[data-tirar]"); if (x) { alternar(x.dataset.tirar); return desenharFim(); }
  if (t.closest("[data-fechar]")) return t.closest("dialog").close();
  if (t.closest("#copiar")) return copiar();
  if (t.closest("#compartilhar")) return compartilhar();
  const f = t.closest("[data-filtro]");
  if (f) { filtro = f.dataset.filtro; desenharFiltros(); desenharGrade(); return; }
  const i = t.closest("[data-idade]");
  if (i) {
    idade = idade === i.dataset.idade ? "" : i.dataset.idade;
    guarda.gravar(CHAVES.idade, idade);
    registrar("perfil");
    document.querySelectorAll("[data-idade]").forEach(b => b.setAttribute("aria-pressed", b.dataset.idade === idade));
    atualizarTexto();
  }
});
document.addEventListener("input", e => {
  if (e.target.id === "comentario") { guarda.gravar(CHAVES.comentario, e.target.value.slice(0, 500)); atualizarTexto(); }
});
document.addEventListener("keydown", e => {
  const r = e.target.closest?.(".galeria");
  if (r && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
    const rolo = r.querySelector(".rolo");
    rolo.scrollBy({ left: rolo.clientWidth * (e.key === "ArrowRight" ? 1 : -1), behavior: "smooth" });
  }
});
$("contador").addEventListener("click", abrirFim);

// ---------- início ----------
document.querySelectorAll(".nome").forEach(el => el.textContent = CONFIG.loja);
$("slogan").textContent = CONFIG.slogan || "";
document.title = `${CONFIG.loja} · Qual destas você levaria?`;
$("teste").hidden = !(emPrevia && !CONFIG.endpoint);
if (CONFIG.endpoint) $("privacidade").textContent += " As peças que você marca são registradas de forma anônima.";
desenharFiltros();
desenharVitrine();
desenharGrade();
atualizarContagem();
enviar();
}
