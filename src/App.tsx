import { useMachine } from '@xstate/react';
import { editorMachine } from './machines/editorMachine';
import { FloorPlanEditor } from './components/FloorPlanEditor';
import { Toolbar } from './components/Toolbar';
import { useFloorPlan } from './hooks/useFloorPlan';

function App() {
  const { loading, error } = useFloorPlan();
  const [state, send] = useMachine(editorMachine);

  if (loading) return <div>Loading floor plan...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh' }}>
      <Toolbar
        activeTool={state.context.activeTool}
        onSetTool={(tool) => send({ type: 'SET_TOOL', tool })}
      />
      <div style={{ flex: 1 }}>
        <FloorPlanEditor state={state} send={send} />
      </div>
    </div>
  );
}

export default App;
