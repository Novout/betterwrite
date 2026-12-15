import { createRouter, createWebHistory } from 'vue-router'
import { routes } from './routes'
import { useNetwork } from '@vueuse/core'
import { useEnv } from './use/env'

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeResolve((to) => {
  const env = useEnv()
  const user = localStorage?.getItem('visited') || false
  const url = window.location.href
  const token = url.includes('access_token')
  const isOnline = useNetwork().isOnline.value

  if (env.isDev()) {
    return
  }

  if (to.name === 'Landing' && token) {
    return { name: 'Main' }
  }

  if (to.name === 'Main' && !user && isOnline) {
    return { name: 'Landing' }
  }

  if (to.name === 'Plans' && !user) {
    return { name: 'Landing' }
  }

  if (to.name === 'Landing' && user) {
    return { name: 'Main' }
  }
})

export default router
