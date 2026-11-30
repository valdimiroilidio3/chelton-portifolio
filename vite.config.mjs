// Configuração mínima do Vite para este projeto estático (index.html + public/).
// O build (`vite build`) não precisa de plugins; as opções abaixo afetam apenas
// o servidor local/preview, para aceitar o host proxy do ambiente de preview.
import { defineConfig } from "vite";

export default defineConfig({
  server: { host: true },
  preview: { host: true, allowedHosts: true },
});
