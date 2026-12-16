<script setup lang="ts" generic="T">
  import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
  import Splide from '@splidejs/splide';
  import type { Options } from '@splidejs/splide';

  const props = withDefaults(
    defineProps<{
      items: T[];
      itemKey: (item: T) => string | number;
      startIndex?: number;
      preload?: number;
      options?: Options;
    }>(),
    {
      startIndex: 0,
      preload: 1,
      options: () => ({}),
    },
  );

  const emit = defineEmits<{
    change: [index: number, item: T];
  }>();

  const root = ref<HTMLElement | null>(null);
  let splide: Splide | undefined;

  const initialIndex = Math.max(props.startIndex, 0);
  const activeIndex = ref(initialIndex);

  const mergedOptions = computed<Options>(() => ({
    arrows: false,
    pagination: false,
    rewind: false,
    speed: 350,
    gap: 0,
    noDrag: 'input, textarea, select, .no-drag',
    ...props.options,
    start: initialIndex,
  }));

  function isRendered(index: number) {
    return Math.abs(index - activeIndex.value) <= props.preload;
  }

  onMounted(() => {
    if (!root.value) return;

    splide = new Splide(root.value, mergedOptions.value);
    splide.on('moved', (index: number) => {
      activeIndex.value = index;
      const item = props.items[index];
      if (item !== undefined) emit('change', index, item);
    });
    splide.mount();
  });

  // список изменился (слово убрали из избранного и т.п.) — пересобираем слайды
  watch(
    () => props.items.map(props.itemKey).join('|'),
    async () => {
      await nextTick();
      splide?.refresh();
      if (splide) activeIndex.value = splide.index;
    },
  );

  onBeforeUnmount(() => {
    splide?.destroy();
    splide = undefined;
  });
</script>

<template>
  <div ref="root" class="splide app-slider">
    <div class="splide__track">
      <ul class="splide__list">
        <li v-for="(item, index) in items" :key="itemKey(item)" class="splide__slide">
          <div class="app-slider__slide">
            <slot
              v-if="isRendered(index)"
              :item="item"
              :index="index"
              :active="index === activeIndex"
            />
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
  .app-slider,
  .app-slider :deep(.splide__track),
  .app-slider :deep(.splide__list),
  .app-slider :deep(.splide__slide),
  .app-slider__slide {
    height: 100%;
  }

  .app-slider__slide {
    overflow-y: auto;
    overscroll-behavior: contain;
  }
</style>
