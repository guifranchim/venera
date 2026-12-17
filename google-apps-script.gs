// Cole este código em Extensões > Apps Script de uma Planilha Google (veja LEIAME.md).
// Ele recebe os votos do site e grava uma linha por ação na aba "votos".

const ABA = "votos";
const IDADES = ["18–24", "25–34", "35–44", "45–54", "55+"];
const ACOES = ["add", "remove", "perfil"];
const CODIGO = /^[A-Za-z0-9_-]{1,80}$/; // aceita só ids simples: evita fórmulas e lixo na planilha

function aba_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ABA);
  if (!sh) {
    sh = ss.insertSheet(ABA);
    sh.appendRow(["data", "votante", "produto", "acao", "idade"]);
    sh.setFrozenRows(1);
  }
  return sh;
}

function doPost(e) {
  let dados;
  try { dados = JSON.parse(e.postData.contents); } catch (err) { return ContentService.createTextOutput("json invalido"); }
  const eventos = [].concat(dados.eventos || []).slice(0, 200);
  const linhas = eventos
    .filter(x => x && CODIGO.test(x.votante) && ACOES.indexOf(x.acao) >= 0 && (x.acao === "perfil" || CODIGO.test(x.produto)))
    .map(x => [new Date(), x.votante, x.acao === "perfil" ? "" : x.produto, x.acao, IDADES.indexOf(x.idade) >= 0 ? x.idade : ""]);
  if (!linhas.length) return ContentService.createTextOutput("nada");

  const trava = LockService.getScriptLock();
  trava.waitLock(10000);
  try {
    const sh = aba_();
    const r = sh.getRange(sh.getLastRow() + 1, 1, linhas.length, 5);
    r.offset(0, 1, linhas.length, 4).setNumberFormat("@"); // texto puro
    r.setValues(linhas);
  } finally {
    trava.releaseLock();
  }
  return ContentService.createTextOutput("ok");
}

// Usado pela página ranking.html: devolve [votante, produto, acao, idade] de cada linha.
function doGet() {
  const valores = aba_().getDataRange().getValues().slice(1);
  const linhas = valores.map(r => [String(r[1]), String(r[2]), String(r[3]), String(r[4])]);
  return ContentService.createTextOutput(JSON.stringify({ linhas: linhas }))
    .setMimeType(ContentService.MimeType.JSON);
}
