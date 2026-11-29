import { createApp } from './app.js'
import { config } from './config.js'

createApp().listen(config.port, config.host, () => {
  console.log(`UNITE API listening on http://${config.host}:${config.port} (mail: ${config.mail.providers.join(' → ')})`)
})
