const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_INPUT_BYTES = 10 * 1024 * 1024

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Não foi possível ler a imagem selecionada.'))
    }
    img.src = objectUrl
  })
}

/**
 * Normaliza qualquer captura de tela para exatamente 1280x720 (16:9) em JPEG,
 * aplicando recorte centralizado proporcional (cover) sem distorcer.
 */
export async function normalizeProjectImage(
  file,
  { width = 1280, height = 720, quality = 0.86 } = {},
) {
  if (!file || !ALLOWED_TYPES.has(file.type)) {
    throw new Error('Formato não suportado. Envie arquivos JPG, PNG ou WebP.')
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('A imagem selecionada excede 10 MB.')
  }

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Seu navegador não suporta processamento de imagem.')
  }

  // Fundo branco caso a captura original tenha transparência (PNG/WebP).
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)

  let sourceWidth = 0
  let sourceHeight = 0
  let drawable = null
  let bitmap = null

  try {
    if (typeof createImageBitmap === 'function') {
      bitmap = await createImageBitmap(file)
      drawable = bitmap
      sourceWidth = bitmap.width
      sourceHeight = bitmap.height
    } else {
      const img = await loadImageElement(file)
      drawable = img
      sourceWidth = img.naturalWidth || img.width
      sourceHeight = img.naturalHeight || img.height
    }

    const targetRatio = width / height
    const sourceRatio = sourceWidth / sourceHeight

    let sx = 0
    let sy = 0
    let sw = sourceWidth
    let sh = sourceHeight

    if (sourceRatio > targetRatio) {
      sw = sourceHeight * targetRatio
      sx = (sourceWidth - sw) / 2
    } else if (sourceRatio < targetRatio) {
      sh = sourceWidth / targetRatio
      sy = (sourceHeight - sh) / 2
    }

    ctx.drawImage(drawable, sx, sy, sw, sh, 0, 0, width, height)
    return canvas.toDataURL('image/jpeg', quality)
  } finally {
    bitmap?.close?.()
  }
}
