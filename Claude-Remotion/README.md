# Claude-Remotion

Vídeos feitos com [Remotion](https://www.remotion.dev) (vídeo criado com código React).

## Pastas

| Pasta | Para quê | Regra |
|---|---|---|
| `originais/` | Arquivos brutos (vídeos gravados, primeira versão) | **Nunca editar nem apagar.** Só copiar daqui. |
| `assets/` | Imagens, logos, músicas, fontes usadas nos vídeos | No código: `staticFile("logo.png")` |
| `projeto/` | O código do vídeo (Remotion) | É aqui que se mexe |
| `entregas/` | Vídeos prontos para publicar | Gerados pelo comando abaixo |

## Comandos (rodar dentro de `projeto/`)

| O que fazer | Comando |
|---|---|
| Instalar (só na 1ª vez) | `npm install` |
| Gerar o vídeo MP4 | `npm run renderizar` → `entregas/ola.mp4` |
| Abrir o editor visual | `npm run estudio` |

## Conferir se o original está intacto

```
cd originais && sha256sum -c ola.mp4.sha256
```
Deve responder `ola.mp4: OK`.

## Onde mexer no vídeo

- `projeto/src/Ola.tsx` → texto, cores, animação.
- `projeto/src/Raiz.tsx` → tamanho (1080×1920), duração (90 quadros) e FPS (30).
