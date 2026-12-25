import { createApp } from 'vue'
import { startOffline } from './offline/client.ts'
import App from './ui/App.vue'
import './ui/style.css'

createApp(App).mount('#app')
void startOffline()
