import type { LessonContent } from '../types';

const content008: LessonContent = {
  es: [
    {
      title: 'Nivel principiante',
      theory: [
        '**¿Qué es un puntero doble?**',
        'Un puntero doble (`T**`) es un puntero que apunta a otro puntero. Es como tener un índice que te lleva a otro índice.',
        '**Analogía cotidiana:**',
        'Imagina que buscas información en una biblioteca:',
        [
          '**`T*`** = Una estantería específica (apunta a un libro)',
          '**`T**`** = Un plano de la biblioteca que te dice DÓNDE está cada estantería',
        ],
        '**Aplicaciones comunes:**',
        [
          'Matrices dinámicas (arrays de arrays)',
          'APIs que devuelven objetos creados dinámicamente',
          'Estructuras de datos con punteros anidados',
          'Parámetros de salida en funciones C',
        ],
      ],
      examples: [
        {
          code: String.raw`// PUNTEROS DOBLES - Tu primer T**
#include <iostream>

int main() {
    std::cout << "=== PUNTEROS DOBLES T** ===" << std::endl;

    // 1. Un puntero normal a un entero
    int valor = 42;
    int* puntero = &valor;

    // 2. Un puntero doble que apunta al puntero anterior
    int** puntero_doble = &puntero;

    std::cout << "Valor original: " << valor << std::endl;
    std::cout << "A través de puntero simple: " << *puntero << std::endl;
    std::cout << "A través de puntero doble: " << **puntero_doble << std::endl;

    // 3. Modificación a través del puntero doble
    **puntero_doble = 100;
    std::cout << "Después de modificar con **: " << valor << std::endl;

    return 0;
}`,
          explanation: [
            '**Niveles de indirección:**',
            {
              steps: [
                '`valor` = El valor real (42)',
                '`puntero` = Apunta al valor',
                '`puntero_doble` = Apunta al puntero',
                '`*puntero_doble` = El puntero (desreferencia una vez)',
                '`**puntero_doble` = El valor (desreferencia dos veces)',
              ],
            },
          ],
        },
        {
          code: String.raw`// MATRIZ DINÁMICA CON PUNTEROS DOBLES
#include <iostream>

int main() {
    std::cout << "=== MATRIZ DINÁMICA CON T** ===" << std::endl;

    int filas = 3;
    int columnas = 4;

    // 1. Crear array de punteros (filas)
    int** matriz = new int*[filas];

    // 2. Para cada fila, crear array de enteros (columnas)
    for(int i = 0; i < filas; i++) {
        matriz[i] = new int[columnas];

        // Inicializar cada elemento
        for(int j = 0; j < columnas; j++) {
            matriz[i][j] = i * 10 + j;
        }
    }

    // 3. Usar la matriz
    std::cout << "Contenido de la matriz:" << std::endl;
    for(int i = 0; i < filas; i++) {
        for(int j = 0; j < columnas; j++) {
            std::cout << matriz[i][j] << " ";
        }
        std::cout << std::endl;
    }

    // 4. ¡IMPORTANTE! Liberar en orden inverso
    for(int i = 0; i < filas; i++) {
        delete[] matriz[i];  // Liberar cada fila
    }
    delete[] matriz;  // Liberar el array de punteros

    return 0;
}`,
          explanation: [
            '**Matriz con punteros dobles:**',
            {
              steps: [
                '`new int*[filas]`: Array de punteros (filas)',
                '`matriz[i] = new int[columnas]`: Cada fila es un array',
                '`matriz[i][j]`: Acceso bidimensional',
                'Liberar con `delete[]` para cada fila, luego para el array de punteros',
              ],
            },
            '**Nota:** Esta es la forma tradicional, pero `std::vector<std::vector<int>>` es más segura',
          ],
        },
      ],
      exercises: [
        'Declara un `int**` y haz que apunte a un `int*`',
        'Usa `**` para acceder al valor final',
        'Modifica el valor a través del puntero doble',
        'Crea una matriz simple usando `T**`',
        'Practica la liberación correcta de memoria',
        'Identifica errores comunes con `T**`',
      ],
    },
    {
      title: 'Nivel intermedio',
      theory: [
        'Los punteros dobles son especialmente útiles en APIs que necesitan devolver objetos recién creados al llamador. En lugar de devolver un puntero simple, las APIs pueden usar `T**` para recibir la dirección donde almacenar el puntero, y así dejan libre el valor de retorno para un código de error. El llamador tiene que liberar el objeto en los dos casos.',
        '**Patrones de uso avanzados:**',
        [
          '**Parámetros de salida**: Funciones que crean objetos',
          '**Builders y factories**: Construcción configurable',
          '**Callbacks con contexto**: Punteros a punteros para modificar estado',
          '**Interfaz C**: APIs legacy que requieren `T**`',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>

// API QUE USA T** PARA PARÁMETROS DE SALIDA
void crear_objeto(int** objeto_salida, int valor_inicial) {
    // Crear el objeto
    int* nuevo_objeto = new int(valor_inicial);

    // Devolver a través del parámetro de salida
    *objeto_salida = nuevo_objeto;

    std::cout << "Objeto creado con valor: " << valor_inicial << std::endl;
}

void destruir_objeto(int** objeto) {
    if (*objeto != nullptr) {
        delete *objeto;
        *objeto = nullptr;
        std::cout << "Objeto destruido" << std::endl;
    }
}

int main() {
    std::cout << "=== API CON T** PARA SALIDA ===" << std::endl;

    int* mi_objeto = nullptr;

    // Crear objeto a través de la API
    crear_objeto(&mi_objeto, 42);
    std::cout << "Valor del objeto: " << *mi_objeto << std::endl;

    // Modificar el objeto
    *mi_objeto = 100;
    std::cout << "Valor modificado: " << *mi_objeto << std::endl;

    // Destruir objeto a través de la API
    destruir_objeto(&mi_objeto);

    // Verificar que está destruido
    if (mi_objeto == nullptr) {
        std::cout << "Objeto correctamente destruido" << std::endl;
    }

    return 0;
}`,
          explanation: [
            '**API con parámetros de salida:**',
            {
              steps: [
                '`crear_objeto(&mi_objeto, 42)`: Pasa dirección del puntero',
                '`*objeto_salida = nuevo_objeto`: Asigna el puntero creado',
                'El llamador recibe el objeto a través del parámetro de salida',
                '`destruir_objeto(&mi_objeto)`: Limpieza segura',
              ],
            },
            '**Beneficios:**',
            [
              '**Claridad de ownership**: La da la pareja crear y destruir, no el `T**`',
              '**Prevención de fugas**: Solo si el llamador llama a destruir',
              '**Interfaz consistente**: Patrón estándar en APIs C',
            ],
          ],
        },
      ],
      exercises: [
        'Crea una función que use `T**` para devolver objetos',
        'Implementa funciones de creación y destrucción seguras',
        'Modifica objetos a través de punteros dobles',
        'Crea una mini-API usando el patrón `T**`',
        'Identifica problemas potenciales con `T**`',
        'Implementa verificaciones de seguridad con `T**`',
      ],
    },
    {
      title: 'Nivel experto',
      theory: [
        'Los punteros dobles introducen complejidad adicional en la gestión de memoria y pueden ser fuente de errores sutiles. Es crucial entender completamente el ownership y las responsabilidades de cada nivel de indirección.',
        '**Consideraciones técnicas avanzadas:**',
        [
          '**Multiple ownership**: ¿Quién es el propietario real?',
          '**Exception safety**: ¿Qué pasa si hay excepciones?',
          '**Thread safety**: Concurrencia con punteros dobles',
          '**Memory layout**: Cómo se almacenan en memoria',
          '**Optimization**: Costes de indirección múltiple',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <memory>
#include <vector>

// COMPARACIÓN: T** vs SMART POINTERS
class Recurso {
public:
    Recurso(int id) : id_(id) {
        std::cout << "Recurso " << id_ << " creado" << std::endl;
    }

    ~Recurso() {
        std::cout << "Recurso " << id_ << " destruido" << std::endl;
    }

    void usar() const {
        std::cout << "Usando recurso " << id_ << std::endl;
    }

private:
    int id_;
};

// VERSIÓN PELIGROSA - Raw pointers con T**
void api_peligrosa(Recurso** salida) {
    *salida = new Recurso(1);
    // ¿Quién debe liberar esto?
}

// VERSIÓN SEGURA - Smart pointers
void api_segura(std::unique_ptr<Recurso>& salida) {
    salida = std::make_unique<Recurso>(2);
    // El llamador es propietario
}

// VERSIÓN MODERNA - Retorno directo
std::unique_ptr<Recurso> api_moderna() {
    return std::make_unique<Recurso>(3);
    // Transferencia clara de ownership
}

int main() {
    std::cout << "=== COMPARACIÓN T** vs SMART POINTERS ===" << std::endl;

    // Raw pointers - propenso a errores
    Recurso* raw_ptr = nullptr;
    api_peligrosa(&raw_ptr);
    raw_ptr->usar();
    // ¿Liberar aquí o en otro lado?
    delete raw_ptr;

    std::cout << std::endl;

    // Smart pointers - claro y seguro
    std::unique_ptr<Recurso> smart_ptr;
    api_segura(smart_ptr);
    smart_ptr->usar();
    // Se libera automáticamente

    std::cout << std::endl;

    // Mejor opción - retorno directo
    auto mejor_ptr = api_moderna();
    mejor_ptr->usar();
    // Se libera automáticamente

    return 0;
}`,
          explanation: [
            '**Comparación de enfoques:**',
            '**`T**` (Raw pointers):**',
            [
              'Propenso a fugas de memoria',
              'Ownership no claro',
              'Fácil olvidar delete',
              'Riesgos de double delete',
            ],
            '**Smart pointers:**',
            [
              'Ownership claro y automático',
              'Excepción-safe',
              'Sin fugas de memoria',
              'Sin double delete',
            ],
            '**Conclusión:** Evita `T**` cuando sea posible. Usa smart pointers o retornos directos.',
          ],
        },
      ],
      exercises: [
        'Refactoriza código legacy de `T**` a smart pointers',
        'Implementa APIs modernas sin `T**`',
        'Compara rendimiento de `T**` vs soluciones modernas',
        'Identifica cuellos de botella en indirección múltiple',
        'Diseña sistemas sin punteros dobles',
        'Analiza casos donde `T**` es inevitable',
        'Crea wrappers seguros para APIs legacy con `T**`',
      ],
    },
  ],
};

export default content008;
