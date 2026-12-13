import { mount } from 'svelte';
import App from './App.svelte';

const targetElement = document.getElementById('app') || document.body;

const app = mount(App, {
  target: targetElement,
});

export default app;