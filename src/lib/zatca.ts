export function generateZatcaQr(
  sellerName: string,
  vatNumber: string,
  timestamp: string,
  invoiceTotal: string,
  vatTotal: string
): string {
  // Use Uint8Array instead of Buffer for browser compatibility
  const encoder = new TextEncoder()
  
  const getTlv = (tag: number, value: string) => {
    const valueBytes = encoder.encode(value)
    const tlv = new Uint8Array(2 + valueBytes.length)
    tlv[0] = tag
    tlv[1] = valueBytes.length
    tlv.set(valueBytes, 2)
    return tlv
  }

  const tags = [
    getTlv(1, sellerName),
    getTlv(2, vatNumber),
    getTlv(3, timestamp),
    getTlv(4, invoiceTotal),
    getTlv(5, vatTotal),
  ]

  let totalLength = 0
  tags.forEach(t => totalLength += t.length)

  const result = new Uint8Array(totalLength)
  let offset = 0
  tags.forEach(t => {
    result.set(t, offset)
    offset += t.length
  })

  // Convert to Base64 in browser
  let binary = ''
  for (let i = 0; i < result.length; i++) {
    binary += String.fromCharCode(result[i])
  }
  return typeof window !== 'undefined' ? window.btoa(binary) : Buffer.from(result).toString('base64')
}
