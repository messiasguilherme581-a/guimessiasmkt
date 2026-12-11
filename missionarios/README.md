# Sites de missionários · Novo Traço

Um único modelo, vários missionários. Cada site é uma pasta em `sites/` com o texto (`site.mjs`) e as fotos (`img/`).

| Site | Domínio | Pasta |
|---|---|---|
| Luan Lucas | luanlucasmissao.com.br | `sites/luanlucasmissao` |
| Missão a Dois (Paulo & Ana Meire) | missaoadois.com.br | `sites/missaoadois` |

## Atualização mensal: aba "Aconteceu em ___" (o missionário faz sozinho, pelo celular)

1. Abrir `https://<domínio>/atualizar`
2. Digitar a **chave de edição** (fica salva no aparelho)
3. Preencher o informativo do mês: título, "aconteceu no mês" (linha em branco entre parágrafos), **fotos do mês** (várias; a primeira é a capa, ★ troca a capa), vídeo, e em "Versículo, reflexão, gratidão e oração" os demais blocos (um motivo por linha) → **Publicar no site**

No site, o mês mais recente vira a aba em destaque: chip "Novo · Informativo de ___" no topo, pílula com o nome do mês no menu e a seção "Aconteceu em ___" com abas para os meses anteriores, galeria com zoom, versículo, reflexão e motivos de gratidão/oração. Seções vazias não aparecem.

Por trás: Supabase (projeto `uployotkybhafxhtpxib`). Tabelas `missao_sites` (chave guardada com bcrypt) e `missao_diario`; funções `missao_chave_ok`, `missao_salvar`, `missao_apagar`; bucket `missao-fotos`; edge function `missao-upload`. As chaves **não** ficam no repositório.

Trocar a chave de um site (SQL no Supabase):

```sql
update missao_sites set chave_hash = crypt('nova-chave-aqui', gen_salt('bf')) where slug = 'missaoadois';
```

## Novo missionário

1. Copiar `sites/missaoadois` para `sites/<slug>` (slug = domínio sem `.com.br`, só letras/números).
2. Trocar as fotos em `img/` e editar `site.mjs` (slug, domínio, cores, textos, Pix, contato). Seção sem dados some sozinha.
3. Criar a chave no Supabase:
   ```sql
   insert into missao_sites (slug, nome, chave_hash) values ('<slug>', 'Nome', crypt('xxxx-xxxx-xxxx', gen_salt('bf')));
   ```
4. `node build.mjs <slug> && node og.mjs <slug> && node build.mjs <slug>` → site pronto em `dist/<slug>/`.
5. Publicar `dist/<slug>/` no Netlify e apontar o domínio.

## Comandos

- `node build.mjs` gera todos os sites em `dist/` (ou `node build.mjs <slug>` para um só)
- `node og.mjs` gera a imagem de prévia de link (WhatsApp/Instagram) a partir do site construído
- Netlify via Git: base `missionarios`, build `node build.mjs <slug>`, publish `dist/<slug>`

## Estrutura

```
template/   render.mjs (HTML), styles.css, app.js (Pix, QR, WhatsApp, diário), atualizar.js (painel)
sites/<slug>/site.mjs + img/
build.mjs, og.mjs
```
