import type { LessonContent } from '../types';

const content012: LessonContent = {
  es: [
    {
      title: 'Nivel principiante',
      theory: [
        '**¿Por qué unique_ptr no se puede copiar?**',
        '`std::unique_ptr` tiene **propiedad única**, lo que significa que cada objeto debe tener un solo `unique_ptr` como dueño.',
        '**Analogía cotidiana:**',
        'Imagina que tienes una llave única que abre una puerta secreta:',
        [
          '**Copiar la llave** = ¡Imposible! Solo puede existir una llave',
          '**Transferir la llave** = Dar la llave a otra persona (mover)',
          '**Destruir la llave** = La puerta queda sin llave (destrucción)',
        ],
        '**Conceptos clave:**',
        [
          '**Move semantics**: Transferir propiedad sin copiar',
          '**std::move()**: Convierte en rvalue para permitir movimiento',
          '**Propiedad exclusiva**: Solo un owner al mismo tiempo',
        ],
      ],
      examples: [
        {
          code: String.raw`// MOVE VS COPY - unique_ptr no se puede copiar
#include <iostream>
#include <memory>

void mostrar_propiedad(const std::unique_ptr<int>& ptr, const std::string& nombre) {
    if (ptr) {
        std::cout << nombre << " tiene: " << *ptr << std::endl;
    } else {
        std::cout << nombre << " está vacío (nullptr)" << std::endl;
    }
}

int main() {
    std::cout << "=== MOVE VS COPY CON unique_ptr ===" << std::endl;

    // Crear unique_ptr
    auto original = std::make_unique<int>(42);
    mostrar_propiedad(original, "Original");

    // ¡ERROR! No se puede copiar
    // std::unique_ptr<int> copia = original;  // Error de compilación

    // ¡SÍ! Se puede mover (transferir propiedad)
    std::unique_ptr<int> movido = std::move(original);
    std::cout << "\n--- Después de std::move ---" << std::endl;
    mostrar_propiedad(original, "Original");  // Ahora nullptr
    mostrar_propiedad(movido, "Movido");      // Ahora tiene el valor

    return 0;
}`,
          explanation: [
            '**Move vs Copy:**',
            {
              steps: [
                '**Crear unique_ptr**: `original` tiene propiedad del objeto',
                '**Copiar (ERROR)**: `std::unique_ptr<int> copia = original`: Error de compilación',
                '**Mover (CORRECTO)**: `std::unique_ptr<int> movido = std::move(original)`: Transferencia de propiedad',
                '**Después del move**: `original` es `nullptr`, `movido` tiene el objeto',
              ],
            },
            '**El movimiento transfiere la propiedad, la copia crearía dos owners.**',
          ],
        },
        {
          code: String.raw`// FUNCIONES CON unique_ptr - Pasar por valor vs referencia
#include <iostream>
#include <memory>

class Objeto {
public:
    Objeto(int v) : valor(v) {
        std::cout << "Objeto " << valor << " creado" << std::endl;
    }
    ~Objeto() {
        std::cout << "Objeto " << valor << " destruido" << std::endl;
    }
    void usar() const {
        std::cout << "Usando objeto " << valor << std::endl;
    }
private:
    int valor;
};

// FORMA INCORRECTA: Pasar por valor consume el puntero
void funcion_por_valor(std::unique_ptr<Objeto> obj) {
    std::cout << "Función recibió: ";
    obj->usar();
    // obj se destruye al salir de la función
}

// FORMA CORRECTA: Pasar por referencia
void funcion_por_referencia(const std::unique_ptr<Objeto>& obj) {
    std::cout << "Función recibió referencia a: ";
    obj->usar();
    // El puntero original no se modifica
}

// FORMA PARA TRANSFERIR PROPIEDAD: Pasar por valor + move
std::unique_ptr<Objeto> crear_objeto(int valor) {
    return std::make_unique<Objeto>(valor);
}

int main() {
    auto puntero = std::make_unique<Objeto>(100);
    puntero->usar();

    std::cout << "\n--- Llamando funciones ---" << std::endl;

    // Consumiría el puntero (no recomendado)
    // funcion_por_valor(std::move(puntero));

    // Solo observa (recomendado)
    funcion_por_referencia(puntero);

    // Transferir propiedad
    auto nuevo_puntero = crear_objeto(200);

    return 0;
}`,
          explanation: [
            '**Formas de pasar unique_ptr a funciones:**',
            {
              steps: [
                '**Por valor (consume)**: `func(unique_ptr<T> p)`: El puntero se mueve a la función',
                '**Por referencia (observa)**: `func(const unique_ptr<T>& p)`: Solo observa, no modifica',
                '**Retornar unique_ptr**: `unique_ptr<T> func()`: Transfiere propiedad al llamador',
              ],
            },
            '**Elegir la forma correcta según la intención:**',
            [
              '**Observar**: Usa referencia const',
              '**Transferir**: Usa move',
              '**Consumir**: Usa por valor',
            ],
          ],
        },
      ],
      exercises: [
        'Intenta copiar un unique_ptr y observa el error de compilación',
        'Usa std::move para transferir propiedad entre unique_ptr',
        'Crea funciones que acepten unique_ptr por referencia y por valor',
        'Implementa una función que retorne unique_ptr',
        'Comprueba que el movimiento es O(1) (constante)',
      ],
    },
    {
      title: 'Nivel intermedio',
      theory: [
        'La semántica de movimiento es uno de los avances más importantes de C++11. `std::unique_ptr` es el ejemplo perfecto de por qué necesitamos move semantics.',
        '**Sin move semantics:**',
        [
          'No podríamos transferir propiedad',
          'Tendríamos que usar punteros raw o shared_ptr',
          'Más bugs de gestión manual',
        ],
        '**Con move semantics:**',
        [
          'Transferencia eficiente de recursos',
          'Claridad de ownership',
          'Prevención de sharing accidental',
          'API más expresivas',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <memory>
#include <vector>

class Administrador {
private:
    std::unique_ptr<int[]> datos;
    size_t tamano;

public:
    // Constructor move-only
    Administrador(std::unique_ptr<int[]> d, size_t t)
        : datos(std::move(d)), tamano(t) {
        std::cout << "Administrador creado con " << tamano << " elementos" << std::endl;
    }

    // Constructor que crea datos
    explicit Administrador(size_t t)
        : datos(std::make_unique<int[]>(t)), tamano(t) {
        for(size_t i = 0; i < tamano; i++) {
            datos[i] = static_cast<int>(i * 10);
        }
        std::cout << "Administrador creado con datos generados" << std::endl;
    }

    // Move constructor
    Administrador(Administrador&& otro) noexcept
        : datos(std::move(otro.datos)), tamano(otro.tamano) {
        otro.tamano = 0;
        std::cout << "Move constructor: propiedad transferida" << std::endl;
    }

    // Move assignment
    Administrador& operator=(Administrador&& otro) noexcept {
        if (this != &otro) {
            datos = std::move(otro.datos);
            tamano = otro.tamano;
            otro.tamano = 0;
            std::cout << "Move assignment: propiedad transferida" << std::endl;
        }
        return *this;
    }

    void mostrar() const {
        std::cout << "Datos: ";
        for(size_t i = 0; i < tamano; i++) {
            std::cout << datos[i] << " ";
        }
        std::cout << std::endl;
    }

    // Método que transfiere propiedad
    std::unique_ptr<int[]> transferir_datos() {
        std::cout << "Transfiriendo propiedad de datos" << std::endl;
        return std::move(datos);
    }
};

int main() {
    std::cout << "=== MOVE SEMANTICS EN CLASES ===" << std::endl;

    // Crear administrador
    Administrador admin1(5);
    admin1.mostrar();

    // Move constructor
    Administrador admin2(std::move(admin1));
    admin2.mostrar();

    // Move assignment
    Administrador admin3(3);
    admin3 = std::move(admin2);
    admin3.mostrar();

    // Transferir datos
    auto datos_extraidos = admin3.transferir_datos();
    std::cout << "Datos extraídos: " << datos_extraidos[0] << std::endl;

    return 0;
}`,
          explanation: [
            '**Move semantics en clases:**',
            {
              steps: [
                '**Move constructor**: `Admin(Admin&& otro)`: Transfiere recursos',
                '**Move assignment**: `operator=(Admin&& otro)`: Transfiere recursos',
                '**std::move()**: Convierte lvalue en rvalue para movimiento',
                '**Transferencia de propiedad**: Los unique_ptr internos se mueven',
              ],
            },
            '**Una clase con un miembro unique_ptr ya se puede mover: el compilador escribe esas dos operaciones, salvo que declares el destructor o las de copia.**',
          ],
        },
      ],
      exercises: [
        'Implementa move constructor y move assignment para una clase con unique_ptr',
        'Crea una función que transfiera unique_ptr entre objetos',
        'Compara rendimiento de copiar vs mover unique_ptr',
        'Implementa una clase que solo permita movimiento, no copia',
        'Mide el tiempo de operaciones de movimiento',
      ],
    },
    {
      title: 'Nivel experto',
      theory: [
        'Técnicamente, `std::unique_ptr` no puede ser copiable porque violaría su invariante fundamental: propiedad única. El sistema de tipos de C++ previene esto en tiempo de compilación.',
        '**Implementación técnica:**',
        [
          '`unique_ptr` elimina el copy constructor y el copy assignment',
          'Solo mantiene move constructor y move assignment',
          'Usa `delete` keyword para explicit deletion',
          'El deleter es parte del tipo, al contrario que en `shared_ptr`, que lo esconde (type erasure)',
        ],
        '**Optimizaciones avanzadas:**',
        [
          'Empty base optimization para deleters sin estado',
          'Inlining de llamadas al deleter',
          'Minimal overhead comparado con raw pointers',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <memory>
#include <type_traits>

template<typename T>
void analizar_unique_ptr(const std::unique_ptr<T>& ptr) {
    std::cout << "=== ANÁLISIS DE unique_ptr ===" << std::endl;
    std::cout << "Tipo T: " << typeid(T).name() << std::endl;
    std::cout << "Es puntero: " << std::is_pointer_v<T> << std::endl;
    std::cout << "Es array: " << std::is_array_v<T> << std::endl;

    if (ptr) {
        std::cout << "Valor: " << *ptr << std::endl;
        std::cout << "Dirección: " << ptr.get() << std::endl;
    } else {
        std::cout << "Puntero vacío (nullptr)" << std::endl;
    }
}

int main() {
    std::cout << "=== unique_ptr EN PROFUNDIDAD ===" << std::endl;

    // unique_ptr para objeto individual
    auto obj_ptr = std::make_unique<int>(42);
    analizar_unique_ptr(obj_ptr);

    // unique_ptr para array
    auto arr_ptr = std::make_unique<int[]>(5);
    for(int i = 0; i < 5; i++) {
        arr_ptr[i] = i * 100;
    }

    std::cout << "\n--- Array ---" << std::endl;
    std::cout << "Elementos: ";
    for(int i = 0; i < 5; i++) {
        std::cout << arr_ptr[i] << " ";
    }
    std::cout << std::endl;

    // Demostrar que no se puede copiar
    std::cout << "\n--- Intentando copiar (ERROR) ---" << std::endl;

    // Esto NO compila:
    // auto copia = obj_ptr;  // Error: use of deleted function
    // auto valor = *obj_ptr;  // Esto sí compila: copia el int, no el puntero

    // Esto SÍ funciona:
    auto movido = std::move(obj_ptr);
    std::cout << "Después del move: " << (obj_ptr ? "tiene valor" : "es nullptr") << std::endl;

    return 0;
}`,
          explanation: [
            '**Análisis técnico de unique_ptr:**',
            {
              steps: [
                '**Type traits**: Análisis de tipos en tiempo de compilación',
                '**Array vs object**: Diferentes especializaciones',
                '**Copy prevention**: Funciones eliminadas explícitamente',
                '**Move semantics**: Transferencia eficiente de recursos',
              ],
            },
            '**unique_ptr es un ejemplo perfecto de RAII y move semantics.**',
          ],
        },
      ],
      exercises: [
        'Usa type traits para inspeccionar unique_ptr en templates',
        'Implementa una función que detecte si un tipo es move-only',
        'Crea benchmarks que muestren el costo de move vs copy',
        'Implementa un smart pointer move-only personalizado',
        'Usa SFINAE para detectar si un tipo es copiable',
        'Analiza el assembly generado por operaciones de move',
      ],
    },
  ],
};

export default content012;
