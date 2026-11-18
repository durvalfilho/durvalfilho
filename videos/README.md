# videos

Pasta para criar vídeos com [Remotion](https://www.remotion.dev) (vídeos feitos com código React).

## Comandos

| O que fazer | Comando |
|---|---|
| Instalar (só na 1ª vez) | `npm install` |
| Gerar o vídeo MP4 | `npm run renderizar` → arquivo em `saida/ola.mp4` |
| Abrir o editor visual | `npm run estudio` (precisa de um computador ou de preview no navegador) |

## Onde mexer

- `src/Ola.tsx` → o conteúdo do vídeo (texto, cores, animação).
- `src/Raiz.tsx` → tamanho (1080×1920, vertical), duração (90 quadros) e FPS (30).
