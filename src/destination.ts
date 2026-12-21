function local(host: string) {
  const name = host.replace(/\.$/, '')
  return (
    name === 'localhost' ||
    name.endsWith('.localhost') ||
    name === '[::1]' ||
    /^127(?:\.\d{1,3}){3}$/.test(name)
  )
}

export function destination(configured: string | undefined, host: string, port: number) {
  const preview = local(host)
  const value = configured?.trim() || (preview ? 'http://127.0.0.1:' + port + '/' : '')
  if (!URL.canParse(value)) return
  const url = new URL(value)
  if (url.username || url.password || !url.hostname) return
  if (url.hostname === '0.0.0.0' || url.hostname === '[::]') return
  if (local(url.hostname)) {
    if (preview && ['http:', 'https:'].includes(url.protocol)) return url.href
  } else if (url.protocol === 'https:') return url.href
}
