# Publicar o Point do Pipi (Netlify)

Pacote = `index.html`, `sistema.html`, `pipi-api.js`, `img/` (da pasta acima) + `config.js` e `painel.html` (desta pasta).
O `index.html` já traz `<!doctype html>` e a meta viewport; é só publicar como está.

- Sem `config.js` o site roda em **modo demonstração** (dados só no aparelho, com 7 dias de exemplo).
- Com `config.js` usa o banco Supabase `novotraco-cardapios` (loja `pointdopipi`).
- Fotos enviadas pela gestão ficam no Storage (bucket `cardapio`) via função `pipi-upload`.
