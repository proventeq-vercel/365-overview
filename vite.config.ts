import { readFileSync } from 'node:fs'
import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { helpLlms } from './src/help-center/vitePlugin'
import { HELP_LLMS, HELP_SECTIONS } from './src/app/help/helpSections'
import { helpBoot } from './src/app/help/helpBoot'
import { HELP_PATH } from './src/config/helpPath'
import { readFeatures } from './src/config/featureFlags'
import { mockFreeBuild } from './src/config/mockFreeBuild'

const staticWebAppConfig: { globalHeaders: Record<string, string> } = JSON.parse(
  readFileSync(path.resolve(__dirname, 'public/staticwebapp.config.json'), 'utf8'),
)

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const viteEnv = loadEnv(mode, __dirname)
  const features: ReadonlySet<string> = readFeatures(viteEnv.VITE_FEATURES)
  return {
    preview: { headers: staticWebAppConfig.globalHeaders },
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
      helpLlms({
        dir: path.resolve(__dirname, 'docs/help'),
        sections: HELP_SECTIONS,
        basePath: HELP_PATH,
        ...HELP_LLMS,
        enabled: (feature) => features.has(feature),
      }),
      helpBoot({ entry: 'src/app/help/HelpPage.tsx' }),
      ...(viteEnv.VITE_USE_MOCK === 'true' ? [] : [mockFreeBuild()]),
    ],
    resolve: {
      alias: { '@': path.resolve(__dirname, './src') },
    },
  }
})
