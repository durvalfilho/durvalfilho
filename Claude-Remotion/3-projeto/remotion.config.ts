import { Config } from "@remotion/cli/config";
import fs from "fs";

// Usa o navegador já instalado no ambiente de nuvem, se existir.
// Em outro computador, o Remotion baixa o dele sozinho.
const navegador =
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (fs.existsSync(navegador)) {
  Config.setBrowserExecutable(navegador);
}

// Imagens, músicas e fontes ficam na pasta "2-assets" (use staticFile("nome.png")).
Config.setPublicDir("../2-assets");
