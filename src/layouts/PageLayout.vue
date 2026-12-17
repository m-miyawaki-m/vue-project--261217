<script setup lang="ts">
import BaseIconButton from '@/components/base/BaseIconButton.vue'
import PageFooter from './PageFooter.vue'
import { usePageLayout, type PageLayoutProps } from './PageLayout'

const props = withDefaults(defineProps<PageLayoutProps>(), { showBack: true, loading: false })
const { pageTitle, busy, hasFooter, goBack } = usePageLayout(props)
</script>

<template>
  <slot name="header">
    <v-app-bar color="primary" density="comfortable">
      <template v-if="showBack" #prepend>
        <BaseIconButton icon="mdi-arrow-left" label="戻る" @click="goBack" />
      </template>
      <v-app-bar-title>{{ pageTitle }}</v-app-bar-title>
      <template #append>
        <slot name="actions" />
      </template>
      <v-progress-linear :active="busy" indeterminate absolute location="bottom" color="white" />
    </v-app-bar>
  </slot>

  <v-main scrollable>
    <v-container class="pa-4">
      <slot />
    </v-container>
  </v-main>

  <PageFooter v-if="hasFooter" :items="footerItems ?? []" />
</template>
