// Funções usadas pela loja (index.html) e pelo ranking (ranking.html).

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reais = n => Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const refTxt = p => "Ref. " + String(p.ref ?? p.id).padStart(2, "0");

// localStorage pode não existir (navegador bloqueado): nunca deixa a página quebrar.
const memoria = {};
const guarda = {
  ler(k, padrao) { try { const v = localStorage.getItem(k); return v == null ? padrao : JSON.parse(v); } catch { return k in memoria ? memoria[k] : padrao; } },
  gravar(k, v) { memoria[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

// Copia um texto. Alguns navegadores e páginas dentro de outras (como no claude.ai) negam a cópia direta:
// aí copia por uma caixa de texto invisível. Devolve true se deu certo.
async function copiarTexto(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch {}
  const ta = document.createElement("textarea");
  ta.value = t; ta.setAttribute("readonly", "");
  ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
  const volta = document.activeElement;
  (document.querySelector("dialog[open]") || document.body).appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch {}
  ta.remove(); volta?.focus?.({ preventScroll: true });
  return ok;
}

const fotosDe = p => p.fotos?.length ? p.fotos : (p.foto ? [p.foto] : []);
const capaDe = p => fotosDe(p)[0] || "";
// Só entram no site os produtos que já têm foto.
const VISIVEIS = PRODUTOS.filter(p => fotosDe(p).length);

const IDADES = ["18–24", "25–34", "35–44", "45–54", "55+"];
const CHAVES = { votante: "pj.votante", escolhas: "pj.escolhas", idade: "pj.idade", fila: "pj.fila", semente: "pj.semente", log: "pj.log", comentario: "pj.comentario", colado: "pj.colado" };
const CABECALHO = `Minhas escolhas na ${CONFIG.loja}`;
const emPrevia = /^(file:|http:\/\/(localhost|127\.0\.0\.1))/.test(location.href);
