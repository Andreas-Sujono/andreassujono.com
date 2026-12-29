# Andreas Sujono - portfolio

A pixel Japanese street in 3D. Scrolling walks the character past three stores to a shrine. Objects in every store can be clicked.

## Run

- `npm run dev` starts the site.
- `npm run build` creates the static files in `dist`.

## Where to change things

- `src/content.ts` holds all the text, companies and links.
- `src/journey/journey.ts` holds the scroll timeline: when the character walks, enters and leaves.
- `src/scene/Interiors.tsx` holds the inside of each store.
- `src/scene/Train.tsx` holds the pixel train.
- `src/scene/Life.tsx` holds the idle movement: clouds, birds, petals, fireflies and people.
- `src/scene/sprites.ts` holds the characters, drawn as text grids.
- `src/ui/demos` holds the components that run on the arcade machines.

To add job details, fill in `role`, `period` and `work` for each company in `src/content.ts`.

Company logos are transparent images in `public/logos`. The Native logo's white text is recoloured dark so it shows on the light boards.
