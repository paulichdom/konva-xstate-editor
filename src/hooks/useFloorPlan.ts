import { useAtom } from 'jotai';
import { floorPlanAtom } from '../atoms/store';
import { FloorPlan } from '../types';
import axios from 'axios';
import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:3001/api/floorplan';

export const useFloorPlan = () => {
  const [floorPlan, setFloorPlan] = useAtom(floorPlanAtom);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPlan = async () => {
    setLoading(true);
    try {
      const response = await axios.get<FloorPlan>(API_URL);
      setFloorPlan(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load floor plan');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const savePlan = async () => {
    if (!floorPlan) return;
    try {
      await axios.post(API_URL, floorPlan);
      alert('Plan saved successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to save plan');
    }
  };

  useEffect(() => {
    loadPlan();
  }, []);

  return { floorPlan, loading, error, savePlan };
};
