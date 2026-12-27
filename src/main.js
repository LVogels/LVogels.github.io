import { createSSRApp, createApp } from 'vue'
import App from './App.vue'
import './style.css'

const root = document.getElementById('app')
// The built page already contains the HTML; in dev it starts empty.
;(root.firstElementChild ? createSSRApp : createApp)(App).mount(root)
