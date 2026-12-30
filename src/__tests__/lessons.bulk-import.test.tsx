vi.setConfig({ testTimeout: 30_000 });

// Mock drei/fiber para evitar side-effects en importación
vi.mock('@react-three/drei', () => ({}));
vi.mock('@react-three/fiber', () => ({ Canvas: () => null }));

const lessons = Object.entries(import.meta.glob('../lessons/*.tsx'));

test.each(lessons)('%s can be imported', async (_file, load) => {
  expect(await load()).toHaveProperty('default');
});
