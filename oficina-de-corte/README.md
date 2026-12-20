# Oficina de Corte

Configurador de móveis em português para gerar projetos de cotação. Versão publicada em 19 de dezembro de 2026, revisão fe3f8d5 do site.

## Executar localmente

Dentro de `oficina-de-corte`, rode `python3 -m http.server 8080 --directory dist` e abra [a página inicial](http://localhost:8080/) ou [o estúdio 3D](http://localhost:8080/estudio.html). Para hospedar, sirva o conteúdo de `dist` na raiz do domínio. Não há etapa de compilação.

## Verificar

Execute `node test.cjs` na pasta do projeto. O teste cobre o cálculo de peças e chapas, a exportação glTF, os modelos de referência e a interpretação de pedidos.

## Estrutura

- `dist/home.js`, `index.html` e `home.css` compõem a vitrine dentro de `dist`.
- `dist/estudio.html`, `app.js`, `studio.js` e `render.js` controlam o editor, o salvamento local e a visualização 3D.
- `dist/intent.js` classifica exemplos em português no navegador. O motor em `dist/engine.js` interpreta medidas e calcula peças. Não usa API paga.
- `dist/media` inclui imagens ilustrativas e um PDF fixo. Os projetos personalizados são exportados pelo estúdio.
- `tools` e `referencia` guardam os utilitários e o material de referência do piloto. `LEIA-PRIMEIRO.md` descreve a versão inicial.
- `.openai/hosting.json` identifica o site de origem. Para um site independente, use sua própria configuração de hospedagem.

Os projetos salvos pelo usuário ficam no navegador e não acompanham o código. A lista e o plano de corte servem para cotação. Confirme medidas, cargas, fixações e ferragens com o profissional responsável antes da fabricação.
