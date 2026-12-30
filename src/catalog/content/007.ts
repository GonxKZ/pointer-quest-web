import type { LessonContent } from '../types';

const content007: LessonContent = {
  es: [
    {
      title: 'Nivel principiante',
      theory: [
        '**const con Punteros**',
        'Las 3 formas de usar const con punteros son:',
        {
          steps: [
            '**`const T*`**: Puntero a constante (no puedes cambiar el valor a través de él)',
            '**`T* const`**: Puntero constante (el puntero no puede cambiar)',
            '**`const T* const`**: Ambos constantes',
          ],
        },
        '**Analogía cotidiana:**',
        [
          '**`const int* ptr`** = Puedes cambiar de libro, pero no escribir en él',
          '**`int* const ptr`** = No puedes cambiar de libro, pero sí escribir en él',
          '**`const int* const ptr`** = Ni cambiar de libro ni escribir en él',
        ],
      ],
      examples: [
        {
          code: String.raw`// CONST CON PUNTEROS - Las 3 formas
#include <iostream>

int main() {
    int valor1 = 10, valor2 = 20, valor3 = 30;

    // 1. const T*: Puntero a constante
    // Puedo cambiar el puntero, pero NO el valor apuntado
    const int* ptr1 = &valor1;
    std::cout << "1. const int* ptr1 = " << *ptr1 << std::endl;

    // Puedo cambiar a dónde apunta
    ptr1 = &valor2;
    std::cout << "   ptr1 ahora apunta a: " << *ptr2 << std::endl;

    // NO puedo cambiar el valor apuntado
    // *ptr1 = 100; // ERROR: No se puede modificar

    // 2. T* const: Puntero constante
    // NO puedo cambiar el puntero, pero SÍ el valor apuntado
    int* const ptr2 = &valor2;
    std::cout << "2. int* const ptr2 = " << *ptr2 << std::endl;

    // Puedo cambiar el valor apuntado
    *ptr2 = 200;
    std::cout << "   *ptr2 = " << *ptr2 << std::endl;

    // NO puedo cambiar a dónde apunta
    // ptr2 = &valor3; // ERROR: Puntero constante

    // 3. const T* const: Ambos constantes
    // NO puedo cambiar ni el puntero ni el valor
    const int* const ptr3 = &valor3;
    std::cout << "3. const int* const ptr3 = " << *ptr3 << std::endl;

    // NO puedo cambiar el puntero
    // ptr3 = &valor1; // ERROR

    // NO puedo cambiar el valor apuntado
    // *ptr3 = 300;   // ERROR

    return 0;
}`,
          explanation: [
            '**Las 3 formas de const con punteros:**',
            {
              steps: [
                '**`const int* ptr`**: El int es constante, el puntero puede cambiar',
                '**`int* const ptr`**: El puntero es constante, el int puede cambiar',
                '**`const int* const ptr`**: Ambos son constantes',
              ],
            },
            '**Truco mnemotécnico:** Lee de derecha a izquierda:',
            [
              '**`const int* ptr`** = ptr es puntero a int constante',
              '**`int* const ptr`** = ptr es puntero constante a int',
            ],
          ],
        },
      ],
      exercises: [
        'Declara un const int* y explica qué significa',
        'Declara un int* const y explica qué significa',
        'Declara un const int* const y explica qué significa',
        'Identifica errores de compilación en código con const punteros',
        'Crea funciones que usen punteros const apropiados',
        'Convierte código sin const a código con const correcto',
      ],
    },
    {
      title: 'Nivel intermedio',
      theory: [
        'El uso correcto de const con punteros es fundamental para escribir código seguro y expresivo. Permite especificar claramente las intenciones del programador y previene errores en tiempo de compilación.',
        '**Aplicaciones prácticas:**',
        [
          '**Parámetros de función**: Indicar que no se modificará el argumento',
          '**Miembros de clase**: Proteger datos internos',
          '**Interfaces de API**: Especificar contratos',
          '**Optimizaciones**: Solo ayuda si el propio objeto es const. Un `const T*` no promete que el valor no cambie por otro camino',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <vector>

class ProcesadorDatos {
private:
    std::vector<int> datos;

public:
    // Constructor
    ProcesadorDatos(const std::vector<int>& inicial) : datos(inicial) {}

    // Función const: no modifica el objeto
    void mostrar_datos() const {
        std::cout << "Datos: ";
        for(int valor : datos) {
            std::cout << valor << " ";
        }
        std::cout << std::endl;
    }

    // Función que retorna puntero const a datos internos
    const int* obtener_datos() const {
        if (datos.empty()) {
            return nullptr;
        }
        return datos.data();
    }

    // Función que permite modificación controlada
    void procesar_datos() {
        for(int& valor : datos) {
            valor *= 2;
        }
    }
};

void funcion_que_no_modifica(const ProcesadorDatos& procesador) {
    // Solo puede llamar a funciones const
    procesador.mostrar_datos();

    // Recibe puntero const - no puede modificar
    const int* datos = procesador.obtener_datos();
    if (datos != nullptr) {
        std::cout << "Primer dato: " << datos[0] << std::endl;
        // No puede modificar: *datos = 100; // ERROR
    }
}

int main() {
    std::vector<int> inicial = {1, 2, 3, 4, 5};
    ProcesadorDatos p(inicial);

    p.mostrar_datos();

    funcion_que_no_modifica(p);

    p.procesar_datos();
    p.mostrar_datos();

    return 0;
}`,
          explanation: [
            '**Uso práctico de const con punteros en clases:**',
            {
              steps: [
                '**Funciones const**: No modifican el objeto',
                '**Retorno const**: El llamador no puede modificar los datos',
                '**Parámetros const**: La función no modifica el argumento',
                '**Protección de datos**: Previene modificaciones accidentales',
              ],
            },
            '**Beneficios:**',
            [
              '**Seguridad**: Previene modificaciones no deseadas',
              '**Claridad**: Especifica intenciones del programador',
              '**Compilación**: Detección de errores en tiempo de compilación',
            ],
          ],
        },
      ],
      exercises: [
        'Crea una clase con funciones const que retornen punteros const',
        'Implementa una API que use const correctamente',
        'Refactoriza código para usar const apropiadamente',
        'Identifica oportunidades de optimización con const',
        'Diseña interfaces const-correct',
        'Documenta el significado de cada uso de const',
      ],
    },
    {
      title: 'Nivel experto',
      theory: [
        'La const-correctness es un aspecto avanzado de C++ que afecta profundamente el diseño de APIs y la mantenibilidad del código. Técnicamente, const es parte del sistema de tipos y afecta la sobrecarga de funciones.',
        '**Aspectos técnicos avanzados:**',
        [
          '**Sobrecarga basada en const**: Funciones pueden sobrecargarse según const',
          '**Type deduction**: const afecta decltype y auto',
          '**Template metaprogramming**: Traits para detectar const',
          '**Cast operations**: const_cast para casos necesarios',
          '**Thread safety**: const como indicador de thread-safety',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <type_traits>

class SmartContainer {
private:
    int* data;
    size_t size;

public:
    SmartContainer(size_t s) : size(s) {
        data = new int[size];
        for(size_t i = 0; i < size; i++) {
            data[i] = i * 10;
        }
    }

    ~SmartContainer() {
        delete[] data;
    }

    // Sobrecarga basada en const
    const int* begin() const {
        std::cout << "begin() const llamada" << std::endl;
        return data;
    }

    int* begin() {
        std::cout << "begin() no-const llamada" << std::endl;
        return data;
    }

    // Función que demuestra const_cast (usar con cuidado)
    void forzar_modificacion() const {
        // const_cast remueve const (peligroso, usar solo si es necesario)
        int* modifiable = const_cast<int*>(data);
        modifiable[0] = 999;
        std::cout << "Modificación forzada: " << data[0] << std::endl;
    }

    void mostrar() const {
        std::cout << "Datos: ";
        for(size_t i = 0; i < size; i++) {
            std::cout << data[i] << " ";
        }
        std::cout << std::endl;
    }
};

// Función template que detecta const
template<typename T>
void analizar_puntero(T* ptr) {
    if constexpr (std::is_const_v<std::remove_pointer_t<T>>) {
        std::cout << "Puntero a tipo const" << std::endl;
    } else {
        std::cout << "Puntero a tipo no-const" << std::endl;
    }
}

int main() {
    SmartContainer contenedor(5);

    // Demostrar sobrecarga basada en const
    const SmartContainer& const_ref = contenedor;
    const int* it1 = const_ref.begin();  // Llama a begin() const
    int* it2 = contenedor.begin();        // Llama a begin() no-const

    // Demostrar detección de const en templates
    analizar_puntero(it1);  // Puntero a tipo const
    analizar_puntero(it2);  // Puntero a tipo no-const

    contenedor.mostrar();

    // Demostrar const_cast (usar con extrema precaución)
    std::cout << "\n--- Demostración de const_cast ---" << std::endl;
    const_ref.forzar_modificacion();
    contenedor.mostrar();

    return 0;
}`,
          explanation: [
            '**Técnicas avanzadas de const:**',
            {
              steps: [
                '**Sobrecarga const**: Diferentes implementaciones para const y no-const',
                '**const_cast**: Remover const (usar solo cuando sea absolutamente necesario)',
                '**Template metaprogramming**: Detectar const en tiempo de compilación',
                '**Type traits**: Análisis de propiedades de tipos',
              ],
            },
            '**Consideraciones importantes:**',
            [
              '**const_cast es peligroso**: Solo usar cuando no hay alternativa',
              '**Sobrecarga const**: Permite APIs más expresivas',
              '**Templates**: Pueden detectar y manejar const automáticamente',
            ],
          ],
        },
      ],
      exercises: [
        'Implementa sobrecarga de funciones basada en const',
        'Crea templates que manejen const automáticamente',
        'Usa type traits para inspeccionar propiedades const',
        'Implementa const_cast solo cuando sea necesario',
        'Diseña APIs const-correct desde cero',
        'Analiza código legacy para const-correctness',
        'Compara rendimiento de versiones const vs no-const',
      ],
    },
  ],
};

export default content007;
