import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useNotifyStore } from '@/shared/notify/notifyStore'

export function useAppNotifier() {
  const notify = useNotifyStore()
  const { snackbarOpen, snackbarMessage, snackbarType, dialog } = storeToRefs(notify)

  const dialogOpen = computed(() => dialog.value !== null)

  const onOk = () => notify.closeDialog(true)
  const onCancel = () => notify.closeDialog(false)

  return { snackbarOpen, snackbarMessage, snackbarType, dialog, dialogOpen, onOk, onCancel }
}
