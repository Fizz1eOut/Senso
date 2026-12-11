<script setup lang="ts">
  import { ref, useAttrs } from 'vue';

  defineOptions({ inheritAttrs: false });

  interface InputProps {
    modelValue?: string | number;
    placeholder?: string;
    type?: string;
    disabled?: boolean;
    readonly?: boolean;
  }
  defineProps<InputProps>();

  const emit = defineEmits<{
    'update:modelValue': [value: string];
  }>();

  const attrs = useAttrs();
  const inputRef = ref<HTMLInputElement | null>(null);

  defineExpose({
    focus: () => inputRef.value?.focus()
  });

  const getInputAttrs = () => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
  };

  const handleInput = (event: Event) => {
    emit('update:modelValue', (event.target as HTMLInputElement).value);
  };
</script>

<template>
  <div
    class="input-wrapper"
    :class="[
      attrs.class,
      {
        'has-icon-before': $slots['icon-before'],
        'has-icon-after': $slots['icon-after']
      }
    ]"
    :style="attrs.style as any"
  >
    <div class="icon-before">
      <slot name="icon-before" />
    </div>

    <input
      v-bind="getInputAttrs()"
      ref="inputRef"
      class="input"
      :type="type || 'text'"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      @input="handleInput"
    >

    <div class="icon-after">
      <slot name="icon-after" />
    </div>
  </div>
</template>
<style scoped>
  .input-wrapper {
    position: relative;
    width: 100%;
  }
  .input {
    padding: 0 16px;
    width: 100%;
    height: var(--space-xl);
    font-size: var(--fs-sm);
    color: var(--text-primary);
    background-color: var(--bg-surface-2);
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    outline: none;
  }
  .input:focus {
    border-color: var(--border-focus);
    box-shadow: var(--shadow-glow-brand);
  }
  .icon-before {
    position: absolute;
    top: 50%;
    left: 10px;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
  }
  .has-icon-before .input {
    padding: 0 16px 0 30px;
  }
  .has-icon-after .input {
    padding: 0 30px 0 16px;
  }
  .icon-after {
    position: absolute;
    top: 50%;
    right: 10px;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
  }

  .input::placeholder {
    color: var(--text-muted);
  }
</style>
