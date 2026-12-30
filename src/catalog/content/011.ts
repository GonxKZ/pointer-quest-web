import type { LessonContent } from '../types';

const content011: LessonContent = {
  es: [
    {
      title: 'Nivel principiante',
      theory: [
        '**¿Qué es std::unique_ptr<T[]>?**',
        '`std::unique_ptr<T[]>` es la versión de `unique_ptr` especializada para manejar arrays dinámicos. Soluciona el olvido de `delete[]`, pero no guarda el tamaño ni comprueba los índices.',
        '**Características principales:**',
        [
          '**Gestión automática de arrays**: Sin olvidar `delete[]`',
          '**Sintaxis de array**: `ptr[índice]` funciona normalmente',
          '**Propiedad única**: Solo un `unique_ptr` puede poseer el array',
          '**Liberación automática**: Se destruyen todos los elementos',
        ],
        '**Analogía cotidiana:**',
        'Imagina que tienes un estante inteligente que:',
        [
          'Se encarga de organizar los libros automáticamente',
          'No lleva la cuenta: cuántos libros hay lo guardas tú',
          'Los devuelve a la biblioteca cuando ya no los necesitas',
        ],
      ],
      examples: [
        {
          code: String.raw`// unique_ptr<T[]> - Tu primer array inteligente
#include <iostream>
#include <memory>

int main() {
    std::cout << "=== unique_ptr<T[]> - ARRAYS INTELIGENTES ===" << std::endl;

    // Crear array dinámico inteligente
    auto array_inteligente = std::make_unique<int[]>(5);

    std::cout << "1. Array inteligente creado" << std::endl;

    // Inicializar como array normal
    for(int i = 0; i < 5; i++) {
        array_inteligente[i] = (i + 1) * 10;
        std::cout << "   array_inteligente[" << i << "] = " << array_inteligente[i] << std::endl;
    }

    // Usar como array normal
    std::cout << "2. Suma de elementos: ";
    int suma = 0;
    for(int i = 0; i < 5; i++) {
        suma += array_inteligente[i];
    }
    std::cout << suma << std::endl;

    // ¡NO necesitas delete[]! Se libera automáticamente
    std::cout << "3. Fin del scope - array liberado automáticamente" << std::endl;

    return 0;
}`,
          explanation: [
            '**Ciclo completo de unique_ptr<T[]>:**',
            {
              steps: [
                '`std::make_unique<int[]>(5)`: Crea array dinámico inteligente',
                '`array_inteligente[i]`: Acceso normal como array estático',
                '**Fin del scope**: Se libera automáticamente con `delete[]`',
                '**Sin memory leaks**: ¡Gestión automática completa!',
              ],
            },
          ],
        },
        {
          code: String.raw`// COMPARACIÓN: unique_ptr<T[]> vs new[]/delete[]
#include <iostream>
#include <memory>

void funcion_con_fuga() {
    // FORMA PROBLEMÁTICA
    int* array_peligroso = new int[3];
    array_peligroso[0] = 10;
    array_peligroso[1] = 20;
    array_peligroso[2] = 30;

    // ¡FUGA DE MEMORIA! Olvidé delete[]
    // delete[] array_peligroso;
}

void funcion_segura() {
    // FORMA SEGURA
    auto array_seguro = std::make_unique<int[]>(3);
    array_seguro[0] = 10;
    array_seguro[1] = 20;
    array_seguro[2] = 30;

    // Se libera automáticamente
}

int main() {
    std::cout << "=== COMPARACIÓN ARRAY INTELIGENTE vs RAW ===" << std::endl;

    // Esto causa fuga de memoria
    funcion_con_fuga();

    // Esto es completamente seguro
    funcion_segura();

    std::cout << "Arrays gestionados correctamente" << std::endl;

    return 0;
}`,
          explanation: [
            '**unique_ptr<T[]> vs new[]/delete[]:**',
            '**new[]/delete[] (Peligroso):**',
            [
              '**Fácil olvidar delete[]**: Fuga de memoria',
              '**Excepciones**: Fuga de memoria',
              '**Código frágil**: Múltiples puntos de fallo',
            ],
            '**unique_ptr<T[]> (Seguro):**',
            [
              '**Liberación automática**: Sin fugas',
              '**Exception-safe**: Funciona con excepciones',
              '**Sintaxis simple**: Como array normal',
            ],
          ],
        },
      ],
      exercises: [
        'Crea un std::unique_ptr<int[]> con std::make_unique',
        'Inicializa todos los elementos del array inteligente',
        'Accede a elementos usando la sintaxis [] normal',
        'Verifica que se libera automáticamente al salir del scope',
        'Compara unique_ptr<T[]> vs new[]/delete[] tradicionales',
      ],
    },
    {
      title: 'Nivel intermedio',
      theory: [
        '`std::unique_ptr<T[]>` es fundamental para el manejo seguro de arrays dinámicos en C++ moderno. Proporciona una interfaz familiar pero con toda la seguridad de RAII.',
        '**Ventajas sobre arrays raw:**',
        [
          '**Prevención de fugas**: Liberación automática garantizada',
          '**Exception safety**: Funciona correctamente con excepciones',
          '**API consistente**: Los métodos de unique_ptr normal, con `[]` en lugar de `*` y `->`',
        ],
        '**Limitaciones:**',
        [
          '**Sin bounds checking**: Salirse del array es comportamiento indefinido',
          '**Sin resize**: No se puede cambiar tamaño después de creación',
          '**Propiedad única**: No se puede compartir',
          '**Constructor específico**: Requiere tamaño en construcción',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <memory>
#include <algorithm>

class ProcesadorDatos {
private:
    std::unique_ptr<int[]> datos;
    size_t tamano;

public:
    ProcesadorDatos(size_t n) : datos(std::make_unique<int[]>(n)), tamano(n) {
        // Inicializar con valores secuenciales
        for(size_t i = 0; i < tamano; i++) {
            datos[i] = static_cast<int>(i * 2);
        }
        std::cout << "ProcesadorDatos creado con " << tamano << " elementos" << std::endl;
    }

    void procesar() {
        std::cout << "Procesando datos: ";
        for(size_t i = 0; i < tamano; i++) {
            datos[i] *= 3;  // Multiplicar por 3
            std::cout << datos[i] << " ";
        }
        std::cout << std::endl;
    }

    void mostrar() const {
        std::cout << "Datos actuales: ";
        for(size_t i = 0; i < tamano; i++) {
            std::cout << datos[i] << " ";
        }
        std::cout << std::endl;
    }

    // Método que retorna puntero raw (solo lectura)
    const int* obtener_datos() const {
        return datos.get();
    }

    size_t obtener_tamano() const {
        return tamano;
    }
};

int main() {
    std::cout << "=== unique_ptr<T[]> EN CLASES ===" << std::endl;

    // Crear procesador de datos
    ProcesadorDatos procesador(5);
    procesador.mostrar();

    // Procesar datos
    procesador.procesar();
    procesador.mostrar();

    // Todo se libera automáticamente
    std::cout << "Procesador destruido - memoria liberada automáticamente" << std::endl;

    return 0;
}`,
          explanation: [
            '**unique_ptr<T[]> en clases:**',
            {
              steps: [
                '**Miembro de clase**: `std::unique_ptr<int[]> datos`',
                '**Constructor**: Inicialización con `std::make_unique`',
                '**RAII automático**: Se libera cuando el objeto se destruye',
                '**Interfaz segura**: Métodos que retornan punteros raw para lectura',
              ],
            },
            '**Patrón común en C++ moderno para gestión de buffers.**',
          ],
        },
      ],
      exercises: [
        'Crea una clase que use unique_ptr<T[]> para datos internos',
        'Implementa métodos para procesar los datos del array',
        'Añade métodos que retornen punteros const para acceso seguro',
        'Implementa operaciones de agregación (suma, promedio, etc.)',
        'Usa unique_ptr<T[]> con diferentes tipos de datos',
      ],
    },
    {
      title: 'Nivel experto',
      theory: [
        '`std::unique_ptr<T[]>` tiene semántica especializada para arrays que lo diferencia del `unique_ptr` normal. Técnicamente, es una especialización parcial de la plantilla.',
        '**Diferencias técnicas con unique_ptr<T>:**',
        [
          '**operator[]**: Acceso indexado en lugar de desreferencia',
          '**Destructor**: Llama a `delete[]` en lugar de `delete`',
          '**Construcción**: Con `make_unique<T[]>(n)` o a partir de `new T[n]`',
          '**Conversión**: No acepta un array de una clase derivada, `unique_ptr<T>` sí acepta un derivado',
        ],
        '**Optimizaciones:**',
        [
          '**Empty base optimization**: Deleter por defecto no ocupa espacio',
          '**Inlining**: Llamadas al deleter pueden optimizarse',
          '**Cache friendly**: Mejor locality que listas enlazadas',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <memory>
#include <chrono>

class PerformanceTester {
private:
    static const size_t TAMANO = 1000000;

public:
    static void test_raw_array() {
        auto start = std::chrono::high_resolution_clock::now();

        int* raw_array = new int[TAMANO];

        // Inicializar
        for(size_t i = 0; i < TAMANO; i++) {
            raw_array[i] = static_cast<int>(i);
        }

        // Procesar
        long long suma = 0;
        for(size_t i = 0; i < TAMANO; i++) {
            suma += raw_array[i];
        }

        delete[] raw_array;  // Manual

        auto end = std::chrono::high_resolution_clock::now();
        auto duration = std::chrono::duration_cast<std::chrono::milliseconds>(end - start);
        std::cout << "Raw array: " << duration.count() << "ms, suma: " << suma << std::endl;
    }

    static void test_unique_ptr_array() {
        auto start = std::chrono::high_resolution_clock::now();

        auto smart_array = std::make_unique<int[]>(TAMANO);

        // Inicializar
        for(size_t i = 0; i < TAMANO; i++) {
            smart_array[i] = static_cast<int>(i);
        }

        // Procesar
        long long suma = 0;
        for(size_t i = 0; i < TAMANO; i++) {
            suma += smart_array[i];
        }

        // Automático
        auto end = std::chrono::high_resolution_clock::now();
        auto duration = std::chrono::duration_cast<std::chrono::milliseconds>(end - start);
        std::cout << "Smart array: " << duration.count() << "ms, suma: " << suma << std::endl;
    }
};

int main() {
    std::cout << "=== PERFORMANCE: unique_ptr<T[]> vs new[]/delete[] ===" << std::endl;

    // Test con arrays grandes
    std::cout << "Testing with " << PerformanceTester::TAMANO << " elements:" << std::endl;

    PerformanceTester::test_raw_array();
    PerformanceTester::test_unique_ptr_array();

    std::cout << "Ambos tienen rendimiento similar, pero unique_ptr es más seguro" << std::endl;

    return 0;
}`,
          explanation: [
            '**Performance comparison:**',
            {
              steps: [
                '**Overhead mínimo**: unique_ptr<T[]> tiene casi el mismo rendimiento que raw arrays',
                '**Seguridad**: Sin costo de seguridad adicional',
                '**RAII**: Liberación automática sin impacto en performance',
                '**Cache friendly**: Mismo patrón de acceso que arrays raw',
              ],
            },
            '**La opción por defecto para un array dinámico es `std::vector`. `unique_ptr<T[]>` sirve cuando no necesitas que guarde el tamaño ni que crezca.**',
          ],
        },
      ],
      exercises: [
        'Implementa benchmarks para comparar performance',
        'Crea un wrapper que elija entre unique_ptr<T> y unique_ptr<T[]> automáticamente',
        'Implementa custom deleter para arrays con cleanup especial',
        'Mide el overhead exacto de unique_ptr<T[]> vs raw arrays',
        'Implementa allocator personalizado para unique_ptr<T[]>',
        'Crea sistema de logging para operaciones de array',
      ],
    },
  ],
};

export default content011;
