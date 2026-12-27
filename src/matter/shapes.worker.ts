import { buildShape, type ShapeId } from './shapes';

/** Builds shapes away from the main thread so scrolling never stutters. */
self.onmessage = (event: MessageEvent<{ id: ShapeId; count: number }>) => {
  const { id, count } = event.data;
  const data = buildShape(id, count);
  self.postMessage({ id, data }, { transfer: [data] });
};
