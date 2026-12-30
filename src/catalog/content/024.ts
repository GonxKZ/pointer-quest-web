import type { LessonContent } from '../types';

const content024: LessonContent = {
  es: [
    {
      title: 'Nivel principiante',
      theory: [
        '**¿Qué es la aritmética de punteros?**',
        'La aritmética de punteros permite navegar por la memoria usando operaciones matemáticas. ¡Pero cuidado! Los punteros no cuentan bytes, sino elementos.',
        '**Concepto clave:**',
        [
          '**ptr + 1**: Avanza un elemento completo, no 1 byte',
          '**ptr - 1**: Retrocede un elemento completo',
          '**ptr + n**: Avanza n elementos',
        ],
        '**Analogía cotidiana:**',
        'Imagina casas en una calle:',
        [
          'Casa número 100 = Dirección actual',
          '"Siguiente casa" = +1 casa (podría ser el número 104)',
          'Puntero cuenta casas, no metros entre ellas',
        ],
      ],
      examples: [
        {
          code: String.raw`// Introducción a Aritmética de Punteros
// Descubre cómo los punteros navegan la memoria

#include <iostream>

int main() {
    // Array de enteros para practicar
    int numeros[5] = {10, 20, 30, 40, 50};

    // Puntero al primer elemento
    int* ptr = numeros;

    std::cout << "=== ARITMÉTICA DE PUNTEROS ===" << std::endl;

    // Mostrar elemento actual
    std::cout << "Elemento actual: " << *ptr << std::endl;
    std::cout << "Dirección actual: " << ptr << std::endl;

    // Avanzar un elemento
    ptr = ptr + 1;  // También: ptr++
    std::cout << "Después de +1: " << *ptr << std::endl;
    std::cout << "Nueva dirección: " << ptr << std::endl;

    // Avanzar dos elementos más
    ptr = ptr + 2;
    std::cout << "Después de +2: " << *ptr << std::endl;

    // Retroceder un elemento
    ptr = ptr - 1;
    std::cout << "Después de -1: " << *ptr << std::endl;

    return 0;
}`,
          explanation: [
            '**Desglosemos la aritmética:**',
            {
              steps: [
                '`int* ptr = numeros`: Apunta al primer elemento',
                '`ptr + 1`: Avanza un int completo (4 bytes)',
                '`*ptr`: Accede al valor en la nueva posición',
                '`ptr - 1`: Retrocede un elemento',
                'Las direcciones cambian de 4 en 4 (tamaño de int)',
              ],
            },
          ],
        },
      ],
      exercises: [
        'Crea un array y navega usando ptr++ y ptr--',
        'Observa cómo cambian las direcciones con diferentes tipos',
        'Recorre un array completo usando solo aritmética de punteros',
        'Explica por qué `ptr + 10` en un array de 5 elementos ya es comportamiento indefinido, aunque no lo desreferencies',
        'Compara sizeof(int) con la diferencia entre ptr y ptr+1',
      ],
    },
    {
      title: 'Nivel intermedio',
      theory: [
        'La aritmética de punteros opera en unidades del tipo apuntado. Cuando incrementas un puntero, avanza sizeof(T) bytes, no 1 byte.',
        '**Operaciones válidas:**',
        [
          '**ptr + n, ptr - n**: Desplazamiento',
          '**ptr1 - ptr2**: Distancia entre punteros (mismo tipo)',
          '**++ptr, ptr++**: Pre/post incremento',
          '**--ptr, ptr--**: Pre/post decremento',
        ],
        '**Consideraciones importantes:**',
        [
          'Solo es válida dentro del mismo array, contando la posición que sigue al último elemento',
          'Comportamiento indefinido si sales de ahí, aunque no desreferencies',
          'Diferentes tipos = diferentes tamaños de salto',
          'Útil para implementar iteradores eficientes',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>

int main() {
    // Arrays de diferentes tipos
    int enteros[4] = {1, 2, 3, 4};
    double decimales[4] = {1.1, 2.2, 3.3, 4.4};
    char caracteres[4] = {'A', 'B', 'C', 'D'};

    int* int_ptr = enteros;
    double* double_ptr = decimales;
    char* char_ptr = caracteres;

    std::cout << "=== COMPARACIÓN DE TIPOS ===" << std::endl;

    // Mostrar direcciones iniciales
    std::cout << "int*: " << int_ptr << " -> " << int_ptr + 1 << " (diff: " << (int_ptr + 1) - int_ptr << ")" << std::endl;
    std::cout << "double*: " << double_ptr << " -> " << double_ptr + 1 << " (diff: " << (double_ptr + 1) - double_ptr << ")" << std::endl;
    std::cout << "char*: " << (void*)char_ptr << " -> " << (void*)(char_ptr + 1) << " (diff: " << (char_ptr + 1) - char_ptr << ")" << std::endl;

    // Recorrido usando aritmética
    std::cout << "\nRecorrido con aritmética:" << std::endl;
    for(int i = 0; i < 4; i++) {
        std::cout << "enteros[" << i << "] = " << *(int_ptr + i) << std::endl;
        std::cout << "decimales[" << i << "] = " << *(double_ptr + i) << std::endl;
        std::cout << "caracteres[" << i << "] = " << *(char_ptr + i) << std::endl;
    }

    return 0;
}`,
          explanation: [
            'Este ejemplo muestra cómo diferentes tipos avanzan diferentes cantidades de bytes: int (4), double (8), char (1).',
          ],
        },
      ],
      exercises: [
        'Implementa funciones que usen aritmética en lugar de índices',
        'Compara rendimiento: aritmética vs acceso por índice',
        'Crea iteradores personalizados usando aritmética de punteros',
        'Implementa verificaciones de bounds en aritmética',
        'Analiza el assembly generado por diferentes enfoques',
      ],
    },
    {
      title: 'Nivel experto',
      theory: [
        'La aritmética de punteros está detrás de los arrays y de los iteradores. No es más rápida por sí misma: con optimización, los compiladores actuales suelen generar el mismo código para un bucle con punteros y para uno con índices.',
        '**Detalles técnicos:**',
        [
          '**Pointer aliasing**: Restricciones del compilador',
          '**Cache locality**: Acceso secuencial vs aleatorio',
          '**Loop unrolling**: Optimizaciones automáticas',
          '**SIMD**: Vectorización de operaciones',
        ],
        '**Casos de uso avanzados:**',
        [
          'Implementación de contenedores STL',
          'Algoritmos de procesamiento de imagen',
          'Parsers de alto rendimiento',
          'Sistemas de memoria personalizada',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <chrono>
#include <vector>

template<typename T>
void copy_with_indices(T* dest, const T* src, size_t count) {
    for(size_t i = 0; i < count; ++i) {
        dest[i] = src[i];
    }
}

template<typename T>
void copy_with_pointers(T* dest, const T* src, size_t count) {
    const T* src_end = src + count;
    while(src != src_end) {
        *dest++ = *src++;
    }
}

template<typename T>
void copy_with_pointer_arithmetic(T* dest, const T* src, size_t count) {
    for(const T* end = src + count; src < end; ++src, ++dest) {
        *dest = *src;
    }
}

int main() {
    constexpr size_t SIZE = 1000000;
    std::vector<int> source(SIZE, 42);
    std::vector<int> dest1(SIZE), dest2(SIZE), dest3(SIZE);

    auto benchmark = [](const char* name, auto func) {
        auto start = std::chrono::high_resolution_clock::now();
        func();
        auto end = std::chrono::high_resolution_clock::now();
        auto duration = std::chrono::duration_cast<std::chrono::microseconds>(end - start);
        std::cout << name << ": " << duration.count() << " μs" << std::endl;
    };

    benchmark("Índices", [&]() {
        copy_with_indices(dest1.data(), source.data(), SIZE);
    });

    benchmark("Punteros++", [&]() {
        copy_with_pointers(dest2.data(), source.data(), SIZE);
    });

    benchmark("Aritmética", [&]() {
        copy_with_pointer_arithmetic(dest3.data(), source.data(), SIZE);
    });

    return 0;
}`,
          explanation: [
            'Comparación de rendimiento entre diferentes técnicas de iteración, para comprobar si hay diferencia. Mide con la optimización activada.',
          ],
        },
      ],
      exercises: [
        'Implementa algoritmos STL usando solo aritmética de punteros',
        'Mide un bucle crítico con índices y con punteros antes de cambiarlo',
        'Analiza el impacto en caché de diferentes patrones de acceso',
        'Crea iteradores que aprovechen aritmética optimizada',
        'Implementa allocators que usen aritmética avanzada',
        'Mide rendimiento en arquitecturas específicas',
      ],
    },
  ],
};

export default content024;
