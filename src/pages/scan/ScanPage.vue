<script setup lang="ts">
import BaseButtonToggle from '@/components/base/BaseButtonToggle.vue'
import BaseIconButton from '@/components/base/BaseIconButton.vue'
import BaseTextField from '@/components/base/BaseTextField.vue'
import PageLayout from '@/layouts/PageLayout.vue'
import { useScanPage } from './ScanPage'

const {
  title, mode, modeOptions, showModeToggle, items, busy, countText, deviceLabel, deviceError,
  rfidRunning, editingIndex, footerItems, scanItemKind, onRemove, onRowClick, onEditDone,
} = useScanPage()
</script>

<template>
  <PageLayout :title="title" :footer-items="footerItems">
    <BaseButtonToggle v-if="showModeToggle" v-model="mode" :options="modeOptions" :disabled="busy" class="mb-4" />

    <div :class="rfidRunning ? 'text-h5 text-primary mb-1' : 'text-subtitle-1 mb-1'">{{ countText }}</div>
    <div v-if="deviceLabel" class="text-caption text-medium-emphasis mb-2">{{ deviceLabel }}</div>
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
  </PageLayout>
</template>
