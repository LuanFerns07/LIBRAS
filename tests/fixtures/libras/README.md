# Vídeos de regressão do alfabeto

Estes vídeos são fixtures de câmera para os testes de integração do rastreador e do reconhecedor em Chromium. Os arquivos ficam versionados para que a validação não dependa de downloads nem de uma webcam física.

| Arquivo | Cenário | Origem e licença |
| --- | --- | --- |
| `hand-overlay-closeup.y4m` | Mãos ampliadas para ocupar a câmera, oclusão temporária e retorno; verifica a continuidade de cada cor e o alinhamento dos pontos. | Recorte de `clad-dev-58a`, do Complex and Long Activities Dataset. Autoria: Jawad Tayyub, Majd Hawasly e Anthony G. Cohn, University of Leeds. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Derivado com desaceleração, corte ampliado da região das mãos, marcador de fase e uma oclusão de teste. |
| `alphabet-b-ufsm.y4m` | Letra B em Área Livre; verifica a leitura ao vivo, a permanência dos pontos e a integração com a transcrição. | Trecho do vídeo *Alfabeto*, do Libras ON/Núcleo de Acessibilidade da Universidade Federal de Santa Maria. Câmera e edição: Matheus Fighera; produção: Ronaldo Palma. [Fonte original](https://ntetube.nte.ufsm.br/v/1527000916). Derivado redimensionado e convertido para Y4M; distribuído sob [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). |

## Executar localmente

Na raiz do repositório, gere a build com os modelos locais e abra a prévia:

```sh
npm run build
npm run setup:deployment-models -- data/releases/librasia-fcd543c/site/models
npm run preview -- --host 127.0.0.1
```

Em outro terminal, execute os cenários gravados:

```sh
LIBRASIA_TEST_URL=http://127.0.0.1:4173/ \
  node --test tests/e2e/hand-overlay-live.test.mjs tests/e2e/alphabet-live.test.mjs
```

Por padrão, os testes usam os dois vídeos desta pasta. As variáveis `LIBRASIA_TEST_HAND_VIDEO`, `LIBRASIA_TEST_CLOSEUP_VIDEO` e `LIBRASIA_TEST_LETTER_VIDEO` ainda podem selecionar outros recortes locais.
