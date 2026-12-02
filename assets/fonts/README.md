# Font per le immagini generate

File usati **solo in fase di build** da `next/og` per generare l'immagine Open Graph
(`src/app/(it)/opengraph-image.tsx`). Non vengono serviti ai visitatori: il sito usa
`next/font` (vedi `src/lib/fonts.ts`).

| File                        | Famiglia      | Peso |
| --------------------------- | ------------- | ---- |
| `SpaceGrotesk-Medium.ttf`   | Space Grotesk | 500  |
| `SpaceGrotesk-SemiBold.ttf` | Space Grotesk | 600  |
| `Inter-Medium.ttf`          | Inter         | 500  |

Sono sottoinsiemi di Google Fonts limitati ai caratteri latini di base e alle lettere
accentate italiane. Se un testo dell'immagine usa caratteri diversi, rigenerarli.

Licenza: SIL Open Font License 1.1 — vedi `SpaceGrotesk-OFL.txt` e `Inter-OFL.txt`.
