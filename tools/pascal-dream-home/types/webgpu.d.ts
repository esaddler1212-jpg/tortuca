/** Minimal WebGPU typings for the preview hint (full viewer ships its own runtime checks). */
interface GPUAdapterInfo {
  readonly description?: string
  readonly device?: string
}

interface GPUAdapter {
  readonly info: GPUAdapterInfo
}

interface GPU {
  requestAdapter(): Promise<GPUAdapter | null>
}

interface Navigator {
  readonly gpu?: GPU
}