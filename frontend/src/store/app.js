import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const currentMenu = ref('dashboard')
  const isCollapse = ref(false)

  function setCurrentMenu(menu) {
    currentMenu.value = menu
  }

  function toggleSidebar() {
    isCollapse.value = !isCollapse.value
  }

  return {
    currentMenu,
    isCollapse,
    setCurrentMenu,
    toggleSidebar
  }
})
