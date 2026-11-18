const MAX_SOURCE_BYTES = 12 * 1024 * 1024

const readFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('이미지 파일을 읽을 수 없습니다.'))
    reader.readAsDataURL(file)
  })

const loadImage = (source) =>
  new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('지원하지 않거나 손상된 이미지입니다.'))
    image.src = source
  })

async function compressImage(file, { maxSide, maxDataUrlLength }) {
  if (!file?.type?.startsWith('image/')) throw new Error('이미지 파일만 업로드할 수 있습니다.')
  if (file.size > MAX_SOURCE_BYTES) throw new Error('원본 이미지는 12MB 이하만 사용할 수 있습니다.')
  const source = await readFile(file)
  const image = await loadImage(source)
  let scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) throw new Error('이 브라우저에서는 이미지를 처리할 수 없습니다.')

  for (let resize = 0; resize < 4; resize += 1) {
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    for (const quality of [0.82, 0.72, 0.62, 0.52]) {
      const result = canvas.toDataURL('image/jpeg', quality)
      if (result.length <= maxDataUrlLength) return result
    }
    scale *= 0.78
  }
  throw new Error('이미지를 충분히 줄일 수 없습니다. 더 작은 사진을 선택해 주세요.')
}

export const compressEventImage = (file) =>
  compressImage(file, { maxSide: 1280, maxDataUrlLength: 900000 })
export const compressSurveyOptionImage = (file) =>
  compressImage(file, { maxSide: 900, maxDataUrlLength: 350000 })
