# LibrasIA

O LibrasIA é uma iniciativa educacional sem fins lucrativos, desenvolvida por Luan Fernandes e Wellington Sales.

O protótipo web reúne uma trilha de aulas de Libras, prática com câmera, consulta ao alfabeto e demonstração de frases do catálogo.

## Como começar

A prévia deste PC roda no Chromium na porta 4205. [Abrir LibrasIA](http://127.0.0.1:4205/) · [Reabrir o pacote local](docs/previa-estavel.md#prévia-da-sequência-atual)

### Executar neste Linux

Use Node.js 22.12 ou superior, ou Node.js 20 a partir da versão 20.19, com npm. Para o avatar 3D, abra o app no Chromium com WebGL 2.

Rode o script a partir da raiz do repositório.

```bash
./scripts/executar-local.sh
```

O script prepara as dependências e os arquivos de visão e usa os pesos já disponíveis neste Linux. Abra a URL indicada no terminal, por padrão `http://127.0.0.1:4173/`. Use Ctrl+C no terminal para encerrar.

O avatar e as atividades de observação funcionam sem câmera. Para reproduzir a demonstração completa com reconhecimento de sinais e letras, use o comando abaixo com os pesos verificados em `data/models`. Os pesos ficam fora do Git. O guia explica como reutilizá-los de um pacote local ou reproduzi-los. [Pesos e pacote da demonstração](docs/previa-estavel.md#recompilar-com-os-modelos-verificados)

```bash
LIBRASIA_DEMONSTRACAO=1 ./scripts/executar-local.sh
```

### Primeira sessão

1. Em **Antes de começar**, informe como quer ser chamado. Ajuste os pontos das mãos, o personagem e o tema, se quiser. A câmera é opcional nessa tela. Clique em **Começar a praticar**. Você pode rever essas opções em **Configurações**.
2. Em **Aulas**, abra **Começar primeira aula**. A trilha **Primeiro encontro** passa por soletração do nome, bom dia, apresentação, pedido de repetição e agradecimento. No celular, alterne entre **Demonstração**, **Atividade** e **Ensaio**. Para usar a webcam nos exercícios guiados, abra **Abrir exercícios com câmera**.
3. Em **Área livre**, use **Câmera** para a leitura ao vivo, **Alfabeto** para rever uma das 27 letras no avatar e **Transcrição** para editar e ouvir o texto. No celular, a câmera desliga ao mudar de aba dentro da Área livre. Adicione as letras ao texto enquanto estiver na aba **Câmera**. [Abrir Área livre](http://127.0.0.1:4205/#area-livre)
4. Em **Tradutor**, experimente “Bom dia, meu nome é Ana” ou marque **Soletrar como nome** e digite um nome. Clique em **Gerar demonstração**.

## Roadmap e documentação

![Painel de status dos marcos do LibrasIA. A versão em texto está no roadmap.](assets/status.svg)

[Roadmap e critérios de aceite](ROADMAP_LIBRASIA.md) · [Prioridades da retomada](ROADMAP_LIBRASIA.md#prioridades-da-retomada) · [Prompt de implementação](PROMPT_LIBRASIA.md)

[Roadmap da trilha inicial de aulas de Libras](docs/roadmap-aulas-libras.md)

[Referências, bases e consultas](docs/referencias.md)

[Pendências para próximas versões](docs/pendencias-futuras.md)

[Checklist da inscrição no prêmio](ROADMAP_LIBRASIA.md#checklist-da-inscrição) · [Preparação do memorial e dos anexos](docs/inscricao.md)

[Pacotes e demonstrações anteriores](docs/previa-estavel.md) · [Verificação dos pontos das mãos](docs/teste-pontos-ao-vivo.md) · [Pesquisa em sinalização contínua](docs/sinalizacao-continua.md)

## Desenvolvimento

```bash
npm ci
npm run setup:vision
npm run dev
```

Abra a URL de localhost indicada pelo Vite. Conceda acesso à webcam apenas ao ativar a câmera dentro da prática ou da área livre. O navegador exige localhost ou HTTPS para capturar vídeo.

Para habilitar o reconhecimento de sinais em **Praticar** no Vite, instale o classificador combinado já preparado. [Treinamento e avaliação](docs/avaliacao.md#modelo-combinado-na-partição-reservada)

```bash
npm run setup:model -- data/models/isolated-combined
```

Os pontos da câmera são processados no dispositivo. Os sinais e as dicas da lição estão em revisão linguística. Para a leitura de letras com os pesos verificados, use a execução local da demonstração. [Modelo do alfabeto](docs/dados-alfabeto.md)

Na demonstração, o modelo combinado reconhece Cinco, Espelho, Amarelo e Aluno. Na partição reservada do MINDS-Libras, acertou 32 de 33 clipes dos sinais suportados e aceitou um de 18 negativos. Em 19 recortes externos, a verificação da posição da mão em Aluno reduziu os falsos aceites de seis para cinco. A transição de Sete para Oito ainda foi aceita como Cinco. A avaliação na webcam com participantes independentes e a revisão das dicas continuam pendentes. [Avaliação do modelo combinado](docs/avaliacao.md#modelo-combinado-na-partição-reservada) · [Recortes externos e verificação de Aluno](docs/negativos.md#verificação-de-aluno-pela-posição-da-mão)

O estudo de sinalização contínua usa dados de frases e anotações temporais em experimentos locais de pesquisa. [Método e resultados](docs/sinalizacao-continua.md)

No PC de referência com Linux, Chromium e webcam Acer, o Speech Dispatcher lista a voz local pt-BR do eSpeak NG. Se o navegador não apresentar essa voz, abra um perfil dedicado com a integração do Speech Dispatcher:

```bash
chromium --enable-speech-dispatcher --user-data-dir="$PWD/.cache/chromium-librasia" http://127.0.0.1:4173/
```

A transcrição fica disponível para edição quando a voz falha. Se o texto mudar durante a leitura, a voz para. Use **Ouvir** para ler a versão atualizada. A transcrição acompanha a navegação entre as telas até a aba ser recarregada ou fechada.

## Verificar e compilar

```bash
npm test
python3 -m unittest discover -s tests -p 'test_*.py'
npm run build
npm run check:status
npm run preview
```

O build gera `dist/`. Use `npm run preview` para verificar essa versão em localhost. O comando de painel requer Python 3.

O roteiro de validação registra a versão de cada ensaio no Chromium e descreve como preparar câmera, voz local e vídeos de teste. [Preparação dos vídeos e comando do ensaio](docs/roteiro-validacao.md#roteiro-integrado-em-uma-sessão-do-chromium)

Os procedimentos e os resultados da revisão técnica estão no roteiro de validação. O pacote local da demonstração inclui a ficha para sessões com participantes. [Roteiro e resultados](docs/roteiro-validacao.md) · [Abrir ficha local](http://127.0.0.1:4177/validacao/) · [Instruções da ficha](docs/validacao-ao-vivo.md)

O desenvolvimento segue na `main`. Os commits agrupam as mudanças verificadas de um marco ou meia etapa, com push no remoto do projeto. Vídeos, pesos pesados, documentos pessoais e credenciais ficam fora do Git.

## Atualizar o painel

Altere a coluna **Status** do roadmap para **A fazer**, **A testar** ou **Pronto**. Gere o SVG e inclua os dois arquivos no mesmo commit.

```bash
python3 scripts/update_status.py
```

O GitHub Actions verifica se o SVG corresponde ao roadmap. Para rodar a mesma verificação localmente, use `python3 scripts/update_status.py --check`.
