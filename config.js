// Configurações da loja de pesquisa. Edite à vontade.
const CONFIG = {
  loja: "Venera",
  slogan: "Semijoias",
  parcelas: 3,                         // "ou 3x de R$ ..." no card (0 para esconder)
  parcelaMinima: 20,                   // só mostra o parcelado se cada parcela der pelo menos isso
  mostrarPreco: true,

  // Para onde a cliente manda a lista no final. Deixe vazio o que não usar.
  whatsapp: "",                        // só números, com DDI e DDD. Ex.: "5511999998888"
  instagram: "",                       // usuário sem @. Ex.: "venera.semijoias"

  // Endereço público do site, usado no botão "Mandar o site para uma amiga". Vazio = usa o endereço
  // da própria página (e esconde o botão quando a página está dentro de outra, como no claude.ai).
  linkSite: "https://guifranchim.github.io/venera/",

  // Fotos grandes do topo (de preferência com modelo).
  vitrine: ["img/p3-3.webp", "img/p6-1.webp", "img/p7-4.webp"],

  // URL do Google Apps Script que grava os votos na planilha (veja LEIAME.md).
  // Vazio = modo teste: os votos ficam só neste navegador.
  endpoint: "",
};
