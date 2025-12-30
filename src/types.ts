export interface Point {
  x: number;
  y: number;
}

export type ShapeType = 'rect' | 'circle' | 'line';

export interface FloorPlanItem {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  width?: number;
  height?: number;
  radius?: number;
  points?: number[]; // [x1, y1, x2, y2]
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  rotation?: number;
}

export interface FloorPlan {
  id: string;
  version: number;
  items: FloorPlanItem[];
}
