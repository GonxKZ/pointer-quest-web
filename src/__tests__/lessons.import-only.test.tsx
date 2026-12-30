// Mock drei/fiber para evitar side-effects en importación
vi.mock('@react-three/drei', () => ({}));
vi.mock('@react-three/fiber', () => ({ Canvas: () => null }));

const lessons = import.meta.glob(['../lessons/Lesson01_RawPtr.tsx', '../lessons/Lesson13_CustomDeleter.tsx']);

test.each(Object.entries(lessons))('imports %s module successfully', async (_file, load) => {
  expect(await load()).toHaveProperty('default');
});
