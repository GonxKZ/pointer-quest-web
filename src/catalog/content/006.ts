import type { LessonContent } from '../types';

const content006: LessonContent = {
  es: [
    {
      title: 'Nivel principiante',
      theory: [
        '**¿Qué son los Arrays Dinámicos?**',
        'Los arrays dinámicos permiten crear arrays cuyo tamaño se determina en tiempo de ejecución. A diferencia de los arrays normales que tienen tamaño fijo, los arrays dinámicos se crean en el HEAP.',
        '**Concepto Clave:**',
        [
          '**Array estático**: `int arr[5];` - Tamaño fijo en compilación',
          '**Array dinámico**: `new int[5];` - Tamaño decidido en ejecución',
          '**new[]**: Reserva memoria para múltiples elementos',
          '**delete[]**: Libera memoria de arrays dinámicos',
        ],
        '**REGLA CRÍTICA:** **new[] siempre debe ir con delete[]**',
      ],
      examples: [
        {
          code: String.raw`// ARRAYS DINÁMICOS - Tu primer array en el heap
#include <iostream>

int main() {
    std::cout << "=== ARRAYS DINÁMICOS CON new[] ===" << std::endl;

    // Crear array dinámico de 5 enteros
    int* array_dinamico = new int[5];
    std::cout << "1. Array dinámico creado en el heap" << std::endl;

    // Inicializar valores
    for(int i = 0; i < 5; i++) {
        array_dinamico[i] = (i + 1) * 10;
        std::cout << "   array_dinamico[" << i << "] = " << array_dinamico[i] << std::endl;
    }

    // Usar el array como uno normal
    std::cout << "2. Suma de elementos: ";
    int suma = 0;
    for(int i = 0; i < 5; i++) {
        suma += array_dinamico[i];
    }
    std::cout << suma << std::endl;

    // ¡CRÍTICO! Liberar con delete[] (no delete)
    delete[] array_dinamico;
    array_dinamico = nullptr;
    std::cout << "3. Array liberado correctamente con delete[]" << std::endl;

    return 0;
}`,
          explanation: [
            '**Ciclo completo de new[]/delete[]:**',
            {
              steps: [
                '`new int[5]`: Reserva espacio para 5 enteros en el heap',
                '`array_dinamico[i]`: Acceso normal como array estático',
                '`delete[] array_dinamico`: ¡OBLIGATORIO! Libera el array completo',
                '`nullptr`: Evita que este puntero se quede colgando',
              ],
            },
            '**Nota:** delete[] llama al destructor de cada elemento si es una clase',
          ],
        },
        {
          code: String.raw`// COMPARACIÓN: Array estático vs dinámico
#include <iostream>

int main() {
    std::cout << "=== ARRAY ESTÁTICO vs DINÁMICO ===" << std::endl;

    // ARRAY ESTÁTICO - Tamaño fijo
    int estatico[3] = {1, 2, 3};
    std::cout << "Array estático: ";
    for(int valor : estatico) {
        std::cout << valor << " ";
    }
    std::cout << std::endl;

    // ARRAY DINÁMICO - Tamaño variable
    int tamano = 3;
    int* dinamico = new int[tamano];

    // Inicializar dinámicamente
    for(int i = 0; i < tamano; i++) {
        dinamico[i] = (i + 1) * 100;
    }

    std::cout << "Array dinámico: ";
    for(int i = 0; i < tamano; i++) {
        std::cout << dinamico[i] << " ";
    }
    std::cout << std::endl;

    // Liberar memoria
    delete[] dinamico;
    dinamico = nullptr;

    return 0;
}`,
          explanation: [
            '**Comparación clave:**',
            '**Array Estático:**',
            [
              'Tamaño conocido en compilación',
              'Vive en el stack si es una variable local',
              'Se destruye automáticamente',
              'Sintaxis simple: `int arr[5]`',
            ],
            '**Array Dinámico:**',
            [
              'Tamaño decidido en ejecución',
              'Vive en heap',
              'Debes liberarlo manualmente',
              'Sintaxis: `new int[5]`, `delete[]`',
            ],
          ],
        },
      ],
      exercises: [
        'Declara un array dinámico con new[] especificando el tamaño',
        'Inicializa todos los elementos del array dinámico',
        'Calcula la suma de todos los elementos',
        'Libera correctamente la memoria con delete[]',
        'Asigna nullptr después de delete[]',
        'Crea una función que devuelva un array dinámico',
        'Implementa redimensionamiento dinámico de arrays',
      ],
    },
    {
      title: 'Nivel intermedio',
      theory: [
        'Los arrays dinámicos son fundamentales para estructuras de datos flexibles, pero requieren cuidado especial. new[] no solo reserva memoria, sino que también llama a constructores si es necesario.',
        '**Diferencias críticas con new:**',
        [
          '**new**: Para objetos individuales',
          '**new[]**: Para arrays de objetos',
          '**delete**: Llama destructor una vez',
          '**delete[]**: Llama destructor para cada elemento',
        ],
        '**Casos de uso avanzados:**',
        [
          'Arrays de objetos personalizados',
          'Buffers de tamaño variable',
          'Caches dinámicos',
          'Pools de objetos',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <string>

class Elemento {
private:
    int id;
    std::string nombre;

public:
    Elemento(int i = 0, const std::string& n = "desconocido")
        : id(i), nombre(n) {
        std::cout << "Constructor Elemento(" << id << ", " << nombre << ")" << std::endl;
    }

    ~Elemento() {
        std::cout << "Destructor Elemento(" << id << ", " << nombre << ")" << std::endl;
    }

    void mostrar() const {
        std::cout << "Elemento " << id << ": " << nombre << std::endl;
    }
};

int main() {
    std::cout << "=== ARRAYS DINÁMICOS DE OBJETOS ===" << std::endl;

    int tamano = 3;

    // Crear array de objetos - new[] llama a constructores
    Elemento* elementos = new Elemento[tamano];

    std::cout << "\n--- Usando los elementos ---" << std::endl;
    for(int i = 0; i < tamano; i++) {
        elementos[i].mostrar();
    }

    std::cout << "\n--- Liberando array ---" << std::endl;
    // delete[] llama a destructores de TODOS los elementos
    delete[] elementos;
    elementos = nullptr;

    std::cout << "\nTodos los destructores fueron llamados" << std::endl;

    return 0;
}`,
          explanation: [
            '**Arrays de objetos personalizados:**',
            {
              steps: [
                '**new Elemento[3]**: Llama constructor 3 veces',
                '**delete[] elementos**: Llama destructor 3 veces',
                'Cada elemento se inicializa correctamente',
                'Cada elemento se destruye correctamente',
              ],
            },
            '**Importante:** Usar delete en lugar de delete[] es comportamiento indefinido. No se puede contar con que se llame a un solo destructor: el programa puede abortar.',
          ],
        },
      ],
      exercises: [
        'Crea una clase con constructor y destructor que muestre mensajes',
        'Crea un array dinámico de objetos de tu clase',
        'Verifica que se llamen todos los constructores y destructores',
        'Compara comportamiento con delete vs delete[]',
        'Implementa una función que gestione arrays de objetos',
        'Crea un sistema de gestión de objetos con arrays dinámicos',
        'Implementa resize para arrays dinámicos de objetos',
      ],
    },
    {
      title: 'Nivel experto',
      theory: [
        'Los arrays dinámicos requieren consideraciones avanzadas de rendimiento, alineación de memoria y gestión de excepciones. new[] puede fallar y lanzar std::bad_alloc.',
        '**Técnicas avanzadas:**',
        [
          '**Placement new[]**: Control preciso de ubicación',
          '**Custom allocators**: Estrategias de asignación personalizadas',
          '**Exception safety**: Manejo robusto de fallos de asignación',
          '**Memory alignment**: Optimización de acceso a cache',
          '**RAII wrappers**: Gestión automática de arrays dinámicos',
        ],
        '**Alternativas modernas:**',
        [
          '`std::vector<T>`: Array dinámico automático',
          '`std::unique_ptr<T[]>`: Puntero inteligente para arrays',
          '`std::array<T, N>`: Array estático con interfaz de contenedor',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <memory>
#include <vector>
#include <new>  // Para placement new

// Clase para demostrar gestión avanzada
class Buffer {
private:
    char* data;
    size_t size;

public:
    Buffer(size_t s) : size(s) {
        data = new char[size];
        std::fill(data, data + size, 0);
        std::cout << "Buffer creado: " << size << " bytes" << std::endl;
    }

    ~Buffer() {
        delete[] data;
        std::cout << "Buffer destruido: " << size << " bytes" << std::endl;
    }

    // Sobrecarga de new[] para debugging
    void* operator new[](size_t size) {
        std::cout << "new[] llamado: " << size << " bytes" << std::endl;
        return ::operator new[](size);
    }

    // Sobrecarga de delete[] para debugging
    void operator delete[](void* ptr, size_t size) {
        std::cout << "delete[] llamado: " << size << " bytes" << std::endl;
        ::operator delete[](ptr, size);
    }
};

int main() {
    std::cout << "=== GESTIÓN AVANZADA DE ARRAYS DINÁMICOS ===" << std::endl;

    // 1. Array dinámico tradicional
    std::cout << "\n--- 1. new[] / delete[] tradicional ---" << std::endl;
    Buffer* buffers = new Buffer[3];  // Llama operator new[]
    delete[] buffers;                 // Llama operator delete[]

    // 2. Smart pointer para arrays
    std::cout << "\n--- 2. std::unique_ptr para arrays ---" << std::endl;
    std::unique_ptr<Buffer[]> smart_buffers(new Buffer[2]);
    // Se libera automáticamente

    // 3. std::vector - solución moderna
    std::cout << "\n--- 3. std::vector - solución moderna ---" << std::endl;
    std::vector<Buffer> vector_buffers(2);  // Gestión automática
    // Se libera automáticamente

    std::cout << "\nTodos los recursos liberados automáticamente" << std::endl;

    return 0;
}`,
          explanation: [
            '**Gestión avanzada de arrays dinámicos:**',
            {
              steps: [
                '**Operator new[]/delete[]** personalizado para debugging',
                '**std::unique_ptr<T[]>** para gestión automática de arrays',
                '**std::vector** como alternativa moderna y segura',
                '**RAII** que previene fugas de memoria',
              ],
            },
            '**Patrones recomendados:**',
            [
              'Usar std::vector en lugar de new[]/delete[]',
              'Usar unique_ptr<T[]> para ownership claro',
              'Sobrecargar new[]/delete[] solo para debugging avanzado',
              'Preferir contenedores STL sobre gestión manual',
            ],
          ],
        },
      ],
      exercises: [
        'Sobrecarga operator new[] y delete[] para tu clase',
        'Implementa gestión de excepciones para new[] fallido',
        'Compara rendimiento de new[] vs std::vector',
        'Implementa custom allocator para arrays dinámicos',
        'Crea wrapper RAII para arrays dinámicos',
        'Migra código legacy de new[]/delete[] a std::vector',
        'Implementa profiling de uso de memoria para arrays',
        'Desarrolla librería segura para arrays dinámicos',
      ],
    },
  ],
};

export default content006;
