import React, { useRef, useEffect, useState } from 'react';
import { Stage, Layer, Rect, Circle, Line, Transformer } from 'react-konva';
import { useAtom } from 'jotai';
import { itemsAtom } from '../atoms/store';
import Konva from 'konva';
import { v4 as uuidv4 } from 'uuid';
import { SnapshotFrom } from 'xstate';
import { EditorEvent, editorMachine } from '../machines/editorMachine';
import { FloorPlanItem } from '../types';

interface FloorPlanEditorProps {
  state: SnapshotFrom<typeof editorMachine>;
  send: (event: EditorEvent) => void;
}

export const FloorPlanEditor: React.FC<FloorPlanEditorProps> = ({ state, send }) => {
  const [items, setItems] = useAtom(itemsAtom);
  const transformerRef = useRef<Konva.Transformer>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const [drawingLine, setDrawingLine] = useState<FloorPlanItem | null>(null);

  const selectedId = state.context.selectedId;
  const activeTool = state.context.activeTool;

  // Update transformer when selection changes
  useEffect(() => {
    if (selectedId && transformerRef.current && stageRef.current) {
      const node = stageRef.current.findOne('#' + selectedId);
      if (node) {
        transformerRef.current.nodes([node]);
        transformerRef.current.getLayer()?.batchDraw();
      }
    } else {
      transformerRef.current?.nodes([]);
      transformerRef.current?.getLayer()?.batchDraw();
    }
  }, [selectedId, items]);

  const getSnapPoint = (x: number, y: number): { x: number, y: number } => {
    const SNAP_THRESHOLD = 15;
    let closestDist = SNAP_THRESHOLD;
    let snapX = x;
    let snapY = y;

    items.forEach(item => {
      const points = [];
      if (item.type === 'rect') {
        points.push({ x: item.x, y: item.y });
        points.push({ x: item.x + (item.width || 0), y: item.y });
        points.push({ x: item.x, y: item.y + (item.height || 0) });
        points.push({ x: item.x + (item.width || 0), y: item.y + (item.height || 0) });
      } else if (item.type === 'line' && item.points) {
        points.push({ x: item.points[0], y: item.points[1] });
        points.push({ x: item.points[2], y: item.points[3] });
      }

      points.forEach(p => {
        const dist = Math.sqrt(Math.pow(p.x - x, 2) + Math.pow(p.y - y, 2));
        if (dist < closestDist) {
          closestDist = dist;
          snapX = p.x;
          snapY = p.y;
        }
      });
    });

    return { x: snapX, y: snapY };
  };

  const handleDragEnd = (id: string, e: Konva.KonvaEventObject<DragEvent>) => {
    send({ type: 'DRAG_END' });
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, x: e.target.x(), y: e.target.y() } : item
      )
    );
  };

  const handleTransformEnd = (id: string, e: Konva.KonvaEventObject<Event>) => {
    const node = e.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    node.scaleX(1);
    node.scaleY(1);

    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        const newItem = { ...item, x: node.x(), y: node.y(), rotation: node.rotation() };

        if (item.type === 'rect') {
          newItem.width = Math.max(5, (item.width || 0) * scaleX);
          newItem.height = Math.max(5, (item.height || 0) * scaleY);
        } else if (item.type === 'circle') {
          newItem.radius = Math.max(5, (item.radius || 0) * scaleX);
        }
        // Assuming lines are not transformed by scaling for now, or just x/y
        return newItem;
      })
    );
  };

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (activeTool === 'select') {
      if (e.target === e.target.getStage()) {
        send({ type: 'DESELECT_ITEM' });
      }
      return;
    }

    if (activeTool === 'line') {
      const stage = e.target.getStage();
      const point = stage?.getPointerPosition();
      if (point) {
        const snapped = getSnapPoint(point.x, point.y);
        setDrawingLine({
          id: uuidv4(),
          type: 'line',
          x: 0,
          y: 0,
          points: [snapped.x, snapped.y, snapped.x, snapped.y],
          stroke: 'black',
          strokeWidth: 2
        });
        send({ type: 'DRAW_START' });
      }
    }
  };

  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (activeTool === 'line' && drawingLine) {
      const stage = e.target.getStage();
      const point = stage?.getPointerPosition();
      if (point) {
        const snapped = getSnapPoint(point.x, point.y);
        setDrawingLine({
          ...drawingLine,
          points: [drawingLine.points![0], drawingLine.points![1], snapped.x, snapped.y]
        });
      }
    }
  };

  const handleMouseUp = () => {
    if (activeTool === 'line' && drawingLine) {
      setItems(prev => [...prev, drawingLine]);
      setDrawingLine(null);
      send({ type: 'DRAW_END' });
    }
  };

  return (
    <div style={{ border: '1px solid #ccc' }}>
      <Stage
        width={window.innerWidth - 250}
        height={window.innerHeight}
        ref={stageRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        <Layer>
          {items.map((item) => {
            if (item.type === 'rect') {
              return (
                <Rect
                  key={item.id}
                  id={item.id}
                  x={item.x}
                  y={item.y}
                  width={item.width}
                  height={item.height}
                  fill={item.fill}
                  draggable={activeTool === 'select'}
                  onClick={() => activeTool === 'select' && send({ type: 'SELECT_ITEM', id: item.id })}
                  onDragStart={() => activeTool === 'select' && send({ type: 'DRAG_START', id: item.id })}
                  onDragEnd={(e) => handleDragEnd(item.id, e)}
                  onTransformEnd={(e) => handleTransformEnd(item.id, e)}
                />
              );
            } else if (item.type === 'circle') {
              return (
                <Circle
                  key={item.id}
                  id={item.id}
                  x={item.x}
                  y={item.y}
                  radius={item.radius}
                  fill={item.fill}
                  draggable={activeTool === 'select'}
                  onClick={() => activeTool === 'select' && send({ type: 'SELECT_ITEM', id: item.id })}
                  onDragStart={() => activeTool === 'select' && send({ type: 'DRAG_START', id: item.id })}
                  onDragEnd={(e) => handleDragEnd(item.id, e)}
                  onTransformEnd={(e) => handleTransformEnd(item.id, e)}
                />
              );
            } else if (item.type === 'line') {
              return (
                <Line
                  key={item.id}
                  id={item.id}
                  points={item.points}
                  stroke={item.stroke || 'black'}
                  strokeWidth={item.strokeWidth || 2}
                  draggable={activeTool === 'select'}
                  onClick={() => activeTool === 'select' && send({ type: 'SELECT_ITEM', id: item.id })}
                  onDragStart={() => activeTool === 'select' && send({ type: 'DRAG_START', id: item.id })}
                  // Line dragging logic might need offset adjustments if x/y are used, but simple lines use points.
                  // Konva might move the group or adjust x/y. Let's see. 
                  // For now, assume default dragging works (it adds x/y to relative position).
                  onDragEnd={(e) => handleDragEnd(item.id, e)}
                // Transform for line is tricky, usually disabled or handles endpoints. 
                // Transformer on Line scales it.
                />
              );
            }
            return null;
          })}
          {drawingLine && (
            <Line
              points={drawingLine.points}
              stroke="blue"
              strokeWidth={2}
              dash={[5, 5]}
            />
          )}
          <Transformer ref={transformerRef} />
        </Layer>
      </Stage>
    </div>
  );
};
