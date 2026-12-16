import { ref, onMounted, onBeforeUnmount } from 'vue';

export function useMediaQuery(query: string) {
  const matches = ref(false);
  let mediaQueryList: MediaQueryList | undefined;

  const handleChange = (event: MediaQueryListEvent) => {
    matches.value = event.matches;
  };

  onMounted(() => {
    mediaQueryList = window.matchMedia(query);
    matches.value = mediaQueryList.matches;
    mediaQueryList.addEventListener('change', handleChange);
  });

  onBeforeUnmount(() => {
    mediaQueryList?.removeEventListener('change', handleChange);
  });

  return { matches };
}
