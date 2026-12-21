<script setup lang="ts">
/**
 * 読み取り画面（`/scan`。方針書 12.3）。バーコード／QR／OCR／RFID の共通画面。
 *
 * 呼び出し元が `openScan()` で渡したパラメータ（使えるモード・複数件か・受け取り先など）に従って動く。
 * プレビューは置かず、フッターの「読み取り」で読むたびに結果が一覧に追加される。OCR の結果は行を押して手直しできる。
 * ロジックは composables/useScanPage.ts（useScanPage）。
 */
import BaseButtonToggle from '@/components/ui/BaseButtonToggle.vue'
import BaseIconButton from '@/components/ui/BaseIconButton.vue'
import BaseTextField from '@/components/ui/BaseTextField.vue'
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import MainHeader from '@/layouts/MainLayout/MainHeader.vue'
import FooterAction from '@/layouts/MainLayout/FooterAction.vue'
import FooterSheet from '@/layouts/MainLayout/FooterSheet.vue'
import SheetItem from '@/layouts/MainLayout/SheetItem.vue'
import { useScanPage } from '../composables/useScanPage'

const {
  title, mode, modeOptions, showModeToggle, items, busy, countText, deviceLabel, deviceError,
  rfidRunning, editingIndex, scanning, scanButton, isLink, canConfirm, showPower, powerTitle, powerOptions,
  scanItemKind, onRemove, onRowClick, onEditDone, onCancel, onScan, onConfirm, onPower,
} = useScanPage()
</script>

<template>
  <MainLayout>
    <template #header>
      <MainHeader :title="title" />
    </template>

    <BaseButtonToggle v-if="showModeToggle" v-model="mode" :options="modeOptions" :disabled="busy" class="mb-4" />

    <div :class="rfidRunning ? 'text-headline-small text-primary mb-1' : 'text-title-medium mb-1'">{{ countText }}</div>
    <div v-if="deviceLabel" class="text-body-small text-medium-emphasis mb-2">{{ deviceLabel }}</div>
    <v-alert v-if="deviceError" type="error" variant="tonal" density="compact" :text="deviceError" class="mb-2" />

    <v-alert v-if="items.length === 0" type="info" variant="tonal" text="「読み取り」を押してください" />

    <v-list v-else lines="two" border rounded>
      <template v-for="(item, index) in items" :key="`${item.mode}:${index}`">
        <v-divider v-if="index > 0" />
        <v-list-item v-if="editingIndex === index">
          <BaseTextField
            v-model="item.value"
            label="読み取った文字（手直しできます）"
            autofocus
            class="mt-2"
            append-inner-icon="mdi-check"
            @click:append-inner="onEditDone"
            @keyup.enter="onEditDone"
          />
        </v-list-item>
        <v-list-item v-else :title="item.value" :subtitle="scanItemKind(item)" :link="item.mode === 'ocr'" @click="onRowClick(index)">
          <template #append>
            <BaseIconButton icon="mdi-delete-outline" label="削除" :disabled="busy" @click.stop="onRemove(index)" />
          </template>
        </v-list-item>
      </template>
    </v-list>

    <template #footer>
      <FooterAction icon="mdi-close" label="キャンセル" @click="onCancel" />
      <FooterAction
        :icon="scanButton.icon"
        :label="scanButton.label"
        primary
        :loading="scanning"
        :disabled="scanning || !!deviceError"
        @click="onScan"
      />
      <FooterAction v-if="isLink" icon="mdi-link-variant" label="紐づけへ" :disabled="!canConfirm" @click="onConfirm" />
      <FooterAction v-else icon="mdi-check" label="確定" :disabled="!canConfirm" @click="onConfirm" />
      <!-- 出力の設定は、呼び出し元が初期値を渡した業務の RFID モードだけ（方針書 12.6） -->
      <FooterSheet v-if="showPower" icon="mdi-dots-horizontal" label="その他" :title="powerTitle" :disabled="rfidRunning">
        <SheetItem v-for="p in powerOptions" :key="p.value" :icon="p.icon" :label="p.label" @click="onPower(p.value)" />
      </FooterSheet>
    </template>
  </MainLayout>
</template>
