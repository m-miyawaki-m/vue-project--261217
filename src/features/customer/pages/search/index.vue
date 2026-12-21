<script setup lang="ts">
/**
 * 顧客検索画面（`/customer/search`。方針書 9 章）。
 *
 * 検索条件を「基本条件」「詳細条件」のグループに分け、アコーディオンで開閉できるようにする（最初のグループだけ開く）。
 * 顧客コードは入力欄右のアイコンから読み取り画面で読める。フッターの「検索」で入力チェックしてから検索し、一覧へ進む。
 * ロジックは composables/useCustomerSearchPage.ts（useCustomerSearchPage）。
 */
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import MainHeader from '@/layouts/MainLayout/MainHeader.vue'
import FooterHome from '@/layouts/MainLayout/FooterHome.vue'
import FooterAction from '@/layouts/MainLayout/FooterAction.vue'
import BaseAccordion from '@/components/ui/BaseAccordion.vue'
import BaseAccordionPanel from '@/components/ui/BaseAccordionPanel.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseSwitch from '@/components/ui/BaseSwitch.vue'
import BaseTextField from '@/components/ui/BaseTextField.vue'
import { conditionGroups, fieldId, useCustomerSearchPage } from '../../composables/useCustomerSearchPage'

const { form, condition, openGroups, areas, staffs, filledCounts, fieldRules, loading, onClear, onSearch, onScanCode } =
  useCustomerSearchPage()
const [basic, detail] = conditionGroups
</script>

<template>
  <MainLayout>
    <template #header>
      <MainHeader :loading="loading" />
    </template>

    <v-form ref="form" @submit.prevent="onSearch">
      <BaseAccordion v-model="openGroups" multiple>
        <BaseAccordionPanel :value="basic.value" :title="basic.title" :filled-count="filledCounts.basic">
          <BaseTextField
            :id="fieldId('code')"
            v-model="condition.code"
            label="顧客コード"
            placeholder="入力または読み取り"
            :rules="fieldRules.code"
            append-inner-icon="mdi-barcode-scan"
            @click:append-inner="onScanCode"
          />
          <BaseTextField
            :id="fieldId('name')"
            v-model="condition.name"
            label="氏名"
            placeholder="例: 山田"
            :rules="fieldRules.name"
          />
          <BaseTextField
            :id="fieldId('kana')"
            v-model="condition.kana"
            label="カナ"
            placeholder="例: ヤマダ"
            :rules="fieldRules.kana"
          />
          <BaseSelect v-model="condition.area" label="地域" :options="areas" clearable />
        </BaseAccordionPanel>

        <BaseAccordionPanel :value="detail.value" :title="detail.title" :filled-count="filledCounts.detail">
          <BaseSwitch v-model="condition.activeOnly" label="取引中のみ" class="mb-3" />
          <BaseTextField
            :id="fieldId('lastVisitFrom')"
            v-model="condition.lastVisitFrom"
            label="最終来店日（から）"
            placeholder="YYYY/MM/DD"
            :rules="fieldRules.lastVisitFrom"
          />
          <BaseTextField
            :id="fieldId('lastVisitTo')"
            v-model="condition.lastVisitTo"
            label="最終来店日（まで）"
            placeholder="YYYY/MM/DD"
            :rules="fieldRules.lastVisitTo"
          />
          <BaseSelect v-model="condition.staff" label="担当者" :options="staffs" clearable />
        </BaseAccordionPanel>
      </BaseAccordion>
    </v-form>

    <template #footer>
      <FooterHome />
      <FooterAction icon="mdi-eraser" label="クリア" @click="onClear" />
      <FooterAction icon="mdi-magnify" label="検索" primary :loading="loading" @click="onSearch" />
    </template>
  </MainLayout>
</template>
