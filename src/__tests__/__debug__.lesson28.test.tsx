test('Lesson28 can be imported', async () => {
  expect(await import('../lessons/Lesson28_CastLaboratory')).toHaveProperty('default');
});
