import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Session from '../views/Session.vue'
import Results from '../views/Results.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/session', component: Session },
    { path: '/results', component: Results },
  ]
})
