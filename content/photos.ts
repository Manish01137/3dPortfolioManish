/** Atmosphere photos from Unsplash (free Unsplash licence), not client work. Swap a file in /public/photos to change one. */
export const photos = {
  city: { src: "/photos/city.webp", alt: "" }, // images.unsplash.com/photo-1451187580459-43490279c0fa
  store: { src: "/photos/store.webp", alt: "" }, // images.unsplash.com/photo-1472851294608-062f824d29cc
  desk: { src: "/photos/desk.webp", alt: "" }, // images.unsplash.com/photo-1555066931-4365d14bab8c
  discover: { src: "/photos/discover.webp", alt: "" }, // images.unsplash.com/photo-1454165804606-c3d57bc86b40
  design: { src: "/photos/design.webp", alt: "" }, // images.unsplash.com/photo-1581291518857-4e27b48ff24e
  build: { src: "/photos/build.webp", alt: "" }, // images.unsplash.com/photo-1461749280684-dccba630e2f6
  sky: { src: "/photos/sky.webp", alt: "" }, // images.unsplash.com/photo-1419242902214-272b3f66ee7a
} satisfies Record<string, { src: string; alt: string }>;
export type Photo = keyof typeof photos;
