'use client';
import { useState, useRef, useCallback } from 'react';

export interface MobileNetResult {
  topPredictions: { className: string; probability: number }[];
  cropRelevanceScore: number; // 0-100, how relevant the top predictions are to crops/plants
  isLoaded: boolean;
  isRunning: boolean;
  error: string | null;
}

// Keywords that indicate plant/crop/disease relevance in MobileNet ImageNet classes
const CROP_RELEVANT_KEYWORDS = [
  'leaf', 'plant', 'flower', 'fruit', 'vegetable', 'herb', 'tree', 'grass',
  'corn', 'wheat', 'rice', 'potato', 'tomato', 'pepper', 'onion', 'cabbage',
  'lettuce', 'spinach', 'bean', 'pea', 'cucumber', 'squash', 'pumpkin',
  'banana', 'mango', 'fungus', 'mushroom', 'moss', 'fern', 'blight',
  'rust', 'mold', 'rot', 'spot', 'wilt', 'canker', 'scab', 'smut',
  'garden', 'field', 'farm', 'crop', 'soil', 'root', 'stem', 'seed',
];

function computeCropRelevanceScore(predictions: { className: string; probability: number }[]): number {
  let score = 0;
  for (const pred of predictions) {
    const lowerClass = pred.className.toLowerCase();
    const isRelevant = CROP_RELEVANT_KEYWORDS.some((kw) => lowerClass.includes(kw));
    if (isRelevant) {
      score += pred.probability * 100;
    }
  }
  return Math.min(100, Math.round(score));
}

export function useMobileNetAnalysis() {
  const modelRef = useRef<any>(null);
  const [state, setState] = useState<MobileNetResult>({
    topPredictions: [],
    cropRelevanceScore: 0,
    isLoaded: false,
    isRunning: false,
    error: null,
  });

  const loadModel = useCallback(async () => {
    if (modelRef.current) return; // already loaded
    try {
      // Dynamically import to avoid SSR issues
      const tf = await import('@tensorflow/tfjs');
      await tf.ready();
      const mobilenet = await import('@tensorflow-models/mobilenet');
      modelRef.current = await mobilenet.load({ version: 2, alpha: 1.0 });
      setState((prev) => ({ ...prev, isLoaded: true }));
    } catch (err: any) {
      setState((prev) => ({ ...prev, error: 'MobileNetV2 model failed to load.' }));
    }
  }, []);

  const analyzeImage = useCallback(
    async (imageElement: HTMLImageElement | HTMLCanvasElement): Promise<MobileNetResult | null> => {
      if (!modelRef.current) {
        await loadModel();
      }
      if (!modelRef.current) return null;

      setState((prev) => ({ ...prev, isRunning: true, error: null }));
      try {
        const predictions = await modelRef.current.classify(imageElement, 5);
        const topPredictions = predictions.map((p: any) => ({
          className: p.className,
          probability: Math.round(p.probability * 100),
        }));
        const cropRelevanceScore = computeCropRelevanceScore(
          predictions.map((p: any) => ({ className: p.className, probability: p.probability }))
        );
        const result: MobileNetResult = {
          topPredictions,
          cropRelevanceScore,
          isLoaded: true,
          isRunning: false,
          error: null,
        };
        setState(result);
        return result;
      } catch (err: any) {
        const errorResult: MobileNetResult = {
          topPredictions: [],
          cropRelevanceScore: 0,
          isLoaded: true,
          isRunning: false,
          error: 'MobileNetV2 inference failed.',
        };
        setState(errorResult);
        return null;
      }
    },
    [loadModel]
  );

  return { ...state, loadModel, analyzeImage };
}
