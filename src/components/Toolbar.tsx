import React from 'react';
import { useSetAtom, useAtomValue } from 'jotai';
import { itemsAtom, floorPlanAtom } from '../atoms/store';
import { v4 as uuidv4 } from 'uuid';
import { useFloorPlan } from '../hooks/useFloorPlan';

interface ToolbarProps {
  activeTool: 'select' | 'line';
  onSetTool: (tool: 'select' | 'line') => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ activeTool, onSetTool }) => {
  const setItems = useSetAtom(itemsAtom);
  const { savePlan } = useFloorPlan();
  const floorPlan = useAtomValue(floorPlanAtom);

  const addRect = () => {
    setItems((prev) => [
      ...prev,
      {
        id: uuidv4(),
        type: 'rect',
        x: 100,
        y: 100,
        width: 100,
        height: 100,
        fill: '#' + Math.floor(Math.random() * 16777215).toString(16),
      },
    ]);
  };

  const addCircle = () => {
    setItems((prev) => [
      ...prev,
      {
        id: uuidv4(),
        type: 'circle',
        x: 200,
        y: 200,
        radius: 50,
        fill: '#' + Math.floor(Math.random() * 16777215).toString(16),
      },
    ]);
  };

  return (
    <div style={{
      width: '240px',
      padding: '20px',
      background: '#f0f0f0',
      borderRight: '1px solid #ddd',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px'
    }}>
      <h3>Tools</h3>
      <div style={{ display: 'flex', gap: '5px' }}>
        <button
          onClick={() => onSetTool('select')}
          style={{ background: activeTool === 'select' ? '#ddd' : '#fff' }}
        >
          Select
        </button>
        <button
          onClick={() => onSetTool('line')}
          style={{ background: activeTool === 'line' ? '#ddd' : '#fff' }}
        >
          Line
        </button>
      </div>

      <h3>Add Shapes</h3>
      <button onClick={addRect}>Add Rectangle</button>
      <button onClick={addCircle}>Add Circle</button>
      <hr />
      <button onClick={savePlan} style={{ marginTop: 'auto', background: '#007bff', color: 'white', padding: '10px' }}>
        Save Plan
      </button>
      {floorPlan && (
        <div style={{ fontSize: '12px', marginTop: '10px', color: '#666' }}>
          Plan ID: {floorPlan.id}<br />
          Version: {floorPlan.version}
        </div>
      )}
    </div>
  );
};
