import { createLab, type LabRequest } from './lab';

const lab = createLab((frame) => {
  const buffers = [frame.field.buffer, ...frame.weights.map((w) => w.buffer)] as Transferable[];
  self.postMessage(frame, { transfer: buffers });
}, 14);

self.onmessage = (event: MessageEvent<LabRequest>) => lab.handle(event.data);
