import { editorSetup } from './editorMachineSetup';

// Re-export types so existing imports in components don't break
export { type EditorContext, type EditorEvent } from './editorMachineSetup';

export const editorMachine = editorSetup.createMachine({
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
