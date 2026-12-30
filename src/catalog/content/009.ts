import type { LessonContent } from '../types';

const content009: LessonContent = {
  es: [
    {
      title: 'Nivel principiante',
      theory: [
        '**APIs con `T**` para parámetros de salida**',
        "Muchas APIs C y algunas APIs C++ usan el patrón `T**` para devolver objetos que crean dinámicamente. El `T**` no dice por sí mismo 'quién debe liberar la memoria': tiene que decirlo la documentación de la API.",
        '**Analogía cotidiana:**',
        'Imagina que vas a una tienda que te fabrica un producto personalizado:',
        [
          '**Tú**: Llevo mi maletín vacío',
          '**Tienda**: Fabrico el producto y lo pongo en tu maletín',
          '**Tú**: Te llevas el producto en tu maletín',
        ],
        '**Patrón `T**`:**',
        [
          'El llamador pasa un puntero nulo',
          'La API crea el objeto y lo asigna a través del puntero',
          'El llamador es responsable de liberar el objeto',
        ],
      ],
      examples: [
        {
          code: String.raw`// API CON T** - Patrón de parámetros de salida
#include <iostream>

// API que crea un objeto y lo devuelve a través de T**
void crear_numero(int** numero_salida, int valor) {
    if (numero_salida == nullptr) {
        std::cout << "Error: numero_salida es nullptr" << std::endl;
        return;
    }

    // Crear el objeto
    int* nuevo_numero = new int(valor);
    std::cout << "API: Creando número con valor " << valor << std::endl;

    // Devolver a través del parámetro de salida
    *numero_salida = nuevo_numero;
}

int main() {
    std::cout << "=== API CON T** PARA SALIDA ===" << std::endl;

    // El llamador proporciona un puntero nulo
    int* mi_numero = nullptr;

    // Llamar a la API
    crear_numero(&mi_numero, 42);

    // Ahora tenemos el objeto
    std::cout << "Llamador: Recibido número = " << *mi_numero << std::endl;

    // ¡IMPORTANTE! El llamador debe liberar la memoria
    delete mi_numero;
    mi_numero = nullptr;

    std::cout << "Memoria liberada correctamente" << std::endl;

    return 0;
}`,
          explanation: [
            '**Cómo funciona el patrón `T**`:**',
            {
              steps: [
                '`int* mi_numero = nullptr`: El llamador prepara un puntero nulo',
                '`crear_numero(&mi_numero, 42)`: Pasa la dirección del puntero',
                '`*numero_salida = nuevo_numero`: La API asigna el objeto creado',
                '`delete mi_numero`: El llamador libera la memoria',
              ],
            },
            '**Ventajas:**',
            [
              '**Valor de retorno libre**: La API puede devolver un código de error',
              '**Ownership por escrito**: La documentación dice que libera el llamador',
              '**Interfaz consistente**: Patrón común en APIs C',
            ],
          ],
        },
        {
          code: String.raw`// COMPARACIÓN: T** vs Retorno de puntero
#include <iostream>

// FORMA PROBLEMÁTICA - Retorno de puntero
int* crear_numero_problematico(int valor) {
    return new int(valor);
    // ¿Quién debe liberar esto?
}

int main() {
    std::cout << "=== COMPARACIÓN T** vs RETORNO ===" << std::endl;

    // Problema: ¿Quién libera?
    int* numero = crear_numero_problematico(100);
    std::cout << "Número: " << *numero << std::endl;

    // Si olvidamos delete, ¡FUGA DE MEMORIA!
    // delete numero; // ¿Debemos hacerlo aquí?

    // Otra forma: API con T**
    int* numero_seguro = nullptr;
    crear_numero(&numero_seguro, 200);
    std::cout << "Número seguro: " << *numero_seguro << std::endl;

    // También aquí hay que acordarse de liberar
    delete numero_seguro;
    numero_seguro = nullptr;

    std::cout << "Memoria gestionada correctamente" << std::endl;

    return 0;
}

// Función crear_numero del ejemplo anterior
void crear_numero(int** numero_salida, int valor) {
    if (numero_salida == nullptr) return;

    int* nuevo_numero = new int(valor);
    *numero_salida = nuevo_numero;
    std::cout << "Creando número: " << valor << std::endl;
}`,
          explanation: [
            '**`T**` vs retorno de puntero:**',
            '**Retorno de puntero (problemático):**',
            [
              '**Confuso ownership**: ¿Quién debe liberar?',
              '**Fácil olvidar delete**: Fuga de memoria',
              '**No claro en la interfaz**: ¿Es transferencia o préstamo?',
            ],
            '**`T**` (la misma duda):**',
            [
              '**Ownership**: Tampoco se ve en la firma, hay que leer la documentación',
              '**Fácil olvidar delete**: Fuga de memoria',
              '**A cambio**: El valor de retorno queda libre para un código de error',
            ],
            '**Lo que sí lo resuelve:** devolver `std::unique_ptr<T>`, que libera solo y dice en la firma quién es el dueño',
          ],
        },
      ],
      exercises: [
        'Crea una API que use `T**` para devolver objetos',
        'Implementa una función de fábrica con `T**`',
        'Añade verificaciones de nullptr en tu API',
        'Compara APIs con `T**` vs retornos de puntero',
        'Identifica problemas potenciales en APIs con `T**`',
        'Crea una función segura que libere objetos de `T**`',
      ],
    },
    {
      title: 'Nivel intermedio',
      theory: [
        'Las APIs con `T**` son especialmente importantes en interfaces C y en situaciones donde el objeto debe ser creado dinámicamente pero el llamador necesita control total sobre el ciclo de vida.',
        '**Casos de uso comunes:**',
        [
          '**APIs C legacy** que necesitan devolver objetos complejos',
          '**Factory patterns** donde el tipo exacto se determina en runtime',
          '**Bibliotecas que requieren callbacks** con creación de objetos',
          '**Interfaces que requieren polimorfismo** con transferencia de ownership',
        ],
        '**Consideraciones de diseño:**',
        [
          '**Documentación clara** del ownership',
          '**Exception safety** en la creación',
          '**Resource management** consistente',
          '**Error handling** apropiado',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <memory>
#include <string>

// Clase de ejemplo
class Objeto {
private:
    std::string nombre;
    int valor;

public:
    Objeto(const std::string& n, int v) : nombre(n), valor(v) {
        std::cout << "Creando Objeto: " << nombre << " = " << valor << std::endl;
    }

    ~Objeto() {
        std::cout << "Destruyendo Objeto: " << nombre << std::endl;
    }

    void usar() const {
        std::cout << "Usando " << nombre << " con valor " << valor << std::endl;
    }
};

// API que usa T** para devolver objetos polimórficos
void crear_objeto(Objeto** objeto_salida, const std::string& tipo, int valor) {
    if (!objeto_salida) {
        std::cout << "Error: objeto_salida es nullptr" << std::endl;
        return;
    }

    // Lógica de fábrica basada en el tipo
    if (tipo == "especial") {
        *objeto_salida = new Objeto("Especial-" + std::to_string(valor), valor * 2);
    } else {
        *objeto_salida = new Objeto("Normal-" + std::to_string(valor), valor);
    }
}

// API moderna que usa smart pointers
std::unique_ptr<Objeto> crear_objeto_moderno(const std::string& tipo, int valor) {
    if (tipo == "especial") {
        return std::make_unique<Objeto>("Especial-" + std::to_string(valor), valor * 2);
    } else {
        return std::make_unique<Objeto>("Normal-" + std::to_string(valor), valor);
    }
}

int main() {
    std::cout << "=== APIs CON T** vs SMART POINTERS ===" << std::endl;

    // API legacy con T** - requiere gestión manual
    std::cout << "\n--- API Legacy con T** ---" << std::endl;
    Objeto* obj_legacy = nullptr;
    crear_objeto(&obj_legacy, "especial", 42);
    obj_legacy->usar();

    // El llamador debe recordar liberar
    delete obj_legacy;
    obj_legacy = nullptr;

    // API moderna con smart pointers - automático
    std::cout << "\n--- API Moderna con Smart Pointers ---" << std::endl;
    auto obj_moderno = crear_objeto_moderno("especial", 42);
    obj_moderno->usar();
    // Se libera automáticamente

    std::cout << "\nAmbas APIs funcionan, pero la moderna es más segura" << std::endl;

    return 0;
}`,
          explanation: [
            '**APIs avanzadas con `T**`:**',
            {
              steps: [
                '**Factory pattern**: Crear objetos basados en parámetros',
                '**Polimorfismo**: Devolver tipos derivados a través de base*',
                '**Configuración runtime**: Decidir tipo en tiempo de ejecución',
                '**Ownership transfer**: Claridad sobre quién libera',
              ],
            },
            '**Comparación con smart pointers:**',
            [
              '**`T**`**: A favor, control total; en contra, gestión manual',
              '**Smart pointers**: A favor, automático y seguro; en contra, un poco más complejo',
            ],
          ],
        },
      ],
      exercises: [
        'Implementa una fábrica de objetos usando `T**`',
        'Crea APIs que retornen diferentes tipos basados en parámetros',
        'Añade manejo de errores a tu API con `T**`',
        'Compara rendimiento de `T**` vs smart pointers',
        'Implementa patrón de fábrica con herencia',
        'Documenta claramente el ownership en tu API',
      ],
    },
    {
      title: 'Nivel experto',
      theory: [
        'El patrón `T**` es fundamental en el diseño de APIs C y en la interoperabilidad entre lenguajes. Sin embargo, en C++ moderno, generalmente se prefieren las alternativas más seguras.',
        '**Patrones avanzados:**',
        [
          '**Builder pattern** con parámetros de salida',
          '**Factory functions** con configuración compleja',
          '**Dependency injection** containers',
          '**Service locators** con lazy initialization',
        ],
        '**Alternativas modernas:**',
        [
          '`std::unique_ptr<T>` para ownership único',
          '`std::shared_ptr<T>` para ownership compartido',
          '`std::function` para factory functions',
          'Templates para type safety',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <memory>
#include <functional>
#include <unordered_map>

// Framework avanzado para APIs con T**
template<typename T>
class APIFramework {
private:
    using FactoryFunction = std::function<void(T**, int)>;

    std::unordered_map<std::string, FactoryFunction> factories;

public:
    // Registrar una fábrica
    void registrar_fabrica(const std::string& tipo, FactoryFunction fabrica) {
        factories[tipo] = fabrica;
    }

    // Crear objeto usando T**
    bool crear_objeto(const std::string& tipo, T** objeto_salida, int parametro) {
        if (!objeto_salida) return false;

        auto it = factories.find(tipo);
        if (it == factories.end()) {
            std::cout << "Tipo no registrado: " << tipo << std::endl;
            return false;
        }

        // Crear el objeto
        it->second(objeto_salida, parametro);
        return true;
    }

    // Versión moderna con smart pointers
    std::unique_ptr<T> crear_objeto_moderno(const std::string& tipo, int parametro) {
        T* temp = nullptr;
        if (crear_objeto(tipo, &temp, parametro)) {
            return std::unique_ptr<T>(temp);
        }
        return nullptr;
    }
};

// Clase de ejemplo
class Widget {
private:
    int id;
    std::string descripcion;

public:
    Widget(int i, const std::string& desc = "Widget")
        : id(i), descripcion(desc) {
        std::cout << "Creando " << descripcion << " con ID " << id << std::endl;
    }

    ~Widget() {
        std::cout << "Destruyendo " << descripcion << " con ID " << id << std::endl;
    }

    void usar() const {
        std::cout << "Usando " << descripcion << " " << id << std::endl;
    }
};

// Función fábrica para widgets
void crear_widget(Widget** widget_salida, int id) {
    if (!widget_salida) return;
    *widget_salida = new Widget(id, "Widget-Fábrica");
}

int main() {
    std::cout << "=== FRAMEWORK AVANZADO CON T** ===" << std::endl;

    APIFramework<Widget> framework;

    // Registrar fábricas
    framework.registrar_fabrica("widget", crear_widget);

    // Uso legacy con T**
    std::cout << "\n--- Uso Legacy con T** ---" << std::endl;
    Widget* widget_legacy = nullptr;
    if (framework.crear_objeto("widget", &widget_legacy, 1)) {
        widget_legacy->usar();
        delete widget_legacy;
    }

    // Uso moderno con smart pointers
    std::cout << "\n--- Uso Moderno con Smart Pointers ---" << std::endl;
    auto widget_moderno = framework.crear_objeto_moderno("widget", 2);
    if (widget_moderno) {
        widget_moderno->usar();
    }
    // Se libera automáticamente

    std::cout << "\nFramework flexible que soporta ambos enfoques" << std::endl;

    return 0;
}`,
          explanation: [
            '**Framework avanzado con `T**`:**',
            {
              steps: [
                '**Template-based framework**: Soporte para cualquier tipo',
                '**Factory registration**: Fábricas registrables dinámicamente',
                '**Legacy support**: APIs con `T**` para compatibilidad',
                '**Modern interface**: Smart pointers para código nuevo',
                '**Error handling**: Manejo robusto de errores',
              ],
            },
            '**Lección clave:** El patrón `T**` es poderoso pero requiere disciplina. En C++ moderno, combínalo con smart pointers para obtener lo mejor de ambos mundos.',
          ],
        },
      ],
      exercises: [
        'Implementa un framework de fábricas usando `T**`',
        'Añade manejo de excepciones a tu framework',
        'Optimiza el registro de fábricas usando templates',
        'Crea adaptadores entre APIs legacy y modernas',
        'Implementa un sistema de plugins usando `T**`',
        'Compara rendimiento de diferentes estrategias de factory',
        'Desarrolla wrappers de seguridad para APIs con `T**`',
      ],
    },
  ],
};

export default content009;
