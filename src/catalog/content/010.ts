import type { LessonContent } from '../types';

const content010: LessonContent = {
  es: [
    {
      title: 'Nivel principiante',
      theory: [
        '**¿Qué es std::unique_ptr?**',
        '`std::unique_ptr` es un **smart pointer** que tiene **propiedad única** sobre un objeto. Cada objeto debe tener un solo `unique_ptr`. El compilador impide copiarlo, pero no crear dos a partir del mismo puntero.',
        '**Características principales:**',
        [
          '**Propiedad única**: Solo un `unique_ptr` puede poseer el objeto',
          '**Move-only**: Se puede mover pero no copiar',
          '**Liberación automática**: Se destruye automáticamente cuando sale del scope',
          '**Ligero**: Sin overhead de conteo de referencias',
        ],
        '**Analogía cotidiana:**',
        'Imagina que tienes una llave especial que solo una persona puede tener. Cuando esa persona ya no la necesita, la llave se destruye automáticamente.',
      ],
      examples: [
        {
          code: String.raw`// std::unique_ptr - Tu primer smart pointer
#include <iostream>
#include <memory>

int main() {
    std::cout << "=== std::unique_ptr - PROPIEDAD ÚNICA ===" << std::endl;

    // FORMA RECOMENDADA: make_unique
    std::unique_ptr<int> puntero_inteligente = std::make_unique<int>(42);

    std::cout << "1. Puntero creado: " << *puntero_inteligente << std::endl;

    // Usar como puntero normal
    *puntero_inteligente = 100;
    std::cout << "2. Valor modificado: " << *puntero_inteligente << std::endl;

    // ¡NO necesitas delete! Se libera automáticamente
    std::cout << "3. Fin del scope - memoria liberada automáticamente" << std::endl;

    return 0;
}`,
          explanation: [
            '**Ciclo completo de std::unique_ptr:**',
            {
              steps: [
                '`std::make_unique<int>(42)`: Crea el objeto y el puntero inteligente',
                '`*puntero_inteligente = 100`: Usa como un puntero normal',
                '**Fin del scope**: El destructor se llama automáticamente',
                '**Memoria liberada**: ¡Sin fugas de memoria!',
              ],
            },
          ],
        },
        {
          code: String.raw`// Transferencia de propiedad con std::move
#include <iostream>
#include <memory>

void tomar_propiedad(std::unique_ptr<int> puntero_recibido) {
    std::cout << "Función recibió: " << *puntero_recibido << std::endl;
    // puntero_recibido se destruye aquí automáticamente
}

int main() {
    std::cout << "=== TRANSFERENCIA DE PROPIEDAD ===" << std::endl;

    auto puntero_original = std::make_unique<int>(42);
    std::cout << "1. Puntero original: " << *puntero_original << std::endl;

    // Transferir propiedad con std::move
    tomar_propiedad(std::move(puntero_original));

    // puntero_original ahora es nullptr
    if (puntero_original == nullptr) {
        std::cout << "2. Puntero original ahora es nullptr" << std::endl;
    }

    // Crear otro puntero
    auto nuevo_puntero = std::make_unique<int>(200);
    std::cout << "3. Nuevo puntero: " << *nuevo_puntero << std::endl;

    return 0;
}`,
          explanation: [
            '**Transferencia de propiedad:**',
            {
              steps: [
                '`std::unique_ptr<int> puntero_original`: Tiene la propiedad del objeto',
                '`std::move(puntero_original)`: Transfiere la propiedad a la función',
                '`puntero_original`: Ahora es `nullptr` (sin propiedad)',
                '**Función termina**: El objeto se destruye automáticamente',
              ],
            },
          ],
        },
      ],
      exercises: [
        'Crea un std::unique_ptr con std::make_unique',
        'Accede y modifica el valor a través del unique_ptr',
        'Usa std::move para transferir propiedad',
        'Verifica que el unique_ptr se libera automáticamente',
        'Compara unique_ptr vs punteros raw tradicionales',
      ],
    },
    {
      title: 'Nivel intermedio',
      theory: [
        '`std::unique_ptr` es la herramienta fundamental para gestión de recursos en C++ moderno. Se basa en el patrón RAII (Resource Acquisition Is Initialization) y move semantics.',
        '**Cuándo usar unique_ptr:**',
        [
          '**Propiedad única clara**: Solo un propietario del recurso',
          '**Recursos que no necesitan compartir**: Archivos, conexiones, memoria',
          '**Miembros de clases**: Para composición',
          '**Funciones que crean objetos**: Retornar ownership',
        ],
        '**Ventajas sobre punteros raw:**',
        [
          '**Sin fugas de memoria**: Liberación automática',
          '**Exception-safe**: Funciona con excepciones',
          '**API clara**: Propiedad obvia en el código',
          '**Performance**: Sin overhead de conteo de referencias',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <memory>
#include <fstream>

class ArchivoManager {
private:
    std::unique_ptr<std::FILE, decltype(&std::fclose)> archivo;

public:
    ArchivoManager(const char* nombre_archivo)
        : archivo(std::fopen(nombre_archivo, "r"), &std::fclose) {

        if (!archivo) {
            throw std::runtime_error("No se pudo abrir el archivo");
        }

        std::cout << "Archivo abierto correctamente" << std::endl;
    }

    void leer_linea() {
        char buffer[256];
        if (std::fgets(buffer, sizeof(buffer), archivo.get())) {
            std::cout << "Línea leída: " << buffer;
        }
    }

    // No necesitamos destructor - unique_ptr lo maneja automáticamente
};

int main() {
    std::cout << "=== unique_ptr CON RECURSOS REALES ===" << std::endl;

    try {
        ArchivoManager manager("ejemplo.txt");
        manager.leer_linea();
        // Archivo se cierra automáticamente al salir del scope
    } catch (const std::exception& e) {
        std::cout << "Error: " << e.what() << std::endl;
    }

    std::cout << "Recurso liberado automáticamente" << std::endl;

    return 0;
}`,
          explanation: [
            '**unique_ptr con recursos reales:**',
            {
              steps: [
                '**Custom deleter**: `&std::fclose` para archivos',
                '**Exception safety**: Si hay excepción, archivo se cierra',
                '**Sin memory leaks**: unique_ptr maneja la liberación',
                '**RAII pattern**: Adquisición y liberación automática',
              ],
            },
            '**Este patrón funciona con cualquier recurso que tenga función de limpieza.**',
          ],
        },
      ],
      exercises: [
        'Crea una clase que use unique_ptr para gestionar recursos',
        'Implementa manejo de excepciones con unique_ptr',
        'Usa custom deleters para diferentes tipos de recursos',
        'Compara performance de unique_ptr vs gestión manual',
        'Implementa patrón RAII usando unique_ptr',
      ],
    },
    {
      title: 'Nivel experto',
      theory: [
        '`std::unique_ptr` es un componente fundamental del sistema de tipos de C++ moderno. Su implementación se basa en move semantics y templates avanzados.',
        '**Detalles técnicos:**',
        [
          '**Template con deleter**: `unique_ptr<T, Deleter>`',
          '**Empty base optimization**: Deleter stateless no ocupa espacio',
          '**Move constructor/assignment**: Transfiere ownership eficientemente',
          '**Conversión a shared_ptr**: Un `unique_ptr` que se mueve se convierte en `shared_ptr` sin pedirlo; al revés no se puede',
        ],
        '**Patrones avanzados:**',
        [
          '**Factory functions**: Retornar unique_ptr de funciones',
          '**Pimpl idiom**: Ocultar detalles de implementación',
          '**Dependency injection**: Inyección de dependencias con ownership',
          '**Resource management**: Gestión de cualquier tipo de recurso',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <memory>
#include <type_traits>

// Clase para demostrar deleter personalizado con estado
class ConnectionDeleter {
private:
    std::string connection_info;

public:
    ConnectionDeleter(const std::string& info) : connection_info(info) {}

    void operator()(void* connection) const {
        std::cout << "Cerrando conexión: " << connection_info << std::endl;
        // Simular cierre de conexión
        delete static_cast<int*>(connection);
    }
};

template<typename T>
std::unique_ptr<T> crear_objeto_con_logging() {
    std::cout << "Creando objeto de tipo: " << typeid(T).name() << std::endl;
    return std::make_unique<T>();
}

// Función factory que retorna unique_ptr
std::unique_ptr<int> crear_numero_importante(int valor) {
    auto numero = std::make_unique<int>(valor);
    std::cout << "Número importante creado: " << *numero << std::endl;
    return numero;  // Transferencia de ownership al llamador
}

int main() {
    std::cout << "=== unique_ptr AVANZADO ===" << std::endl;

    // 1. Factory function
    auto numero = crear_numero_importante(42);
    std::cout << "Número recibido: " << *numero << std::endl;

    // 2. Custom deleter con estado
    auto conexion = std::unique_ptr<int, ConnectionDeleter>(
        new int(123),
        ConnectionDeleter("Base de datos principal")
    );
    std::cout << "Conexión establecida: " << *conexion << std::endl;

    // 3. Template que crea objetos
    auto objeto = crear_objeto_con_logging<double>();
    *objeto = 3.14;
    std::cout << "Objeto creado: " << *objeto << std::endl;

    // 4. Transferencia de ownership
    auto otro_numero = std::move(numero);
    if (!numero) {
        std::cout << "Ownership transferido exitosamente" << std::endl;
    }

    return 0;
}`,
          explanation: [
            '**Características avanzadas de unique_ptr:**',
            {
              steps: [
                '**Factory functions**: Funciones que crean y retornan unique_ptr',
                '**Custom deleters**: Deleters con estado para recursos complejos',
                '**Type deduction**: Templates que infieren tipos automáticamente',
                '**Move semantics**: Transferencia eficiente de ownership',
              ],
            },
            '**unique_ptr es la base del resource management moderno en C++.**',
          ],
        },
      ],
      exercises: [
        'Implementa factory functions que retornen unique_ptr',
        'Crea custom deleters con estado para recursos complejos',
        'Optimiza unique_ptr usando empty base optimization',
        'Implementa patrón pimpl usando unique_ptr',
        'Mide el overhead de diferentes tipos de deleters',
        'Crea sistema de resource management basado en unique_ptr',
      ],
    },
  ],
};

export default content010;
