// wasm-pack writes the real module, and Git does not keep it. Without it the hook uses its JavaScript engine
export default function init(): Promise<never> {
  return Promise.reject(new Error('npm run build:wasm has not been run'));
}
