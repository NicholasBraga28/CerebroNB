import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { apiDoCerebro } from './api.js'

const gerador = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'painel.ps1')

// Cada pedido de /dados.json roda o painel.ps1 antes de o Vite servir o
// arquivo de public/ - no maximo uma vez a cada 5 s. Assim `npm run dev`
// e o unico comando: nao precisa de um vigia rodando ao lado.
function dadosAoVivo() {
  let ultimo = 0
  let rodando = null
  const gerar = () => new Promise(fim => {
    execFile('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', gerador],
      { windowsHide: true },
      erro => { if (erro) console.warn('[painel] gerador falhou:', erro.message); fim() })
  })

  return {
    name: 'dados-ao-vivo',
    configureServer(server) {
      server.middlewares.use('/dados.json', async (req, res, next) => {
        if (Date.now() - ultimo > 5000) {
          rodando ??= gerar().finally(() => { ultimo = Date.now(); rodando = null })
          await rodando
        }
        res.setHeader('Cache-Control', 'no-store')
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), dadosAoVivo(), apiDoCerebro()],
  // cors: false — outra página em localhost não lê a atividade das sessões.
  // strictPort — em outra porta, a checagem de origem da api.js recusaria todo pedido.
  server: { host: '127.0.0.1', port: 8765, strictPort: true, cors: false },
})
