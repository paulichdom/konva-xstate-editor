import { setup, assign } from 'xstate';

export type EditorContext = {
  selectedId: string | null;
  activeTool: 'select' | 'line';
}

export type EditorEvent =
  | { type: 'SELECT_ITEM'; id: string }
  | { type: 'DESELECT_ITEM' }
  | { type: 'DRAG_START'; id: string }
  | { type: 'DRAG_END' }
  | { type: 'SET_TOOL'; tool: 'select' | 'line' }
  | { type: 'DRAW_START' }
  | { type: 'DRAW_END' };

export const editorSetup = setup({
  types: {
    context: {} as EditorContext,
    events: {} as EditorEvent,
  },
  actions: {
    selectItem: assign({
      selectedId: ({ event }) => (event.type === 'SELECT_ITEM' || event.type === 'DRAG_START' ? event.id : null),
    }),
    deselectItem: assign({
      selectedId: () => null,
    }),
    setTool: assign({
      activeTool: ({ event }) => event.type === 'SET_TOOL' ? event.tool : 'select',
      selectedId: () => null, // clear selection when switching tools
    }),
  },
});
