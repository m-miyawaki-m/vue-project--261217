<script setup lang="ts">
import PageLayout from '@/layouts/PageLayout.vue'
import BaseAccordion from '@/components/base/BaseAccordion.vue'
import BaseAccordionPanel from '@/components/base/BaseAccordionPanel.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import BaseSwitch from '@/components/base/BaseSwitch.vue'
import BaseTextField from '@/components/base/BaseTextField.vue'
import { conditionGroups, fieldId, useCustomerSearchPage } from './CustomerSearchPage'

const { form, condition, openGroups, areas, staffs, filledCounts, fieldRules, loading, footerItems, onSearch, onScanCode } =
  useCustomerSearchPage()
const [basic, detail] = conditionGroups
</script>

<template>
  <PageLayout :loading="loading" :footer-items="footerItems">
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
  </PageLayout>
</template>
