/**
 * Types of the module that `npm run build:wasm` writes to src/wasm, a folder that Git does not keep.
 * They let the project compile without Rust. When the folder exists, TypeScript uses its types instead.
 */
declare module '*/wasm/pointer_quest_wasm' {
  type ModuleSource = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

  /** Loads the .wasm file. Nothing else in the module can be called before it finishes. */
  export default function init(
    source?: ModuleSource | Promise<ModuleSource>
  ): Promise<{ readonly memory: WebAssembly.Memory }>;

  export class AnimationEngine {
    free(): void;
    add_pointer(pointer: unknown): void;
    add_memory_block(block: unknown): void;
    remove_pointer(id: string): void;
    remove_memory_block(id: string): void;
    update_pointer_position(id: string, end_x: number, end_y: number, end_z: number): void;
    animate(delta_time: number): void;
    render(canvas_id: string): void;
    get_pointer_count(): number;
    get_memory_block_count(): number;
    set_animation_speed(speed: number): void;
    reset(): void;
  }

  export function benchmark_performance(iterations: number): number;
  export function log_memory_info(): void;
}
