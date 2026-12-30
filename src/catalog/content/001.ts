import type { LessonContent } from '../types';

const content001: LessonContent = {
  es: [
    {
      title: 'Nivel principiante',
      theory: [
        'Los punteros son como direcciones postales. En lugar de tener el regalo (valor), tienes la dirección donde está guardado.',
      ],
      examples: [
        {
          code: String.raw`int x = 42;
int* ptr = &x;`,
          explanation: [
            "'x' es como una casa con el número 42. 'ptr' es la dirección postal de esa casa.",
          ],
        },
        {
          code: String.raw`std::cout << *ptr << std::endl; // Imprime 42`,
          explanation: ['Para ver qué hay dentro de la casa, usamos * (como abrir la puerta)'],
        },
      ],
      exercises: [
        'Declara una variable normal (como una casa)',
        'Crea un puntero que apunte a esa variable (consigue su dirección)',
        'Usa * para ver el valor que está dentro (abre la puerta)',
      ],
    },
    {
      title: 'Nivel intermedio',
      theory: [
        'Los punteros son variables que almacenan direcciones de memoria (generalmente 8 bytes en x64). Permiten acceso indirecto a datos y son esenciales para estructuras de datos dinámicas.',
      ],
      examples: [
        {
          code: String.raw`int x = 42;
int* ptr = &x;
std::cout << "Dirección: " << ptr << std::endl;
std::cout << "Valor: " << *ptr << std::endl;`,
          explanation: ['& obtiene la dirección, * accede al valor apuntado'],
        },
        {
          code: String.raw`ptr = nullptr; // Puntero seguro
if (ptr != nullptr) {
    *ptr = 100;
}`,
          explanation: [
            'La comprobación evita usar un puntero nulo. nullptr por sí solo no protege: desreferenciarlo es comportamiento indefinido',
          ],
        },
      ],
      exercises: [
        'Experimenta con diferentes tipos de datos (float, char, bool)',
        'Usa sizeof() para ver el tamaño de punteros vs variables normales',
        'Implementa verificaciones de nullptr antes de cada acceso',
        'Modifica valores a través de punteros y observa los cambios',
      ],
    },
    {
      title: 'Nivel experto',
      theory: [
        'Los punteros en C++ son tipos que contienen direcciones de memoria. En las plataformas habituales ocupan siempre lo mismo (8 bytes en x64), sea cual sea el tipo apuntado. La aritmética de punteros opera en elementos, no en bytes, y requiere comprensión del modelo de memoria.',
      ],
      examples: [
        {
          code: String.raw`int arr[5] = {10,20,30,40,50};
int* ptr = arr;
std::cout << sizeof(int*) << " bytes" << std::endl;
std::cout << ptr[2] << " == " << *(ptr + 2) << std::endl;`,
          explanation: ['Punteros tienen tamaño fijo. Sintaxis [] y *(ptr + n) son equivalentes'],
        },
        {
          code: String.raw`struct Node { int data; Node* next; };
Node* head = new Node{42, nullptr};
std::cout << head->data << std::endl; // Equivalente a (*head).data`,
          explanation: ['Punteros a structs usan -> para acceso a miembros'],
        },
      ],
      exercises: [
        'Implementa aritmética de punteros con arrays multidimensionales',
        'Crea estructuras autorreferenciales (linked lists con punteros)',
        'Implementa algoritmos de búsqueda usando solo punteros',
        'Analiza implicaciones de cache con acceso a través de punteros',
        'Compara rendimiento: acceso directo vs punteros',
      ],
    },
  ],
};

export default content001;
