<script setup lang="ts">
/**
 * ホーム（メニュー）へ戻るフッター項目（方針書 4.6）。
 *
 * どの業務画面でも同じなので、`<FooterHome />` と書くだけで使えるようにした FooterNav の決まった形。
 */
import FooterNav from './FooterNav.vue'
</script>

<template>
  <FooterNav icon="mdi-home" label="ホーム" :to="{ name: 'home' }" />
</template>
