<script setup lang="ts">
/**
 * ホーム（メニュー）画面（`/home`。方針書 3 章）。
 *
 * 業務のグループをアコーディオン（BaseAccordion）で分け、中に業務ごとのボタン（BaseButton）を並べるだけ。
 * メニューのデータは持たず、テンプレートにべた書きする。ボタンは押すとその画面へ遷移する（`to` だけで、ロジックはない）。
 * メニューの起点なので戻るボタン・フッターはない。業務を足すときは BaseButton を 1 つ足す。
 * ロジック（アコーディオンの開閉状態だけ）は composables/useHomePage.ts。
 */
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import MainHeader from '@/layouts/MainLayout/MainHeader.vue'
import BaseAccordion from '@/components/ui/BaseAccordion.vue'
import BaseAccordionPanel from '@/components/ui/BaseAccordionPanel.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { useHomePage } from '../composables/useHomePage'

const { openGroups } = useHomePage()
</script>

<template>
  <MainLayout>
    <!-- Home はメニューの起点なので戻るボタンなし（方針書 4.4） -->
    <template #header>
      <MainHeader :show-back="false" />
    </template>

    <BaseAccordion v-model="openGroups" multiple>
      <BaseAccordionPanel value="customer" title="顧客">
        <BaseButton block prepend-icon="mdi-account-search" class="mb-2" :to="{ name: 'customer-search' }">顧客検索</BaseButton>
      </BaseAccordionPanel>
      <BaseAccordionPanel value="tools" title="読み取り">
        <BaseButton
          block
          kind="secondary"
          prepend-icon="mdi-barcode-scan"
          class="mb-2"
          :to="{ name: 'scan', query: { modes: 'barcode,qr', title: 'バーコード・QR 読み取り' } }"
        >
          バーコード・QR 読み取り
        </BaseButton>
      </BaseAccordionPanel>
    </BaseAccordion>
  </MainLayout>
</template>
