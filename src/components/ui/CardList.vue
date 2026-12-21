<script setup lang="ts" generic="T">
/**
 * カード型の一覧（方針書 10 章）。
 *
 * `items` を 1 件 1 枚のカードで縦に並べる。何をどこに出すかは `fields`（CardField の配列）で画面ごとに決める。
 * カードを押すと select でその 1 件を通知する（詳細への遷移は画面側で行う）。0 件なら「該当するデータがありません」。
 * ロジックは CardList.ts（useCardList）。
 *
 * @example
 * <CardList :items="rows" :fields="fields" item-key="id" @select="onSelect" />
 */
import { useCardList, type CardListProps } from './CardList'

const props = withDefaults(defineProps<CardListProps<T>>(), { showCount: true })
const emit = defineEmits<{
  /** カードが押された。引数は押されたカードの 1 件 */
  select: [item: T]
}>()
const { titleField, subtitleField, bodyFields, display, keyOf } = useCardList(props)
</script>

<template>
  <!-- 共通部品のため Vuetify 部品を直接使う（方針書 8.3） -->
  <div v-if="showCount" class="text-body-medium text-medium-emphasis mb-2">{{ items.length }} 件</div>

  <v-alert v-if="items.length === 0" type="info" variant="tonal" text="該当するデータがありません" />

  <v-card v-for="item in items" :key="keyOf(item)" class="mb-3" link @click="emit('select', item)">
    <v-card-item>
      <v-card-title v-if="titleField">{{ display(item, titleField) }}</v-card-title>
      <v-card-subtitle v-if="subtitleField">{{ display(item, subtitleField) }}</v-card-subtitle>
      <template #append>
        <v-icon icon="mdi-chevron-right" />
      </template>
    </v-card-item>
    <v-card-text v-if="bodyFields.length" class="pt-0">
      <v-row v-for="field in bodyFields" :key="field.key" no-gutters class="py-1">
        <v-col cols="4" class="text-medium-emphasis">{{ field.label }}</v-col>
        <v-col cols="8">{{ display(item, field) }}</v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>
