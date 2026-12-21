<script setup lang="ts">
/**
 * 紐づけ画面（`/link`。方針書 12.7）。
 *
 * 読み取り画面から引き継いだ値を、業務ごとの ○○ID（顧客ID など）に紐づけて登録する。
 * ID を入力（または読み取り）して確認し、紐づける値を見直してから「登録」する。
 * ロジックは composables/useLinkPage.ts（useLinkPage）。
 */
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIconButton from '@/components/ui/BaseIconButton.vue'
import BaseTextField from '@/components/ui/BaseTextField.vue'
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import MainHeader from '@/layouts/MainLayout/MainHeader.vue'
import FooterAction from '@/layouts/MainLayout/FooterAction.vue'
import { useLinkPage } from '../composables/useLinkPage'

const {
  title, idLabel, hasHandler, idValue, verifiedName, idError, verifying, readingId, items,
  saving, canSave, scanItemKind, onVerify, onReadId, onRemove, onCancel, onBackToScan, onSave, onClose,
} = useLinkPage()
</script>

<template>
  <MainLayout>
    <template #header>
      <MainHeader :title="title" />
    </template>

    <v-alert v-if="!hasHandler" type="error" variant="tonal" text="紐づけの情報がありません。呼び出し元の画面からやり直してください。" />

    <template v-else>
      <v-row no-gutters align="start">
        <v-col>
          <BaseTextField
            v-model="idValue"
            :label="idLabel"
            :error-messages="idError"
            :loading="readingId"
            append-inner-icon="mdi-barcode-scan"
            @click:append-inner="onReadId"
            @keyup.enter="onVerify"
          />
        </v-col>
        <v-col cols="auto" class="pl-2 pt-1">
          <BaseButton kind="secondary" :loading="verifying" :disabled="readingId" @click="onVerify">確認</BaseButton>
        </v-col>
      </v-row>

      <v-alert v-if="verifiedName" type="success" variant="tonal" density="compact" class="mb-4">
        {{ verifiedName }}（確認済み）
      </v-alert>

      <div class="text-title-medium mb-2">紐づける値 {{ items.length }} 件</div>
      <v-alert v-if="items.length === 0" type="info" variant="tonal" text="紐づける値がありません。「読み取りに戻る」で読み取ってください。" />
      <v-list v-else lines="two" border rounded>
        <template v-for="(item, index) in items" :key="`${item.mode}:${item.value}`">
          <v-divider v-if="index > 0" />
          <v-list-item :title="item.value" :subtitle="scanItemKind(item)">
            <template #append>
              <BaseIconButton icon="mdi-delete-outline" label="削除" @click="onRemove(index)" />
            </template>
          </v-list-item>
        </template>
      </v-list>
    </template>

    <template v-if="hasHandler" #footer>
      <FooterAction icon="mdi-close" label="キャンセル" @click="onCancel" />
      <FooterAction icon="mdi-barcode-scan" label="読み取りに戻る" :disabled="saving" @click="onBackToScan" />
      <FooterAction icon="mdi-content-save" label="登録" primary :loading="saving" :disabled="!canSave" @click="onSave" />
    </template>
    <!-- 業務の処理が見つからないときは「閉じる」だけ -->
    <template v-else #footer>
      <FooterAction icon="mdi-close" label="閉じる" @click="onClose" />
    </template>
  </MainLayout>
</template>
