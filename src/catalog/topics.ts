/** The topics of the course, in the order in which the lessons reach them. */
export const topics = [
  { id: 'basics', name: { es: 'Fundamentos', en: 'Fundamentals' } },
  { id: 'unique-ptr', name: { es: 'unique_ptr', en: 'unique_ptr' } },
  { id: 'shared-ptr', name: { es: 'shared_ptr y weak_ptr', en: 'shared_ptr and weak_ptr' } },
  { id: 'functions-and-c', name: { es: 'Funciones, C y ABI', en: 'Functions, C and ABI' } },
  { id: 'containers', name: { es: 'Contenedores y vistas', en: 'Containers and views' } },
  { id: 'low-level', name: { es: 'Memoria a bajo nivel', en: 'Low-level memory' } },
  { id: 'ownership', name: { es: 'RAII y propiedad', en: 'RAII and ownership' } },
  { id: 'concurrency', name: { es: 'Concurrencia', en: 'Concurrency' } },
  { id: 'patterns', name: { es: 'Patrones de diseño', en: 'Design patterns' } },
  {
    id: 'modern-cpp',
    name: { es: 'Plantillas y C++ moderno', en: 'Templates and modern C++' },
  },
  { id: 'diagnostics', name: { es: 'Diagnóstico y pruebas', en: 'Diagnostics and testing' } },
  { id: 'lifetime', name: { es: 'Aliasing y tiempo de vida', en: 'Aliasing and lifetime' } },
  { id: 'applications', name: { es: 'Aplicaciones', en: 'Applications' } },
  { id: 'exams', name: { es: 'Exámenes', en: 'Exams' } },
] as const;

export type TopicId = (typeof topics)[number]['id'];
