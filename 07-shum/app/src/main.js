import { mount } from 'svelte'
import '@fontsource-variable/unbounded/wght.css'
import '@fontsource/martian-mono/400.css'
import '@fontsource/martian-mono/600.css'
import './app.css'
import App from './App.svelte'

mount(App, { target: document.getElementById('app') })
