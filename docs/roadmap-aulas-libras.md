# Roadmap de aulas de Libras · Primeiro encontro

A trilha parte de um encontro entre colegas no primeiro dia de aula. Ao terminar, a pessoa deve conseguir cumprimentar, se apresentar soletrando o próprio nome, pedir que alguém repita e agradecer.

## O que os cursos fazem no início

- **Enap.** A Unidade 1 apresenta o alfabeto manual e a datilologia antes de trabalhar cumprimentos, cortesia e diálogos. Entre os exercícios, há prática de soletração, apresentação com o próprio nome e agradecimento. [Luciana Marques Vale, *Curso Básico de Língua Brasileira de Sinais*, Unidade 1, pp. 7–16](https://clubedelibras.ufc.br/wp-content/uploads/2022/10/cursobasicoenap-apostila-libras.pdf#page=7)
- **IFSC.** O Livro Estudo 1 começa pelo alfabeto manual e pelos números. Usa a soletração na apresentação pessoal, trabalha cumprimentos e depois propõe uma primeira conversa. Os exercícios incluem reconhecer letras e praticar diálogos. [IFSC, *Livro Estudo 1*, seções 1–3 e 5](https://moodle4.ifsc.edu.br/mod/book/tool/print/index.php?id=274178)

### Recorte para a primeira trilha

Em um diálogo da Unidade 1 da Enap, uma pessoa soletra seu nome. A outra pede educadamente que repita mais devagar. A primeira repete e, ao final do atendimento, agradece. A trilha adapta essa situação para uma conversa entre colegas no primeiro dia de aula. [Enap, *Pratique o diálogo*, p. 15](https://clubedelibras.ufc.br/wp-content/uploads/2022/10/cursobasicoenap-apostila-libras.pdf#page=15)

O roteiro em português para orientar o exercício é simples. Uma pessoa dá bom dia e se apresenta. A outra pede que repita o nome, por favor. A primeira soletra de novo e a segunda agradece. As falas em Libras terão demonstrações revisadas no contexto da conversa.

## Aulas da trilha em Praticar

| Aula | O que a pessoa pratica | Atividade para concluir |
| --- | --- | --- |
| 1. Soletrar o próprio nome | Observar a datilologia de um nome curto e praticar as letras do nome que escolher. | Assistir à soletração de um nome de exemplo, identificar qual foi mostrado e reproduzir o próprio nome no seu ritmo. |
| 2. Dar bom dia e se apresentar | Usar “Bom dia” ao chegar e combinar a apresentação com a soletração do nome. | Reconhecer a saudação em um encontro pela manhã e ensaiar a apresentação com seu nome ou um nome fictício. |
| 3. Pedir que repitam, por favor | Usar “Por favor” em um pedido de repetição quando não se entende um nome. | Escolher a resposta para a situação, observar a demonstração e repetir o pedido. |
| 4. Agradecer | Usar “Obrigado” ou “Obrigada”, conforme a legenda em português, após receber ajuda. | Identificar o momento de agradecer e praticar o sinal em resposta à repetição do nome. |
| 5. Fazer uma primeira conversa | Juntar saudação, apresentação, soletração, pedido e agradecimento. | Observar o diálogo, escolher as respostas em cada momento e ensaiar um dos papéis. |

## Ordem de implementação e aceite

- [x] **Primeira entrega.** As aulas 1 e 2 reutilizam o avatar, a soletração e a apresentação de M9. É possível repetir a demonstração, ajustar a velocidade e ensaiar com um nome escolhido. [Soletração e apresentação](../src/translate.js)
- [x] **Cortesia.** As aulas 3 e 4 usam clipes do avatar para “Repetir”, “Por favor” e “Obrigado”. As fontes externas ficam em **Saiba mais**. [Animações e fontes](animacoes.md#cortesia-e-primeira-conversa)
- [x] **Conversa.** A aula 5 reproduz os quatro turnos no avatar, com controles para rever uma fala ou a conversa completa. As cinco aulas oferecem feedback e nova tentativa.
- [ ] **Revisão linguística.** Revisar com pessoas fluentes em Libras as configurações de mão, as trajetórias, os marcadores não manuais e a composição dos turnos.
- [x] **Aceite no Chromium.** O teste conclui as cinco aulas sem câmera, verifica uma resposta incorreta e uma nova tentativa, recarrega a página e retoma a trilha com o progresso salvo. Também verifica a interface a 320 px, a Área Livre com 27 letras e o acesso aos exercícios com câmera. [Teste da trilha](../tests/e2e/lessons.test.mjs)
