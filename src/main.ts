import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { vuetify } from './plugins/vuetify'
import { router } from './router'
import { registerFeatures } from './features'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(vuetify)

// 業務ごとの登録（別機能へ移るときの reset など。6.4）
registerFeatures()

app.mount('#app')
