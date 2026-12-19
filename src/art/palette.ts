// Canvas textures and baked vertex colors don't inherit CSS custom properties.
// Keep them independent from the temporary light/dark sections and stage lights.
export const brand = {
  primary: '#9747FF',
  primaryDark: '#6528C7',
  black: '#101010',
  white: '#F8F7F2',
  gray: '#252525',
  muted: '#C3C2BD',
} as const

const hex = (color: string) => Number.parseInt(color.slice(1), 16)

export const pigment = {
  primary: hex(brand.primary),
  primaryDark: hex(brand.primaryDark),
  black: hex(brand.black),
  white: hex(brand.white),
  gray: hex(brand.gray),
  muted: hex(brand.muted),
  rim: 0xD3BBFF,
}
