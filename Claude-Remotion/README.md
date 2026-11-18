# Claude-Remotion

Vídeos feitos com [Remotion](https://www.remotion.dev) (vídeo criado com código React).

## Pastas

| Pasta | Para quê | Regra |
|---|---|---|
| `1-originais/` | Arquivos brutos (vídeos gravados, primeira versão) | **Nunca editar nem apagar.** Só copiar daqui. |
| `2-assets/` | Imagens, logos, músicas, fontes usadas nos vídeos | No código: `staticFile("logo.png")` |
| `3-projeto/` | O código do vídeo (Remotion) | É aqui que se mexe |
| `4-entregas/` | Vídeos prontos para publicar | Gerados pelo comando abaixo |

## Comandos (rodar dentro de `3-projeto/`)

| O que fazer | Comando |
|---|---|
| Instalar (só na 1ª vez) | `npm install` |
| Gerar o vídeo MP4 | `npm run renderizar` → `4-entregas/ola.mp4` |
| Abrir o editor visual | `npm run estudio` |

## Conferir se o original está intacto

```
cd 1-originais && sha256sum -c ola.mp4.sha256
```
Deve responder `ola.mp4: OK`.

## Onde mexer no vídeo

- `3-projeto/src/Ola.tsx` → texto, cores, animação.
- `3-projeto/src/Raiz.tsx` → tamanho (1080×1920), duração (90 quadros) e FPS (30).
