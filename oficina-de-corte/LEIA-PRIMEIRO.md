# Oficina de Corte · piloto V0.2
Abra `dist/index.html` no navegador. Funciona sem instalação e sem enviar informações. O estado da última configuração é salvo localmente quando o navegador permite.

**Fluxo:** escreva algo como “armário de 80 x 85 x 40 cm, freijó, duas portas areia e fechadura”. Confira os três campos de medidas, acabamentos e ferragens. Gire a maquete ou use **Ver interior**. **Baixar 3D** exporta um glTF em metros; **Baixar CSV** gera a lista atual; **Imprimir / PDF** inclui as chapas, peças, ferragens e pontos para confirmar.

A descrição é interpretada por regras locais, não por um modelo generativo. Formas retangulares: armário com portas de abrir, estante aberta e prateleira caixa. Não suporta gavetas, móveis em L, recortes, orçamento com preço de fornecedor nem usinagem/furação de produção. As medidas informadas são da caixa; o resumo diferencia o tamanho externo estimado com fundo e frente quando aplicáveis. O desenho 3D usa cores ilustrativas e não é um render fotográfico.

Os encaixes por chapa são preliminares, não garantem mínimo consumo e não substituem a sequência de cortes da loja. Acabamento, espessura, veio, largura de serra e refilo alteram o resultado. A fita é indicada por lado da peça; a madeireira precisa confirmar a sua convenção de medidas. Não dimensiona suportes, carga ou fixação. Antes de liberar a fabricação, valide o projeto com uma madeireira e o montador.

`node test.cjs` roda os testes sem instalar dependências. O diretório `referencia` contém os arquivos do motor MIT original, incluindo o orçamento e CSV fixos da configuração antiga, mantidos para histórico e **não** usados nas exportações do app novo.

Motor de prateleira de Alexandre Neves: https://github.com/alexandresamps21-jpg/plano-de-corte-mdf. Esta edição não altera o repositório público.

## Coleção e referência fixa
A galeria carrega Orla, Vão, Linha ou Duna como ponto de partida. O botão de desfazer restaura o projeto anterior. O PDF em `dist/media/Orla-referencia-para-cotacao.pdf` descreve a referência fixa Orla, sem refletir edições suas. O PDF do projeto atual é gerado em **Imprimir / PDF**. Os renders da galeria são produzidos da mesma geometria editável dos modelos; veja os utilitários em `tools` (a regeneração de imagens e PDF precisa de Python, NumPy, Pillow e ReportLab, mas usar o site não requer instalação).
