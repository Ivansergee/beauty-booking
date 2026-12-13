<script setup lang="ts">
const { data: health, status, refresh } = await useApi('/health')
</script>

<template>
  <UContainer as="main">
    <UCard
      title="Specialist workspace"
      description="Control your workflow"
      :as="{ title: 'h1' }"
    >
      <p v-if="status === 'pending'">Checking API health…</p>
      <p v-else-if="status === 'error'">Could not check API health.</p>
      <p v-else-if="health">
        {{ `API ${health.status}, database ${health.database}` }}
      </p>

      <UButton
        class="mt-3"
        :loading="status === 'pending'"
        @click="refresh()"
      >
        Check again
      </UButton>
    </UCard>
  </UContainer>
</template>
