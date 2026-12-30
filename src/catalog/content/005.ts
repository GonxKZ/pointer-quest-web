import type { LessonContent } from '../types';

const content005: LessonContent = {
  es: [
    {
      title: 'Nivel principiante',
      theory: [
        '**¿Qué es el Double Delete?**',
        'El **double delete** es uno de los errores más peligrosos en C++. Ocurre cuando llamas `delete` dos veces sobre la misma memoria. Es comportamiento indefinido: el programa puede abortar, corromper el heap o seguir como si nada.',
        '**Concepto clave:**',
        [
          '**Primera llamada a delete**: Libera memoria correctamente',
          '**Segunda llamada a delete**: **COMPORTAMIENTO INDEFINIDO**',
          '**Resultado**: Crash, corrupción del heap, vulnerabilidades de seguridad',
        ],
        '**Analogía cotidiana:**',
        'Imagina que devuelves un libro a la biblioteca:',
        [
          'Primera devolución = Todo bien',
          'Segunda devolución = ¡Confusión total! El sistema de la biblioteca se corrompe',
        ],
      ],
      examples: [
        {
          code: String.raw`// DOUBLE DELETE - ¡ERROR FATAL!
// Este código causa CORRUPCIÓN DEL HEAP

#include <iostream>

int main() {
    std::cout << "=== DEMOSTRACIÓN DOUBLE DELETE ===" << std::endl;

    // PASO 1: Crear memoria
    int* puntero = new int(42);
    std::cout << "1. Memoria creada: " << *puntero << std::endl;

    // PASO 2: Primer delete (correcto)
    delete puntero;
    std::cout << "2. Primer delete: memoria liberada" << std::endl;

    // PASO 3: ¡SEGUNDO DELETE! (FATAL)
    std::cout << "3. Intentando segundo delete..." << std::endl;
    // delete puntero;  // ¡ESTO CAUSARÍA CRASH!

    std::cout << "4. Segundo delete comentado para evitar crash" << std::endl;

    return 0;
}`,
          explanation: [
            '**¿Por qué es tan peligroso?**',
            {
              steps: [
                '`new int(42)`: Crea memoria en el heap',
                '`delete puntero`: Libera memoria correctamente',
                '`delete puntero`: **COMPORTAMIENTO INDEFINIDO**',
              ],
            },
            '**¿Qué pasa internamente?**',
            [
              'El heap manager marca la memoria como libre',
              'Segundo delete intenta liberar memoria ya liberada',
              'Si el heap manager se da cuenta, aborta el programa',
              'Si no, sus estructuras de datos pueden corromperse y dar problemas más tarde',
            ],
          ],
        },
        {
          code: String.raw`// PREVENCIÓN DE DOUBLE DELETE
#include <iostream>

int main() {
    std::cout << "=== PREVENCIÓN DOUBLE DELETE ===" << std::endl;

    // FORMA SEGURA: Asignar nullptr después de delete
    int* seguro = new int(100);
    std::cout << "1. Puntero creado: " << *seguro << std::endl;

    // Liberar y asignar nullptr
    delete seguro;
    seguro = nullptr;  // ¡PROTECCIÓN!
    std::cout << "2. Memoria liberada y puntero = nullptr" << std::endl;

    // Ahora es seguro llamar delete nuevamente
    if (seguro != nullptr) {
        delete seguro;
        std::cout << "3. Delete condicional ejecutado" << std::endl;
    } else {
        std::cout << "3. Delete omitido porque puntero es nullptr" << std::endl;
    }

    // Función segura que previene double delete
    auto delete_seguro = [](int*& ptr) {
        if (ptr != nullptr) {
            delete ptr;
            ptr = nullptr;
            std::cout << "Función: Puntero liberado y puesto a nullptr" << std::endl;
        } else {
            std::cout << "Función: Puntero ya era nullptr" << std::endl;
        }
    };

    // Probar función segura
    int* test = new int(200);
    delete_seguro(test);  // Libera y asigna nullptr
    delete_seguro(test);  // Seguro, no hace nada

    return 0;
}`,
          explanation: [
            '**Técnicas de prevención:**',
            {
              steps: [
                '**Asignar nullptr después de delete**',
                '**Verificar antes de cada delete**',
                '**Usar funciones helper seguras**',
                '**Smart pointers (solución automática)**',
              ],
            },
            '**Regla de oro:** **Siempre asigna nullptr después de delete**. Protege esa variable, no las otras copias del puntero',
          ],
        },
      ],
      exercises: [
        'Crea código que demuestre el peligro del double delete',
        'Modifica el código para prevenir double delete con nullptr',
        'Implementa una función segura que libere memoria sin riesgos',
        'Identifica todos los lugares en código donde puede ocurrir double delete',
        'Crea una clase que garantice que delete solo se llame una vez',
        'Escribe código que muestre las consecuencias del double delete',
      ],
    },
    {
      title: 'Nivel intermedio',
      theory: [
        'El double delete es especialmente problemático en programas complejos con múltiples propietarios de punteros. Los síntomas pueden no aparecer inmediatamente, haciendo el debugging muy difícil.',
        '**Síntomas del double delete:**',
        [
          '**Crashes aleatorios** en tiempo de ejecución',
          '**Corrupción de datos** en estructuras no relacionadas',
          '**Violaciones de acceso** en malloc/free',
          '**Comportamiento errático** del programa',
        ],
        '**Situaciones de riesgo:**',
        [
          '**Punteros compartidos** entre funciones',
          '**Containers de punteros** sin gestión clara',
          '**Excepciones** que interrumpen la limpieza',
          '**Código legacy** sin convenciones claras',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <vector>
#include <exception>

class GestorRecursos {
private:
    int* recurso;
    bool liberado;

public:
    GestorRecursos(int valor = 0) : recurso(new int(valor)), liberado(false) {
        std::cout << "Recurso creado: " << *recurso << std::endl;
    }

    ~GestorRecursos() {
        liberar();
    }

    void liberar() {
        if (!liberado) {
            delete recurso;
            recurso = nullptr;
            liberado = true;
            std::cout << "Recurso liberado" << std::endl;
        }
    }

    int* obtener_recurso() {
        return recurso;
    }
};

void funcion_riesgosa() {
    GestorRecursos gestor(42);
    int* puntero_externo = gestor.obtener_recurso();

    std::cout << "Usando recurso: " << *puntero_externo << std::endl;

    // ¡PROBLEMA! Si hay una excepción aquí...
    // throw std::runtime_error("Error inesperado");

    // Y luego alguien más intenta usar el puntero...
    // delete puntero_externo;  // ¡DOUBLE DELETE!

    // Solución: no liberar manualmente, dejar que el destructor lo haga
}

int main() {
    try {
        funcion_riesgosa();
    } catch (const std::exception& e) {
        std::cout << "Excepción capturada: " << e.what() << std::endl;
        // El destructor de GestorRecursos se llama automáticamente
        // y libera el recurso de forma segura
    }

    return 0;
}`,
          explanation: [
            'Ejemplo de double delete en gestión compleja de recursos:',
            '**Problemas comunes:**',
            {
              steps: [
                '**Múltiples propietarios** de un mismo puntero',
                '**Excepciones** que interrumpen limpieza',
                '**Falta de convención** clara de ownership',
                '**Destructores manuales** mal implementados',
              ],
            },
            '**Soluciones:**',
            [
              'RAII (Resource Acquisition Is Initialization)',
              'Smart pointers para ownership claro',
              'Excepciones-safe code',
              'Convenciones claras de responsabilidad',
            ],
          ],
        },
      ],
      exercises: [
        'Implementa una clase RAII que prevenga double delete',
        'Crea un sistema de gestión de recursos que evite double delete',
        'Refactoriza código con potencial de double delete',
        'Implementa smart pointer básico que prevenga double delete',
        'Identifica y arregla double delete en código legacy',
        'Mide el impacto de double delete en performance',
        'Crea framework para debugging de problemas de memoria',
      ],
    },
    {
      title: 'Nivel experto',
      theory: [
        'El double delete es un síntoma de problemas de diseño más profundos en la gestión de recursos. Técnicamente, puede corromper las estructuras de datos internas del heap manager.',
        '**Corrupción técnica del heap:**',
        [
          '**Free lists** que acaban con el mismo bloque dos veces',
          '**Metadata de bloques** que se sobrescribe',
          '**Boundary checks** que fallan con datos corruptos',
        ],
        '**Herramientas de detección:**',
        [
          '**Valgrind** para Linux (memcheck)',
          '**AddressSanitizer** para GCC/Clang',
          '**Dr. Memory** para Windows',
          '**Custom heap managers** con debugging',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <memory>
#include <vector>

// Ejemplo experto: Detección y prevención avanzada de double delete

class HeapMonitor {
private:
    static std::vector<void*> allocated_blocks;

public:
    static void* allocate(size_t size) {
        void* block = malloc(size);
        if (block) {
            allocated_blocks.push_back(block);
            std::cout << "Bloque asignado: " << block << std::endl;
        }
        return block;
    }

    static void deallocate(void* block) {
        if (!block) return;

        // Buscar si el bloque ya fue liberado
        auto it = std::find(allocated_blocks.begin(), allocated_blocks.end(), block);
        if (it == allocated_blocks.end()) {
            std::cout << "ERROR: Intento de liberar bloque no asignado: " << block << std::endl;
            return;
        }

        std::cout << "Liberando bloque: " << block << std::endl;
        free(block);
        allocated_blocks.erase(it);
    }

    static void report_leaks() {
        std::cout << "Estado actual del heap:" << std::endl;
        std::cout << "   Bloques asignados: " << allocated_blocks.size() << std::endl;
        for (void* block : allocated_blocks) {
            std::cout << "   Fuga detectada: " << block << std::endl;
        }
    }
};

std::vector<void*> HeapMonitor::allocated_blocks;

void demo_double_delete_detection() {
    std::cout << "DEMO: Detección de Double Delete" << std::endl;

    // Asignación normal
    int* ptr1 = new int(1);
    int* ptr2 = new int(2);

    // Simular double delete
    delete ptr1;  // Correcto
    // delete ptr1;  // Double delete detectado por herramientas

    delete ptr2;  // Correcto

    HeapMonitor::report_leaks();
}

int main() {
    demo_double_delete_detection();

    std::cout << "\nCOMPARACIÓN: Raw Pointers vs Smart Pointers" << std::endl;

    // Peligroso: Raw pointers requieren disciplina
    {
        int* raw = new int(42);
        // Olvidar delete = fuga de memoria
        // Double delete = corrupción
    }

    // Seguro: Smart pointers automáticos
    {
        std::unique_ptr<int> smart = std::make_unique<int>(42);
        // Memoria liberada automáticamente
        // Sin delete a mano no hay double delete
    }

    return 0;
}`,
          explanation: [
            'Ejemplo avanzado de detección y prevención de double delete:',
            {
              steps: [
                '**Heap monitor** personalizado para debugging',
                '**Tracking de bloques** asignados',
                '**Detección de double free**',
                '**Comparación** raw pointers vs smart pointers',
              ],
            },
            '**Técnicas avanzadas:**',
            [
              '**Memory tracking** para debugging',
              '**Custom allocators** con validación',
              '**RAII patterns** para gestión automática',
              '**Static analysis** para detección en compile-time',
            ],
          ],
        },
      ],
      exercises: [
        'Implementa un heap monitor personalizado para detectar double delete',
        'Crea sistema de profiling de uso de memoria',
        'Implementa custom allocator con debugging de double delete',
        'Usa AddressSanitizer para detectar problemas de memoria',
        'Diseña patrón RAII que prevenga double delete por diseño',
        'Implementa static analyzer básico para double delete',
        'Crea benchmarks que muestren costo de detección vs performance',
        'Desarrolla librería segura que elimine posibilidad de double delete',
      ],
    },
  ],
};

export default content005;
