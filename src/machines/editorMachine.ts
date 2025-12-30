import { setup, assign } from 'xstate';

export interface EditorContext {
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

export const editorMachine = setup({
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
}).createMachine({
  id: 'editor',
  initial: 'selectTool',
  context: {
    selectedId: null,
    activeTool: 'select',
  },
  states: {
    selectTool: {
      on: {
        SET_TOOL: { target: 'lineTool', actions: 'setTool' },
      },
      initial: 'idle',
      states: {
        idle: {
          on: {
            SELECT_ITEM: {
              target: 'selected',
              actions: 'selectItem',
            },
            DRAG_START: {
              target: 'dragging',
              actions: 'selectItem',
            },
          },
        },
        selected: {
          on: {
            DESELECT_ITEM: {
              target: 'idle',
              actions: 'deselectItem',
            },
            SELECT_ITEM: {
              target: 'selected',
              actions: 'selectItem',
            },
            DRAG_START: {
              target: 'dragging',
              actions: 'selectItem',
            },
          },
        },
        dragging: {
          on: {
            DRAG_END: {
              target: 'selected',
            },
          },
        },
      },
    },
    lineTool: {
      on: {
        SET_TOOL: { target: 'selectTool', actions: 'setTool' },
      },
      initial: 'idle',
      states: {
        idle: {
          on: {
            DRAW_START: 'drawing',
          },
        },
        drawing: {
          on: {
            DRAW_END: 'idle',
          },
        },
      },
    },
  },
});
