<script setup lang="ts">
  import AppButton from '~/components/base/AppButton.vue';

  interface WordReviewActions {
    tabs: { value: string; label: string }[];
    groups: Record<string, unknown[]>;
    dueCount: number;
  }
  defineProps<WordReviewActions>();

  const emit = defineEmits<{
    'start-due': [];
    'update:activeTab': [value: string];
  }>();

  const activeTab = defineModel<string>('activeTab', { required: true });
</script>

<template>
  <div class="word-review__actions">
    <div class="word-review__group">
      <div class="word-review__tabs">
        <app-button
          v-for="tab in tabs"
          :key="tab.value"
          secondary
          class="word-review__tab"
          :class="{ 'word-review__tab--active': activeTab === tab.value }"
          @click="emit('update:activeTab', tab.value)"
        >
          {{ tab.label }} <span>{{ groups[tab.value]?.length ?? 0 }}</span>
        </app-button>
      </div>
      <app-button
        primary
        :disabled="dueCount === 0"
        class="word-review__start-button"
        @click="emit('start-due')"
      >
        Start review ({{ dueCount }})
      </app-button>
    </div>
  </div>
</template>

<style scoped>
  .word-review__actions {
    margin-bottom: var(--space-lg)
  }
  .word-review__group {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .word-review__tabs {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    max-width: 500px;
    width: 100%;
    padding: 8px 12px;
    background-color: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
  }
  .word-review__tab {
    height: 32px;
    font-size: var(--fs-xs);
    font-weight: var(--fw-normal);
  }
  .word-review__tab--active {
    border-color: var(--border-focus);
  }
  .word-review__start-button {
    max-width: 160px;
    width: 100%;
  }

  @media (max-width: 768px) {
    .word-review__group {
      flex-wrap: wrap;
    }
    .word-review__tabs {
      max-width: 100%;
    }
    .word-review__start-button {
      max-width: 100%;
    }
  }
</style>
