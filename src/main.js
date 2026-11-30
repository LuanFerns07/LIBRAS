import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'
import './styles.css'
import { mountReferences } from './references.js'
import { getTheme, mountShell, navigate, setTheme } from './shell.js'
import { mountProfile } from './profile.js'
import { mountSetup } from './setup.js'
import { mountFree } from './views/free.js'
import { mountLessons } from './views/lessons.js'
import { mountPractice } from './views/practice.js'
import { mountTranslator } from './views/translator.js'

const root = document.querySelector('#app')
const main = mountShell(root)
const loadPlayer = () => import('./avatar/player.js').then(runtime => runtime.createPlayer)
const setup = mountSetup(root, { getTheme, setTheme, loadPlayer })
root.querySelectorAll('[data-open-setup]').forEach(button => button.addEventListener('click', () => setup.open()))
const profile = mountProfile(root)
root.querySelectorAll('[data-open-profile]').forEach(button => button.addEventListener('click', () => profile.open()))
const freeDraft = { text: '' }
const openEngine = mode => import('./recognition/engine.js')
  .then(runtime => mode === 'letter' ? runtime.openAlphabetEngine() : runtime.openEngine())

navigate(root, main, {
  praticar: (container, section) => section === 'exercicios'
    ? mountPractice(container, { loadPlayer, openEngine })
    : mountLessons(container, loadPlayer, section),
  tradutor: container => mountTranslator(container, loadPlayer),
  'area-livre': container => mountFree(container, { loadPlayer, openEngine, draft: freeDraft }),
  'saiba-mais': mountReferences,
})
