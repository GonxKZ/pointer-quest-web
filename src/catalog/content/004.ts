import type { LessonContent } from '../types';

const content004: LessonContent = {
  es: [
    {
      title: 'Nivel principiante',
      theory: [
        '**¿Qué es new y delete?**',
        '**new**: Es un operador que reserva memoria en el HEAP y devuelve un puntero a esa memoria.',
        '**delete**: Es un operador que libera la memoria que fue reservada con new.',
        '**Analogía cotidiana:**',
        'Imagina que vas a una biblioteca:',
        [
          '`new` = Pedir prestado un libro (te dan la ubicación)',
          'El puntero = La ubicación del libro en los estantes',
          '`delete` = Devolver el libro para que otros lo usen',
        ],
        '**REGLA DE ORO:** **Cada new debe tener exactamente un delete**',
      ],
      examples: [
        {
          code: String.raw`// new y delete - El ciclo completo de vida
#include <iostream>

int main() {
    std::cout << "=== NEW Y DELETE - GESTIÓN MANUAL ===" << std::endl;

    // PASO 1: Crear memoria con new
    int* puntero = new int(42);
    std::cout << "1. Memoria creada con new: " << *puntero << std::endl;

    // PASO 2: Usar la memoria
    *puntero = 100;  // Modificar el valor
    std::cout << "2. Valor modificado: " << *puntero << std::endl;

    // PASO 3: Liberar memoria con delete
    delete puntero;
    std::cout << "3. Memoria liberada con delete" << std::endl;

    // ¡IMPORTANTE! Asignar nullptr después de delete
    puntero = nullptr;
    std::cout << "4. Puntero ahora es nullptr (seguro)" << std::endl;

    return 0;
}`,
          explanation: [
            '**Ciclo completo de new/delete:**',
            {
              steps: [
                '`new int(42)`: Reserva memoria e inicializa con 42',
                '`*puntero = 100`: Usa la memoria como una variable normal',
                '`delete puntero`: Libera la memoria (¡OBLIGATORIO!)',
                '`puntero = nullptr`: Evita que este puntero se quede colgando',
              ],
            },
          ],
        },
        {
          code: String.raw`// Función segura que maneja su propia memoria
#include <iostream>

void procesar_datos() {
    // Crear array dinámico
    int* datos = new int[5];

    // Inicializar datos
    for(int i = 0; i < 5; i++) {
        datos[i] = i * 10;
        std::cout << "datos[" << i << "] = " << datos[i] << std::endl;
    }

    // ¡REGLA CRÍTICA!
    // Si esta función termina sin delete, ¡FUGA DE MEMORIA!
    delete[] datos;  // ¡Obligatorio para arrays!
    std::cout << "Memoria liberada correctamente" << std::endl;
}

int main() {
    procesar_datos();
    std::cout << "Función completada sin fugas de memoria" << std::endl;
    return 0;
}`,
          explanation: [
            '**Función que gestiona su propia memoria:**',
            {
              steps: [
                '`new int[5]`: Crea array dinámico',
                'Usar el array como uno normal',
                '`delete[] datos`: ¡CRÍTICO! Libera el array',
                'Sin este delete = **FUGA DE MEMORIA**',
              ],
            },
            '**Nota:** Para arrays usar `delete[]`, no `delete`',
          ],
        },
      ],
      exercises: [
        'Declara un puntero y úsalo para crear memoria con new',
        'Almacena un valor en la memoria recién creada',
        'Modifica el valor a través del puntero',
        'Libera la memoria correctamente con delete',
        'Asigna nullptr después del delete para seguridad',
        'Crea y usa un array dinámico con new[]',
        'Implementa una función que gestione su propia memoria',
      ],
    },
    {
      title: 'Nivel intermedio',
      theory: [
        'La gestión manual de memoria es una de las características más poderosas (y peligrosas) de C++. Mientras que lenguajes como Java o Python manejan la memoria automáticamente, C++ te da el control total, pero con gran responsabilidad.',
        '**Situaciones donde usar new/delete:**',
        [
          '**Objetos grandes** que no caben en el stack',
          '**Datos con vida útil indeterminada**',
          '**Polimorfismo** (objetos de diferentes clases)',
          '**Estructuras de datos dinámicas** (listas, árboles, grafos)',
        ],
        '**Alternativas modernas:**',
        [
          '`std::unique_ptr` y `std::shared_ptr`',
          'Contenedores STL (`std::vector`, `std::string`)',
          'RAII (Resource Acquisition Is Initialization)',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <memory>

// VERSIÓN PELIGROSA - Gestión manual
void version_peligrosa() {
    int* manual = new int(42);

    if (rand() % 2) {  // Condición aleatoria
        std::cout << "Retornando temprano..." << std::endl;
        return;  // ¡FUGA DE MEMORIA! Olvidamos delete
    }

    std::cout << "Valor: " << *manual << std::endl;
    delete manual;  // Solo se ejecuta si no hay return temprano
}

// VERSIÓN SEGURA - Smart pointer
void version_segura() {
    std::unique_ptr<int> inteligente = std::make_unique<int>(42);

    if (rand() % 2) {
        std::cout << "Retornando temprano..." << std::endl;
        return;  // Sin fugas - el unique_ptr libera automáticamente
    }

    std::cout << "Valor: " << *inteligente << std::endl;
    // Memoria liberada automáticamente al salir del scope
}

int main() {
    std::cout << "Versión peligrosa:" << std::endl;
    // version_peligrosa();  // ¡Descomenta bajo tu propio riesgo!

    std::cout << "\nVersión segura:" << std::endl;
    version_segura();

    return 0;
}`,
          explanation: [
            'Comparación crítica entre gestión manual y smart pointers:',
            '**Gestión Manual (Peligrosa):**',
            [
              'Fácil olvidar delete',
              'Return temprano = fuga de memoria',
              'Excepciones = fuga de memoria',
              'Requiere disciplina extrema',
            ],
            '**Smart Pointers (Seguros):**',
            [
              'Liberación automática',
              'Excepciones-safe',
              'Sin fugas, salvo si varios shared_ptr forman un ciclo',
              'Gestión automática',
            ],
          ],
        },
      ],
      exercises: [
        'Implementa una clase que use new/delete para gestión interna',
        'Crea funciones que manejen returns tempranos sin fugas',
        'Compara el uso de raw pointers vs smart pointers',
        'Implementa una estructura de datos que use new/delete',
        'Mide el rendimiento de gestión manual vs automática',
        'Refactoriza código legacy para usar smart pointers',
        'Identifica y arregla memory leaks en código existente',
      ],
    },
    {
      title: 'Nivel experto',
      theory: [
        'La gestión manual de memoria es fundamental para el rendimiento y control en sistemas embebidos, motores de videojuegos y aplicaciones de alto rendimiento. Sin embargo, requiere un entendimiento profundo de:',
        '**Aspectos técnicos avanzados:**',
        [
          '**Memory alignment** y optimización de cache',
          '**Placement new** para control preciso de ubicación',
          '**Custom allocators** para estrategias específicas',
          '**Memory pools** para evitar fragmentación',
          '**Exception safety** en gestión manual',
        ],
        '**Patrones de diseño:**',
        [
          '**RAII (Resource Acquisition Is Initialization)**',
          '**Smart pointers con deleters personalizados**',
          '**Memory ownership semantics**',
          '**Rule of Three/Five/Zero**',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <new>  // Para placement new
#include <memory>

// Ejemplo avanzado: Placement new y custom allocation
class Buffer {
private:
    char* data;
    size_t size;

public:
    Buffer(size_t s) : size(s) {
        data = new char[size];
        std::cout << "Constructor: " << size << " bytes asignados" << std::endl;
    }

    // Placement new - construye objeto en memoria existente
    void* operator new(size_t, void* location) {
        std::cout << "Placement new: usando memoria existente" << std::endl;
        return location;
    }

    // Constructor para placement new
    Buffer(size_t s, const char* initial) : size(s) {
        data = new char[size];
        if (initial) {
            std::copy(initial, initial + std::min(size, strlen(initial)), data);
        }
        std::cout << "Placement constructor: " << (initial ? initial : "sin inicialización") << std::endl;
    }

    ~Buffer() {
        delete[] data;
        std::cout << "Destructor: memoria liberada" << std::endl;
    }

    void mostrar() const {
        std::cout << "Buffer: ";
        for(size_t i = 0; i < std::min(size, size_t(10)); i++) {
            std::cout << (data[i] ? data[i] : '.');
        }
        std::cout << std::endl;
    }
};

int main() {
    std::cout << "=== NEW AVANZADO ===" << std::endl;

    // 1. New normal
    Buffer* normal = new Buffer(10);
    normal->mostrar();
    delete normal;

    std::cout << std::endl;

    // 2. Placement new
    char memoria[sizeof(Buffer)];
    Buffer* colocado = new(memoria) Buffer(5, "Hola");
    colocado->mostrar();

    // 3. Destrucción manual para placement new
    colocado->~Buffer();
    std::cout << "Placement new destruido manualmente" << std::endl;

    return 0;
}`,
          explanation: [
            'Ejemplo avanzado de técnicas de gestión manual de memoria:',
            {
              steps: [
                '**Constructor normal** con new/delete estándar',
                '**Placement new** construye objeto en memoria pre-asignada',
                '**Destructor manual** requerido para placement new',
                'Control preciso de ciclo de vida de objetos',
              ],
            },
            '**Casos de uso:**',
            [
              'Pools de objetos',
              'Serialización personalizada',
              'Optimizaciones de rendimiento extremo',
              'Sistemas embebidos con memoria limitada',
            ],
          ],
        },
      ],
      exercises: [
        'Implementa placement new para optimizar creación de objetos',
        'Crea un custom allocator para tu aplicación específica',
        'Implementa un memory pool que evite fragmentación',
        'Crea smart pointers con deleters personalizados',
        'Compara rendimiento de diferentes estrategias de allocation',
        'Implementa RAII wrapper para recursos no-memoria',
        'Diseña sistema de gestión de memoria para motor de videojuegos',
        'Implementa herramientas de debugging para memory leaks',
      ],
    },
  ],
};

export default content004;
