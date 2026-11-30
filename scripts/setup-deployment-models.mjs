import { createHash } from 'node:crypto'
import { access, mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const localDirectory = process.argv[2]
const remoteDirectory = process.env.LIBRASIA_MODELS_BASE_URL
const output = new URL('../dist/models/', import.meta.url)

if (localDirectory || remoteDirectory) {
  await access(new URL('../dist/index.html', import.meta.url))
  const hashes = await readFile(new URL('../ml/evidence/demonstracao-modelos.sha256', import.meta.url), 'utf8')
  const files = hashes.trim().split(/\r?\n/u).map(line => {
    const entry = /^([a-f0-9]{64}) {2}([a-z0-9-]+\.(?:json|onnx))$/u.exec(line)
    if (!entry) throw new Error('A lista de SHA-256 dos modelos está inválida.')
    return { expected: entry[1], name: entry[2] }
  })

  const readModel = localDirectory
    ? name => readFile(resolve(localDirectory, name))
    : fromRemoteDirectory(remoteDirectory)
  const verified = await Promise.all(files.map(async ({ name, expected }) => {
    const bytes = await readModel(name)
    const actual = createHash('sha256').update(bytes).digest('hex')
    if (actual !== expected) throw new Error(`O SHA-256 de ${name} diverge dos pesos da demonstração.`)
    return { name, bytes }
  }))

  await mkdir(output, { recursive: true })
  await Promise.all(verified.map(({ name, bytes }) => writeFile(new URL(name, output), bytes)))
  console.log(`${verified.length} arquivos verificados em dist/models/.`)
} else {
  console.log('Pesos de demonstração não configurados. Para incluí-los no deploy, defina LIBRASIA_MODELS_BASE_URL.')
}

function fromRemoteDirectory(source) {
  const base = new URL(source)
  if (base.protocol !== 'https:' || base.search || base.hash || base.username || base.password) {
    throw new Error('LIBRASIA_MODELS_BASE_URL deve ser uma URL HTTPS de diretório.')
  }
  if (!base.pathname.endsWith('/')) base.pathname += '/'

  return async name => {
    const response = await fetch(new URL(name, base), { redirect: 'error', signal: AbortSignal.timeout(45_000) })
    if (!response.ok) throw new Error(`Não foi possível baixar ${name} (HTTP ${response.status}).`)
    return Buffer.from(await response.arrayBuffer())
  }
}
