/** Atmosphere photos (not client work). Swap a file in /public/photos or a path here to change one. */
export const photos = {
  city: { src: "/projects/mershiltech/scene.webp", alt: "" },
  store: { src: "/projects/veloura-jewels/scene.webp", alt: "" },
  desk: { src: "/projects/joinetra/scene.webp", alt: "" },
  discover: { src: "/projects/staylia-dxb/scene.webp", alt: "" },
  design: { src: "/projects/zevolution/scene.webp", alt: "" },
  build: { src: "/projects/go-everywhere-trips/scene.webp", alt: "" },
} satisfies Record<string, { src: string; alt: string }>;
export type Photo = keyof typeof photos;
