import { useRouter } from 'vue-router'
import { menuItems, type MenuItem } from './menuItems'

export function useHomePage() {
  const router = useRouter()

  function onSelect(item: MenuItem) {
    router.push(item.to)
  }

  return { menuItems, onSelect }
}
