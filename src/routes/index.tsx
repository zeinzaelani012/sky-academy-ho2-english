import { createFileRoute } from "@tanstack/react-router";
import { Academy } from '@/game/academy';

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: 'Sky Academy: My Classes — Chapter 1' },
    { name: 'description', content: 'A teacher-led classroom adventure across eight floating learning islands. Explore, learn, and celebrate together in Sky Academy.' },
    { property: 'og:title', content: 'Sky Academy: My Classes — Chapter 1' },
    { property: 'og:description', content: 'An original whole-class learning adventure with eight floating islands, teamwork, and a clockwork observatory.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Academy,
});
