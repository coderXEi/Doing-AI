import { defineConfig, loadEnv } from 'vite'
import path from 'path'

import createVitePlugins from './vite/plugins'

// Enable hash for bundled files
const outputHash = true

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd())
  const { VITE_APP_ENV, VITE_APP_BASE_API, VITE_APP_PROXY_HOST } = env
  return {
    // URL for production and development environments.
    // By default, vite assumes your app is deployed at the root path of a domain
    // e.g. https://www.ruoyi.vip/. If deployed on a sub-path, specify it here. For example, if deployed at https://www.ruoyi.vip/admin/, set baseUrl to /admin/.
    base: VITE_APP_ENV === 'production' ? '/' : '/',
    plugins: createVitePlugins(env, command === 'build'),
    resolve: {
      // https://cn.vitejs.dev/config/#resolve-alias
      alias: {
        // Set path
        '~': path.resolve(__dirname, './'),
        // Set alias
        '@': path.resolve(__dirname, './src')
      },
      // https://cn.vitejs.dev/config/#resolve-extensions
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue']
    },
    // Vite server configuration
    server: {
      port: 8888,
      host: true,
      open: true,
      proxy: {
        // https://cn.vitejs.dev/config/#server-proxy
        [VITE_APP_BASE_API]: {
          target: VITE_APP_PROXY_HOST,
          changeOrigin: true,
          rewrite: (p) => p.replace(new RegExp('^' + VITE_APP_BASE_API), '')
        }
      }
    },
    build: {
      assetsDir: 'static',
      // Chunk size warning limit during build (in kbs)
      chunkSizeWarningLimit: 20480,
      // Enable/disable CSS code splitting during build
      cssCodeSplit: true,
      // Output directory for production build
      outDir: 'dist',
      // Enable/disable gzip compressed size reporting
      reportCompressedSize: false,
      rollupOptions: {
        onwarn: () => {
          return
        },
        output: {
          chunkFileNames: outputHash ? 'static/js/[name]-[hash].js' : 'static/js/[name].js',
          entryFileNames: outputHash ? 'static/js/[name]-[hash].js' : 'static/js/[name].js',
          assetFileNames: outputHash ? 'static/[ext]/[name]-[hash].[ext]' : 'static/[ext]/[name].[ext]',
          manualChunks: {
            'element-plus': ['element-plus'],
            echarts: ['echarts'],
            vuedraggable: ['vuedraggable']
          }
        }
      },
      // Minifier: boolean | 'terser' | 'esbuild'
      minify: 'esbuild',
      target: 'es2015',
      sourcemap: false
    },
    //fix:error:stdin>:7356:1: warning: "@charset" must be the first rule in the file
    css: {
      postcss: {
        plugins: [
          {
            postcssPlugin: 'internal:charset-removal',
            AtRule: {
              charset: (atRule) => {
                if (atRule.name === 'charset') {
                  atRule.remove()
                }
              }
            }
          }
        ]
      },
      preprocessorOptions: {
        scss: {
          sassOptions: { outputStyle: 'compressed' }
        }
      },
      devSourcemap: true
    }
  }
})
