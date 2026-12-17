# Venera: vitrine de pesquisa

Um site que parece uma loja. A cliente toca no coração das peças que compraria, toca em **Concluir**, copia a lista pronta e manda para vocês no Instagram ou no WhatsApp. Na página `ranking.html`, vocês colam todas as listas recebidas e veem quais peças venceram.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | A loja que as clientes veem |
| `ranking.html` | O ranking, só para vocês |
| `produtos.js` | **Lista de produtos**: nome, categoria, preço, fotos e descrição |
| `config.js` | Nome da loja, WhatsApp, Instagram, fotos do topo, parcelas |
| `img/` | Fotos (`p3-1.webp` = produto 3, foto 1) |
| `google-apps-script.gs` | Opcional: grava cada clique numa Planilha Google |
| `app.js`, `comum.js`, `estilo.css` | O funcionamento e o visual do site |

## Antes de divulgar

1. **Confira nomes e descrições em `produtos.js`.** Eles foram escritos a partir das fotos e dos nomes dos arquivos.
2. **Produtos 10 e 12 estão escondidos**, porque faltam fotos: a pasta do 10 está vazia e a do 12 só tem a página salva. Salve as fotos como `img/p10-1.jpg`, `img/p10-2.jpg`… e preencha `fotos: [...]` desses produtos. Eles aparecem sozinhos.
3. **Ref. 13 a 24 são os 12 "Mais vendidos" de usepotere.com.br**, com fotos, nomes e o preço promocional de lá em 16/12/2026. **Ref. 25 a 36 são os 12 primeiros da coleção "Best sellers" de lojasdunix.com.br** (versão dourada), também com o preço de lá. As fotos são dessas lojas: servem para a pesquisa, mas para anunciar use fotos suas ou do fornecedor.
4. **Em `config.js`, preencha o WhatsApp e/ou o Instagram da loja.**
   - Com o WhatsApp preenchido, aparece o botão "Enviar pelo WhatsApp", que já abre a conversa com a lista escrita.
   - Com o Instagram, aparece "Abrir nosso Instagram" para ela colar a lista no direct.

## Como a cliente usa

1. Vê as peças, desliza as fotos e toca na peça para ver de perto.
2. Toca em **Eu compraria** (o coração). A peça entra na "Minha lista".
3. Toca em **Concluir**. Confere a lista, informa a idade se quiser, deixa um comentário se quiser e toca em **Copiar minha lista**.
4. Cola na conversa com vocês. A mensagem fica assim:

```
Minhas escolhas na Venera:

• Ref. 02 · Mix de Colares Prateados · R$ 65,00
• Ref. 11 · Colar Três Camadas Dourado · R$ 60,00

2 peças · R$ 125,00
Idade: 25–34
Comentário: Amei o mix prateado
```

O número **Ref.** é o mesmo das suas pastas "produto N".

## Ver o resultado

Abra o ranking (https://guifranchim.github.io/venera/ranking.html, ou qualquer link do site com `#ranking` no fim) e, em **Listas coladas**, cole as mensagens recebidas. Pode colar várias de uma vez, até com o nome e o horário do WhatsApp no meio. A página conta sozinha e mostra:

- participantes, total de votos e média de peças por pessoa;
- cada peça com o % de participantes que a comprariam;
- filtros por faixa de idade e categoria, os comentários e o botão **Copiar tabela**, que cola direto no Excel ou no Google Planilhas.

O texto colado fica salvo só no seu navegador, então dá para ir colando aos poucos, e ninguém mais vê os votos.

## Publicar o site

O site está no GitHub Pages: **https://guifranchim.github.io/venera/** (repositório `guifranchim/venera`, branch `main`, pasta raiz). Cada alteração enviada para `main` entra no ar em um ou dois minutos.

São só arquivos, sem servidor, então funciona também em outras hospedagens estáticas gratuitas, como Netlify ou Vercel. Se mudar de endereço, troque `linkSite` em `config.js`. Para testar no computador, abra `index.html` no navegador.

## Opcional: Planilha Google

Se quiser também os votos de quem **não** manda a lista, ligue a planilha. Cada clique no coração vira uma linha, de forma anônima.

1. Crie uma Planilha Google. Abra **Extensões → Apps Script**, cole o conteúdo de `google-apps-script.gs` e salve.
2. **Implantar → Nova implantação → App da Web.** Em *Executar como*, escolha **Eu**. Em *Quem pode acessar*, escolha **Qualquer pessoa**. Autorize.
3. Cole a URL (termina em `/exec`) em `endpoint`, no `config.js`.

No ranking aparece a fonte **Planilha Google**.

## Cuidados da pesquisa

- **A ordem das peças é sorteada para cada pessoa**, para que as primeiras da lista não levem vantagem.
- Não pedimos nome, e-mail nem telefone. A idade é opcional.
