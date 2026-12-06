import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_PRESET, useThemeStore } from './index';

describe('shared/theme store undo batching', () => {
  beforeEach(() => {
    useThemeStore.setState({
      tokens: {
        light: { ...DEFAULT_PRESET.tokens.light },
        dark: { ...DEFAULT_PRESET.tokens.dark },
      },
      past: [],
      future: [],
      batchOrigin: null,
    });
  });

  it('collapses a full slider drag batch into a single undo step', () => {
    const store = useThemeStore.getState();
    const initial = store.tokens.light.primary;

    store.beginTokenBatch();
    store.setToken('light', 'primary', '#4338CA');
    store.setToken('light', 'primary', '#3730A3');
    store.setToken('light', 'primary', '#312E81');
    store.endTokenBatch();

    const afterDrag = useThemeStore.getState();
    expect(afterDrag.tokens.light.primary).toBe('#312E81');
    expect(afterDrag.past).toHaveLength(1);

    afterDrag.undo();
    expect(useThemeStore.getState().tokens.light.primary).toBe(initial);
    expect(useThemeStore.getState().past).toHaveLength(0);
  });

  it('does not push an undo entry if a drag ends with the same value', () => {
    const store = useThemeStore.getState();
    store.beginTokenBatch();
    store.endTokenBatch();
    expect(useThemeStore.getState().past).toHaveLength(0);
  });
});
