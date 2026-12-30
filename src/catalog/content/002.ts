import type { LessonContent } from '../types';

const content002: LessonContent = {
  es: [
    {
      title: 'Nivel principiante',
      theory: [
        '**¿Qué es nullptr?**',
        "nullptr es un literal especial que representa 'ningún objeto'. Es como decir 'este puntero no apunta a nada'.",
        '**Concepto Clave:**',
        [
          '**nullptr = puntero vacío/sin dirección**',
          '**0 = número cero**',
          '**NULL = macro heredada de C, a la que nullptr sustituye**',
        ],
        '**Analogía cotidiana:**',
        'Imagina que tienes una llave:',
        [
          'Variable normal con valor = Tienes la llave',
          'Puntero nullptr = No tienes llave (está vacío)',
          'Puntero sin inicializar = ¡No sabes si tienes llave o no!',
        ],
      ],
      examples: [
        {
          code: String.raw`// Introducción a nullptr
// Tu primer programa con punteros seguros

#include <iostream>

int main() {
    // FORMA CORRECTA: Inicializar con nullptr
    int* puntero_seguro = nullptr;

    // FORMA PELIGROSA: Puntero sin inicializar
    int* puntero_peligroso;  // ¡Contiene basura!

    // Verificar antes de usar
    if (puntero_seguro != nullptr) {
        std::cout << "Puntero seguro apunta a: " << *puntero_seguro << std::endl;
    } else {
        std::cout << "Puntero seguro está vacío (nullptr)" << std::endl;
    }

    // Esto causaría undefined behavior:
    // std::cout << *puntero_peligroso << std::endl;

    return 0;
}`,
          explanation: [
            '**Desglosemos el código:**',
            {
              steps: [
                '`int* puntero_seguro = nullptr;`: Inicialización segura',
                '`int* puntero_peligroso;`: ¡Peligroso! Contiene memoria basura',
                '`if (puntero_seguro != nullptr)`: Verificación obligatoria',
                "`nullptr`: Representa 'sin dirección válida'",
              ],
            },
          ],
        },
        {
          code: String.raw`// Función segura con punteros
#include <iostream>

void procesar_datos(int* datos, int longitud) {
    // Verificación de seguridad obligatoria
    if (datos == nullptr || longitud <= 0) {
        std::cout << "Error: Datos inválidos" << std::endl;
        return;
    }

    // Procesar datos de forma segura
    for(int i = 0; i < longitud; i++) {
        std::cout << "Dato[" << i << "] = " << datos[i] << std::endl;
    }
}

int main() {
    int numeros[] = {10, 20, 30, 40, 50};

    procesar_datos(numeros, 5);      // Funciona correctamente
    procesar_datos(nullptr, 5);      // Detecta error de forma segura

    return 0;
}`,
          explanation: [
            '**Función segura:**',
            {
              steps: [
                'Verifica `datos == nullptr` antes de usar',
                'Verifica longitud > 0',
                'Solo accede a memoria válida, si `longitud` es la del array',
                'Maneja errores de forma elegante',
              ],
            },
          ],
        },
      ],
      exercises: [
        'Declara un puntero e inicialízalo con nullptr',
        'Escribe una función que verifique si un puntero es nullptr antes de usarlo',
        'Compara punteros usando == y != con nullptr',
        'Identifica código peligroso que usa punteros sin inicializar',
        'Crea una función segura que maneje parámetros puntero nulos',
      ],
    },
    {
      title: 'Nivel intermedio',
      theory: [
        'En C++ moderno, nullptr es el literal que se usa para un puntero nulo. El 0 también vale, pero es un entero, y de ahí vienen los problemas históricos de NULL.',
        '**Ventajas de nullptr:**',
        [
          '**Type safety**: Se convierte a punteros, pero no a enteros',
          "**Claridad**: 'null pointer' vs 'cero'",
          '**Sobrecarga**: Permite sobrecarga de funciones',
        ],
        '**Contextos de uso:**',
        [
          'Inicialización de miembros de clase',
          'Parámetros de función opcionales',
          'Retorno de funciones que pueden fallar',
          "Estado 'sin objeto' en estructuras de datos",
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <memory>

class Procesador {
private:
    int* buffer = nullptr;
    size_t tamano = 0;

public:
    Procesador() = default;

    void asignar_buffer(size_t nuevo_tamano) {
        // Liberar buffer anterior si existe
        if (buffer != nullptr) {
            delete[] buffer;
        }

        if (nuevo_tamano > 0) {
            buffer = new int[nuevo_tamano];
            tamano = nuevo_tamano;

            // Inicializar con valores por defecto
            for(size_t i = 0; i < tamano; i++) {
                buffer[i] = 0;
            }
        } else {
            buffer = nullptr;
            tamano = 0;
        }
    }

    void mostrar_buffer() const {
        if (buffer == nullptr) {
            std::cout << "Buffer vacío (nullptr)" << std::endl;
            return;
        }

        std::cout << "Buffer contenido: ";
        for(size_t i = 0; i < tamano; i++) {
            std::cout << buffer[i] << " ";
        }
        std::cout << std::endl;
    }

    ~Procesador() {
        if (buffer != nullptr) {
            delete[] buffer;
        }
    }
};

int main() {
    Procesador p;
    p.mostrar_buffer();  // Buffer vacío

    p.asignar_buffer(3); // Asignar buffer
    p.mostrar_buffer();  // Mostrar contenido

    return 0;
}`,
          explanation: [
            "Este ejemplo muestra gestión segura de memoria usando nullptr para indicar estado 'sin buffer'.",
          ],
        },
      ],
      exercises: [
        "Implementa una clase que use nullptr para estado 'sin objeto'",
        'Sobrecarga funciones que acepten punteros o nullptr',
        'Crea un smart wrapper que maneje nullptr automáticamente',
        "Implementa un contenedor que use nullptr como 'vacío'",
        'Refactoriza código legacy que use NULL a nullptr',
      ],
    },
    {
      title: 'Nivel experto',
      theory: [
        'nullptr es un literal de tipo std::nullptr_t introducido en C++11. Es convertible implícitamente a cualquier tipo de puntero, pero no a tipos integrales.',
        '**Implementación técnica:**',
        [
          '`typedef decltype(nullptr) nullptr_t;`',
          'Es un prvalue de tipo nullptr_t',
          'No es un puntero, pero se convierte implícitamente',
        ],
        '**Casos edge:**',
        [
          'Templates con deducción de tipos',
          'Sobrecarga de operadores',
          'Interoperabilidad con C',
          'Optimizaciones del compilador',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <type_traits>

// Función que demuestra sobrecarga con nullptr
void procesar(void* ptr) {
    std::cout << "Procesando puntero genérico" << std::endl;
}

void procesar(int* ptr) {
    std::cout << "Procesando puntero a entero" << std::endl;
}

void procesar(std::nullptr_t) {
    std::cout << "Procesando nullptr literal" << std::endl;
}

template<typename T>
void inspeccionar(T valor) {
    std::cout << "Tipo: " << typeid(T).name() << std::endl;

    if constexpr (std::is_same_v<T, std::nullptr_t>) {
        std::cout << "Es nullptr_t" << std::endl;
    } else if constexpr (std::is_pointer_v<T>) {
        std::cout << "Es puntero" << std::endl;
    } else {
        std::cout << "Es otro tipo" << std::endl;
    }
}

int main() {
    int* int_ptr = nullptr;
    void* void_ptr = nullptr;

    procesar(int_ptr);    // Llama a procesar(int*)
    procesar(void_ptr);   // Llama a procesar(void*)
    procesar(nullptr);    // Llama a procesar(nullptr_t)

    std::cout << std::endl;
    inspeccionar(nullptr);  // std::nullptr_t
    inspeccionar(int_ptr);  // int*

    return 0;
}`,
          explanation: [
            'Ejemplo avanzado que demuestra:',
            {
              steps: [
                'Sobrecarga de funciones con nullptr',
                'Deducción de tipos en templates',
                'Diferencias entre punteros nullptr y nullptr literal',
                'Type traits para identificación de tipos',
              ],
            },
          ],
        },
      ],
      exercises: [
        'Implementa sobrecarga de funciones usando nullptr_t',
        'Crea templates que manejen nullptr de forma especial',
        'Usa type traits para detectar nullptr_t en tiempo de compilación',
        'Optimiza código usando propiedades de nullptr',
        'Implementa conversión segura entre tipos de punteros y nullptr',
        'Escribe tests que verifiquen comportamiento de nullptr en templates',
      ],
    },
  ],
};

export default content002;
