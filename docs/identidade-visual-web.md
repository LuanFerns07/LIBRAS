# LibrasIA · Escolhas de UX e web design (versão final)

Este documento descreve as decisões de experiência e de aparência da versão final do LibrasIA,
para uso no relatório. Ele cobre a versão web (computador) e a versão mobile. Nenhuma
funcionalidade foi alterada por estas decisões: elas tratam só de aparência e de organização da tela.

## 1. Problema de partida: a "cara de IA"

Interfaces geradas com ajuda de IA tendem a repetir os mesmos padrões, que o público já reconhece
como genéricos ("AI slop"). As referências consultadas apontam como sinais mais comuns:

- fonte padrão escolhida por omissão, e não por decisão tipográfica;
- o mesmo canto bem arredondado (16 a 24 px) em cartões, botões, campos e janelas;
- borda suave, sombra suave e fundo suave usados juntos;
- cartões todos iguais, cada um com um ícone, repetidos em grade ou lista;
- faixa colorida na lateral de cartões;
- roxo e degradês roxo-azul;
- símbolos decorativos sem função, como o brilho ✦.

A primeira versão do LibrasIA tinha vários desses sinais (roxo, ícone genérico de mão, fonte
declarada que não carregava, cores fixas fora de paleta), e as telas novas da trilha de aulas
reintroduziram outros (cartões numerados iguais, card de ritmo com ✦, botões em caixa).

## 2. Identidade "Traço"

- **Logo:** o "IA" de LibrasIA é escrito com as letras I e A do alfabeto manual de Libras, em traço
  geométrico. O nome usa a datilologia, que é a porta de entrada de quem começa a aprender a língua.
- **Paleta:** papel claro e tinta escura como base; **coral** como única cor de ação; **amarelo**
  reservado a legendas e etiquetas curtas, sempre com texto escuro; **verde** só para acerto.
  Todos os pares de texto e fundo atendem contraste AA nos temas claro e escuro.
- **Dois temas:** claro e escuro, com a escolha guardada no navegador e, na primeira visita, o tema
  do sistema.

## 3. Referências de linguagem

- **Vídeo curto (TikTok, Reels):** câmera vertical como protagonista, ações redondas ao lado do
  vídeo, legendas grandes e barra de progresso em segmentos, como nos stories.
- **Strava:** números grandes sobre rótulos pequenos e uma única cor para o que importa.
- **Duolingo e apps de hábito:** sequência de dias como motivação leve, sem placar agressivo.
- **Google Tradutor (câmera):** retorno imediato sobre a imagem da câmera.
- **Impressão editorial e risografia:** títulos fortes, réguas de tinta, grão de papel.
- **Evitar:** a aparência de Hand Talk e VLibras e os padrões genéricos listados na seção 1.

## 4. Tipografia

| Uso | Fonte | Por quê |
| --- | --- | --- |
| Títulos, números, rótulos | **Archivo** (Omnibus-Type, Argentina), largura estreita e peso 800 | Lembra a legenda de vídeo curto e dá caráter editorial. É uma fundição latino-americana, fora das fontes padrão de ferramentas de IA. |
| Texto corrido | **Atkinson Hyperlegible Next** (Braille Institute) | Criada para leitores com baixa visão: letras de formas bem distintas (por exemplo, zero cortado para não confundir com O). Coerente com um projeto de acessibilidade. |

As duas fontes têm licença livre (SIL Open Font License) e são servidas pelo próprio site, sem
depender de serviços externos de fontes.

## 5. Forma: cantos secos

- Cantos de 2 a 4 px em botões, campos, painéis e janelas, como o recorte de uma legenda.
- O círculo fica reservado ao que se toca sobre o vídeo (ações ao lado da câmera), à foto do
  perfil e ao círculo coral atrás do avatar.
- Títulos de página sublinhados por uma régua grossa de tinta; títulos de painel em caixa alta.
- O item ativo do menu (lateral no computador, barra inferior no celular) aparece como faixa
  invertida, de tinta, com o ícone em coral.

## 6. Textura

- **Fundo da página:** malha de pontos discreta, com um ponto coral de tempos em tempos. Lembra os
  pontos da mão que o reconhecimento enxerga na câmera.
- **Fundo do avatar:** grão leve de impressão e o círculo coral translúcido atrás do personagem,
  que destaca as mãos contra a roupa escura.

## 7. Elementos de UX

- **Câmera como protagonista** na prática, com silhueta-guia para posicionar o corpo.
- **Avatar ao lado da câmera**, repetindo o sinal em loop para comparação.
- **Barra de progresso em segmentos**, no estilo stories, e **legenda grande** do sinal-alvo.
- **Retorno por parte do sinal** (configuração de mão, movimento, posição) logo após a tentativa.
- **Ritmo de uso:** número grande de dias seguidos e a semana em pontos, no topo da página, sem
  ocupar a área de prática.
- **Trilha de aulas como caminho:** um traço liga as aulas, cada aula é um nó; a próxima aula ganha
  etiqueta amarela e o progresso aparece como número grande ("0/5").
- **Tutorial guiado** em cartela escura com etiqueta amarela, na linguagem das legendas, acima do
  realce da área explicada.
- **Saiba mais** como lista de leitura numerada, sem cartões repetidos.
- **Nome do usuário** na abertura e no menu; **tela de prática sem rolagem** no computador.
- **Celular:** navegação em barra inferior, painéis alternados por um seletor no topo e alvos de
  toque de pelo menos 44 px.

## 8. Referências consultadas sobre "AI slop"

- How to detect AI slop in your design: https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design
- AI slop fonts and gradients: https://www.925studios.co/blog/ai-slop-design-tells
- How to fix the AI-generated look in your frontend: https://dev.to/alanwest/how-to-fix-the-ai-generated-look-in-your-frontend-1ahh
- Spot the slop: https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c
- Impeccable, anti-patterns: https://www.mintlify.com/pbakaus/impeccable/concepts/anti-patterns
