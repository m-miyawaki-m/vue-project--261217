<script setup lang="ts">
/**
 * 全画面共通の通知表示（スナックバーと確認ダイアログ）。
 *
 * App.vue に 1 つだけ置く。`useNotify()`・`useConfirm()`・`callApi()` のエラー通知は、すべてここで表示される。
 * ロジックは AppNotifier.ts（`useAppNotifier`）。
 */
import BaseConfirmDialog from '@/components/base/BaseConfirmDialog.vue'
import BaseSnackbar from '@/components/base/BaseSnackbar.vue'
import { useAppNotifier } from './AppNotifier'

// useNotify() の通知・確認を表示する。App.vue に 1 つだけ置く
const { snackbarOpen, snackbarMessage, snackbarType, dialog, dialogOpen, onOk, onCancel } = useAppNotifier()
</script>

<template>
  <BaseSnackbar v-model="snackbarOpen" :message="snackbarMessage" :type="snackbarType" />
  <BaseConfirmDialog
    :model-value="dialogOpen"
    :title="dialog?.title ?? ''"
    :message="dialog?.message ?? ''"
    :ok-text="dialog?.okText"
    :cancel-text="dialog?.cancellable ? (dialog.cancelText ?? 'キャンセル') : null"
    :kind="dialog?.kind"
    @ok="onOk"
    @cancel="onCancel"
  />
</template>
