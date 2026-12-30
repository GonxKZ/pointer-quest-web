test('Lesson37 can be imported', async () => {
  expect(await import('../lessons/Lesson37_CyclicSharedPtr')).toHaveProperty('default');
});
