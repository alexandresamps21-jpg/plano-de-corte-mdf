# Plano de corte para MDF

Protótipo em HTML e JavaScript para desenhar duas prateleiras flutuantes ocas. Ao editar as medidas, a página recalcula a vista 3D, a lista de peças externas e uma distribuição preliminar em chapas.

## Como usar
Abra `index.html` no navegador; não é preciso instalar nada. Edite as medidas em milímetros, escolha o acabamento e clique em **Atualizar modelo**. É possível girar o desenho e ver as peças separadas.

O exemplo de 1.200 × 300 × 90 mm por prateleira, em MDF de 18 mm, calcula 4 tampos/bases de 1.200 × 300 mm, 2 frentes de 1.200 × 54 mm e 4 laterais de 282 × 54 mm. O [orçamento](orcamento-madeireira.html) e o [CSV](pecas-madeireira.csv) são arquivos **estáticos desse exemplo**, não exportações automáticas da simulação.

## Limites
O cálculo usa faixas, mantendo a orientação das peças, com chapa de referência de 2.750 × 1.850 mm, margem de 10 mm e serra de 3 mm. Não garante o melhor aproveitamento. Se forem necessárias várias chapas, o protótipo informa a quantidade, mas não desenha cada chapa. Ainda não inclui conversação, arquivos CNC ou integração com madeireiras. Ferragens, reforços e ancoragem são preliminares e exigem validação antes da fabricação e instalação.