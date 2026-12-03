import { readFile, writeFile, mkdtemp, rm, copyFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const site = fileURLToPath(new URL('.', import.meta.url))
const web = resolve(process.argv[2] ?? join(site, '../orchestra/web'))
const require = createRequire(join(web, 'package.json'))
const { build } = await import(pathToFileURL(require.resolve('vite')))
const { default: vue } = await import(pathToFileURL(require.resolve('@vitejs/plugin-vue')))
const temporary = await mkdtemp(join(web, '.landing-sync-'))

try {
  const source = await readFile(join(web, 'src/views/LandingView.vue'), 'utf8')
  const setupGuide = 'https://gitee.com/depthwood/orchestra#快速开始'
  const landing = source
    .replaceAll('src="/orchestra-logo.svg"', `:src="'./orchestra-logo.svg'"`)
    .replaceAll('href="/"', 'href="./"')
    .replaceAll('<router-link', '<a')
    .replaceAll('</router-link>', '</a>')
    .replaceAll(' :to="workspaceTarget"', ' :href="workspaceTarget"')
    .replaceAll('进入工作台', '部署工作台')
    .replace('>工作台</a>', '>部署工作台</a>')
    .replace(/const workspaceTarget = [^\r\n]+/, 'const workspaceTarget = ' + JSON.stringify(setupGuide))
    .replace(/(<div class="hero-actions">[\s\S]*?)(\r?\n +<\/div>)/, '$1\n              <a class="secondary-button" href="#cases">查看产品案例</a>$2')
  const app = await readFile(join(web, 'src/App.vue'), 'utf8')
  const theme = app.split('<style>')[1].split('</style>')[0]
  await writeFile(join(temporary, 'LandingView.vue'), landing)
  await writeFile(join(temporary, 'theme.css'), theme)
  await writeFile(join(temporary, 'entry.js'), [
    "import { createApp } from 'vue'",
    "import './theme.css'",
    "import LandingView from './LandingView.vue'",
    "const scheme = window.matchMedia('(prefers-color-scheme: dark)')",
    "const setTheme = () => { document.documentElement.dataset.theme = scheme.matches ? 'dark' : 'light' }",
    'setTheme()',
    "scheme.addEventListener('change', setTheme)",
    "createApp(LandingView).mount('#app')",
  ].join('\n'))

  const result = await build({
    root: web,
    configFile: false,
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    plugins: [vue({ template: { transformAssetUrls: false } })],
    resolve: { alias: { '@': join(web, 'src') } },
    build: {
      write: false,
      lib: { entry: join(temporary, 'entry.js'), name: 'OrchestraLanding', formats: ['iife'], fileName: () => 'script.js', cssFileName: 'styles' },
    },
  })
  for (const output of result.flatMap(buildResult => buildResult.output)) {
    await writeFile(join(site, output.fileName), output.type === 'chunk' ? output.code : output.source)
  }
  await copyFile(join(web, 'public/orchestra-logo.svg'), join(site, 'orchestra-logo.svg'))
} finally {
  // Only this run's temporary files are present in the generated directory.
  await rm(temporary, { recursive: true, force: true })
}
