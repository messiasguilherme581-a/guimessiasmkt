# Radical Sertão · Paulo & Ana Meire

Site para captar **mantenedores** (parceiros mensais) e ofertas para o projeto missionário de Paulo Alves e Ana Meire Alves (Projeto Radical Sertão 2026/2027, enviados pela Comunidade Amar, Itajaí/SC).

Site estático (HTML + CSS + JS), sem build. Basta abrir o `index.html` ou publicar a pasta.

## Publicar (grátis)
- **Netlify Drop:** arraste a pasta `radical-sertao` em https://app.netlify.com/drop
- **GitHub Pages:** Settings → Pages → apontar para a branch/pasta
- **Vercel:** importar o repositório e definir `radical-sertao` como diretório raiz

Depois de publicar, troque `og:image` no `index.html` pela URL absoluta (ex.: `https://seudominio.com/assets/img/og.jpg`) para a prévia aparecer certinha no WhatsApp.

## Editar sem mexer no código
No topo do `script.js`, em `CONFIG`:
- `whatsapp`: número que recebe os contatos
- `metaMensal`: meta de sustento (R$ 5.000)
- `comprometidoMensal`: quanto já está comprometido por mês. Com um número (ex.: `1850`), aparece a barra de progresso; com `null`, ela fica escondida.

## Antes de divulgar
1. **Teste o Pix:** pague R$ 0,01 pelo QR Code e pelo "copia e cola" e confira se cai na conta da Ana Meire.
2. **Fotos:** as fotos foram recortadas das artes do informativo (baixa resolução). Para ficar ainda melhor, troque os arquivos em `assets/img/` pelos originais, mantendo os mesmos nomes.
3. **Prestação de contas:** confirme com o casal a frequência dos informativos e relatórios e ajuste o texto da seção, se quiserem ser mais específicos (ex.: "todo mês").
