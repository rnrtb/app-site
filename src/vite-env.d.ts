/// <reference types="vite/client" />

declare module 'virtual:image-sizes' {
  const sizes: Record<string, [width: number, height: number] | undefined>
  export default sizes
}
