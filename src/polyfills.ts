import { Buffer } from 'buffer';

if (typeof window !== 'undefined') {
  (window as any).global = window;
  (window as any).process = {
    env: { DEBUG: undefined },
    version: '',
    nextTick: (cb: any) => setTimeout(cb, 0),
  } as any;
  (window as any).Buffer = Buffer;
}
