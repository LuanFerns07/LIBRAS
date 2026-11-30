# Prévia e publicação web

A aplicação permanece local nesta rodada, conforme orientação dos responsáveis em 26/11/2026. O [README](../README.md) apresenta o comando de execução no Linux. Use este roteiro quando houver autorização para hospedar a aplicação.

O LibrasIA é uma aplicação Vite estática. O repositório inclui `vercel.json` para usar `npm ci`, preparar o extrator MediaPipe e servir `dist/`. A câmera só é solicitada depois de uma ação, sem microfone. O build configura o compartilhamento da câmera com a própria origem e restringe conexões à mesma origem.

A prévia local do Vite aplica os mesmos cabeçalhos da Vercel para testar o carregamento de WebAssembly e o acesso à câmera com a política de segurança de produção.

No celular, a barra inferior abre **Aulas**, **Tradutor**, **Área livre** e **Saiba mais**. As abas internas mantêm vídeo, avatar, atividades e texto acessíveis na mesma aplicação estática. Os endereços usam fragmentos (`#area-livre` e `#praticar/meu-nome`), por isso abrir ou recarregar uma aula usa o mesmo `index.html` na Vercel.

O MediaPipe usa o [Holistic Landmarker float16/1 indicado pelo exemplo do Google](https://github.com/google-ai-edge/mediapipe-samples-web/blob/main/src/tasks/holistic-landmarker.ts). O instalador verifica o SHA-256 `e2dab61191e2dcd0a15f943d8e3ed1dce13c82dfa597b9dd39f562975a50c3f8` e copia o runtime WebAssembly da versão fixada no lockfile. O site busca a cópia local do extrator ao iniciar o reconhecimento. Para usar um arquivo já baixado, defina `LIBRASIA_HOLISTIC_FILE` antes de `npm run setup:vision`.

## Prévia

1. Com a demonstração local validada e as autorizações dos responsáveis, prepare um ambiente de prévia na Vercel com Node 22 a partir da revisão verificada da `main`. Use a mesma revisão ao promover a compilação para produção. [Deploy a partir de Git na Vercel](https://vercel.com/docs/git)
2. Para publicar o reconhecimento, disponibilize os 12 arquivos aprovados para distribuição em um diretório HTTPS e configure `LIBRASIA_MODELS_BASE_URL` nas variáveis do ambiente de prévia. O build confere os hashes e inclui os arquivos em `dist/models/`. Sem essa configuração, o build da Vercel instala o rastreador de mãos, e os pesos de reconhecimento podem ser acrescentados ao artefato antes do deploy. [Lista de hashes](../ml/evidence/demonstracao-modelos.sha256)
3. Teste a URL HTTPS de prévia no PC, no Chrome para Android e no Safari para iOS, em aparelhos reais. Anote versão do sistema, navegador, modelo, data, commit e URL para cada aparelho.
4. Em cada aparelho, confirme a animação 3D, alfabeto, soletração, etapas da lição e área livre. Conceda e negue a permissão de câmera. Mude de aba, retorne e reative a câmera. Confira se a tentativa incerta preserva a transcrição. Edite o texto e tente ler com uma voz local pt-BR.
5. Na aba Rede, confirme status HTTP e tipo dos arquivos `.task`, `.onnx` e `.wasm` e confirme que o site não envia imagens ou pontos da webcam. Meça mediana e p95 entre o fim da tentativa e a decisão, com o avatar em execução.
6. Depois do aceite da prévia, valide os mesmos fluxos essenciais na produção e inclua a URL no README.

Para reproduzir a etapa dos modelos com arquivos locais, rode `npm run setup:deployment-models -- /caminho/dos/modelos/aprovados` depois de `npm run build`. O navegador lê esses arquivos na origem que hospeda o LibrasIA.

## Verificação local de M11

Em 30/11/2026, o comando de build configurado em `vercel.json` passou em uma cópia limpa com Node 22 e uma origem HTTPS de teste. Os 12 arquivos resultantes passaram na conferência de SHA-256. Um ONNX adulterado fez o build recusar a instalação antes de gravar os pesos. O Chromium verificou toque, abas a 320 px, leitura de B com gravação e liberação da câmera ao trocar de painel. O WebKit percorreu Aulas, Tradutor, Área livre e Saiba mais com perfis de iPhone em retrato e paisagem. [Teste móvel](../tests/e2e/mobile.test.mjs)

O Chromium no Linux percorreu Praticar, Alfabeto, Tradutor, Área livre e Saiba mais por toque em 320 px e abriu o Alfabeto por toque em 390 px. A Área livre ativou a câmera por toque, manteve a mesma trilha ao girar a janela para 840 × 390 px e a liberou ao sair. O ensaio usou a câmera de teste do Chromium. [Teste de toque e rotação](../tests/e2e/browser.test.mjs)

O servidor local retornou HTML, ONNX, MediaPipe e WebAssembly com os tipos de conteúdo previstos e os cabeçalhos de segurança de `vercel.json`. Os registros ficam em `data/evidence/demonstracao/m11-local/`. A publicação e os testes em aparelhos Android e iPhone reais continuam nas pendências. [Checklist de M11](pendencias-futuras.md#m8-a-m11--piloto-cobertura-dados-contínuos-e-publicação)

## Registro por aparelho

| Plataforma | Aparelho e navegador | Câmera e retomada | Avatar e soletração | Reconhecimento e voz | Latência e evidência |
| --- | --- | --- | --- | --- | --- |
| PC | Pendente | Pendente | Pendente | Pendente | Pendente |
| Android | Pendente | Pendente | Pendente | Pendente | Pendente |
| iOS | Pendente | Pendente | Pendente | Pendente | Pendente |
