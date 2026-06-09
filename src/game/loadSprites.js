import charactersUrl from '../assets/sprites/characters.png'
import tilesUrl from '../assets/sprites/tiles.png'

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

// Loads both sprite sheets and resolves once they are decoded and ready
// to blit onto a canvas.
export async function loadSprites() {
  const [characters, tiles] = await Promise.all([
    loadImage(charactersUrl),
    loadImage(tilesUrl),
  ])
  return { characters, tiles }
}
