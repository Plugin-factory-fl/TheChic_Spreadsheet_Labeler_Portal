import { mountApp } from './app'

try {
  mountApp()
} catch (err) {
  const status = document.getElementById('upload-status')
  if (status) {
    status.className = 'status error'
    status.textContent = err instanceof Error ? err.message : 'The labeler failed to start.'
  }
  console.error(err)
}
