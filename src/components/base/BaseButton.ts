import { computed } from 'vue'

export interface BaseButtonProps {
  /** primary=主ボタン / secondary=副ボタン（枠線） / danger=削除など危険な操作 */
  kind?: 'primary' | 'secondary' | 'danger'
  block?: boolean
}

export function useBaseButton(props: BaseButtonProps) {
  const color = computed(() => (props.kind === 'danger' ? 'error' : 'primary'))
  const variant = computed(() => (props.kind === 'secondary' ? 'outlined' : 'flat'))
  return { color, variant }
}
