import type { LessonContent } from '../types';

const content003: LessonContent = {
  es: [
    {
      title: 'Nivel principiante',
      theory: [
        '**¿Qué es un puntero colgante?**',
        'Un puntero colgante (dangling pointer) es un puntero que apunta a un objeto que ya no existe, por ejemplo porque su memoria ha sido liberada. Es como tener una llave que abre una puerta que ya no existe.',
        '**Concepto Clave:**',
        [
          '**Puntero válido** = Apunta a memoria viva y accesible',
          '**Puntero colgante** = Apunta a memoria muerta/liberada',
          '**Acceso** = CAUSA CRASH O COMPORTAMIENTO IMPREDECIBLE',
        ],
        '**Analogía cotidiana:**',
        'Imagina que tienes una llave que abría tu casa:',
        [
          'Casa existe = Puntero válido',
          'Casa demolida = Puntero colgante',
          'Usar la llave = ¡PELIGRO!',
        ],
      ],
      examples: [
        {
          code: String.raw`// Punteros Colgantes - ¡CUIDADO!
// Este código demuestra el PELIGRO de los punteros colgantes

#include <iostream>

int main() {
    // PASO 1: Crear un puntero válido
    int* puntero = new int(42);
    std::cout << "1. Puntero creado: " << *puntero << std::endl;

    // PASO 2: Liberar la memoria
    delete puntero;
    std::cout << "2. Memoria liberada con delete" << std::endl;

    // ¡PELIGRO! El puntero ahora está COLGANTE
    // Apunta a memoria que ya no nos pertenece
    std::cout << "3. Puntero colgante: " << *puntero << std::endl;

    // SOLUCIÓN: Asignar nullptr después de delete
    puntero = nullptr;
    std::cout << "4. Puntero ahora es nullptr (seguro)" << std::endl;

    return 0;
}`,
          explanation: [
            '**Desglosemos el PELIGRO:**',
            {
              steps: [
                '`new int(42)`: Creamos memoria y obtenemos puntero',
                '`delete puntero`: Liberamos memoria, ¡pero el puntero sigue apuntando ahí!',
                '`*puntero`: ¡ACCESO A MEMORIA LIBERADA!',
                '`puntero = nullptr`: Solución: este puntero ya no apunta a nada. Si había copias, siguen colgando',
              ],
            },
          ],
        },
        {
          code: String.raw`// Función SEGURA que evita punteros colgantes
#include <iostream>

int* crear_numero(int valor) {
    return new int(valor);
}

void procesar_numero(int* numero) {
    if (numero != nullptr) {
        std::cout << "Procesando: " << *numero << std::endl;
    } else {
        std::cout << "Error: Numero es nullptr" << std::endl;
    }
}

void liberar_numero(int*& numero) {  // Parámetro por referencia
    if (numero != nullptr) {
        delete numero;
        numero = nullptr;  // ¡IMPORTANTE! Asignar nullptr
    }
}

int main() {
    // FORMA SEGURA
    int* numero = crear_numero(100);
    procesar_numero(numero);
    liberar_numero(numero);  // Libera Y asigna nullptr automáticamente

    // Ahora es seguro usar el puntero
    if (numero == nullptr) {
        std::cout << "Numero liberado correctamente" << std::endl;
    }

    return 0;
}`,
          explanation: [
            '**Función segura que previene dangling pointers:**',
            {
              steps: [
                '`liberar_numero(int*& numero)`: Parámetro por referencia para modificar el puntero',
                '`delete numero`: Libera la memoria',
                '`numero = nullptr`: La variable del llamador deja de colgar',
                'Verificación final: Confirma que está seguro',
              ],
            },
          ],
        },
      ],
      exercises: [
        'Identifica dónde se crean punteros colgantes en código dado',
        'Ejecuta código con dangling pointers y observa los crashes',
        'Modifica funciones para que asignen nullptr después de delete',
        'Crea una función segura que libere memoria y evite dangling pointers',
        'Escribe código que demuestre el peligro y la solución',
        'Implementa una clase que maneje punteros sin crear dangling pointers',
      ],
    },
    {
      title: 'Nivel intermedio',
      theory: [
        'Los punteros colgantes son una de las fuentes más comunes de bugs en C++. Ocurren cuando:',
        '**Causas principales:**',
        [
          '**Delete manual**: Liberar memoria pero no limpiar punteros',
          '**Scope de variables**: Variables locales que salen de scope',
          '**Referencias inválidas**: Referencias a objetos destruidos',
          '**API mal diseñada**: Funciones que retornan punteros a memoria local',
        ],
        '**Consecuencias:**',
        [
          '**Crashes aleatorios**: El programa puede funcionar o fallar',
          '**Corrupción de datos**: Modificación de memoria no perteneciente',
          '**Vulnerabilidades de seguridad**: Posibles exploits',
          '**Comportamiento indefinido**: Resultados impredecibles',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <memory>

class Administrador {
private:
    int* datos = nullptr;
    size_t tamano = 0;

public:
    Administrador(size_t t) {
        if (t > 0) {
            tamano = t;
            datos = new int[t];
            for(size_t i = 0; i < t; i++) {
                datos[i] = i * 10;
            }
        }
    }

    int* obtener_datos() {
        return datos;  // ¡PELIGRO! Retornamos puntero interno
    }

    void liberar_datos() {
        if (datos != nullptr) {
            delete[] datos;
            datos = nullptr;  // Buena práctica
            tamano = 0;
        }
    }

    ~Administrador() {
        liberar_datos();  // Destructor seguro
    }
};

int main() {
    Administrador admin(5);

    // ¡CUIDADO! Este puntero puede volverse colgante
    int* datos_externos = admin.obtener_datos();

    std::cout << "Datos iniciales: ";
    for(size_t i = 0; i < 5; i++) {
        std::cout << datos_externos[i] << " ";
    }
    std::cout << std::endl;

    // ¡PROBLEMA! Si admin libera datos, datos_externos se vuelve colgante
    admin.liberar_datos();

    // ¡ESTO PODRÍA CRASHEAR!
    // std::cout << datos_externos[0] << std::endl;

    return 0;
}`,
          explanation: [
            'Ejemplo de dangling pointer causado por mal diseño de API:',
            {
              steps: [
                '`obtener_datos()` retorna puntero interno',
                'Si el objeto libera memoria, el puntero externo se vuelve inválido',
                'Acceso posterior = comportamiento indefinido',
                'Solución: devolver una copia, o decir hasta cuándo vale el puntero. Una referencia se quedaría colgando igual',
              ],
            },
          ],
        },
      ],
      exercises: [
        'Diseña una clase que evite exponer punteros internos',
        'Implementa patrón RAII para gestión automática de memoria',
        'Crea ejemplos que muestren diferentes causas de dangling pointers',
        'Refactoriza código legacy para eliminar dangling pointers',
        'Implementa sistema de debugging que detecte punteros colgantes',
        'Crea wrapper seguro que prevenga acceso a punteros inválidos',
      ],
    },
    {
      title: 'Nivel experto',
      theory: [
        'Los punteros colgantes representan un problema fundamental de la gestión manual de memoria en C++. Técnicamente:',
        '**Problema técnico:**',
        [
          '**Race conditions**: Con varios hilos, uno puede liberar mientras otro accede',
          '**Memoria reutilizada**: El sitio puede ser ya de otro objeto, que se lee o se cambia sin querer',
          '**Debugging difficulty**: Comportamiento no determinístico',
        ],
        '**Soluciones avanzadas:**',
        [
          '**Smart pointers**: RAII automático',
          '**Reference counting**: Detección automática de liberación',
          '**Memory pools con generación**: Un número en cada hueco dice si el objeto ya es otro',
          '**Static analysis**: Herramientas de detección automática',
        ],
      ],
      examples: [
        {
          code: String.raw`#include <iostream>
#include <memory>
#include <vector>

// Ejemplo avanzado: Comparación de técnicas seguras vs peligrosas

// VERSIÓN PELIGROSA - Dangling pointers
void version_peligrosa() {
    std::vector<int*> punteros;

    for(int i = 0; i < 5; i++) {
        int* temp = new int(i * 10);
        punteros.push_back(temp);
    }

    // Usar punteros
    for(int* ptr : punteros) {
        std::cout << *ptr << " ";
    }
    std::cout << std::endl;

    // ¡PROBLEMA! Liberar algunos punteros
    for(size_t i = 0; i < punteros.size(); i += 2) {
        delete punteros[i];
        punteros[i] = nullptr;  // Solo algunos asignamos nullptr
    }

    // ¡PELIGRO! Algunos punteros son colgantes
    for(int* ptr : punteros) {
        if(ptr != nullptr) {
            std::cout << *ptr << " ";  // Seguro
        } else {
            std::cout << "nullptr ";
        }
    }
    std::cout << std::endl;
}

// VERSIÓN SEGURA - Smart pointers
void version_segura() {
    std::vector<std::unique_ptr<int>> punteros_inteligentes;

    for(int i = 0; i < 5; i++) {
        punteros_inteligentes.push_back(std::make_unique<int>(i * 10));
    }

    // Usar punteros inteligentes
    for(const auto& ptr : punteros_inteligentes) {
        std::cout << *ptr << " ";
    }
    std::cout << std::endl;

    // Al vaciar el vector se liberan todos
    punteros_inteligentes.clear();  // Memoria liberada automáticamente
    std::cout << "Memoria liberada automáticamente" << std::endl;
}

int main() {
    std::cout << "VERSIÓN PELIGROSA:" << std::endl;
    version_peligrosa();

    std::cout << "\nVERSIÓN SEGURA:" << std::endl;
    version_segura();

    return 0;
}`,
          explanation: [
            'Comparación experta entre gestión manual (peligrosa) y smart pointers (seguros):',
            {
              steps: [
                '**Manual**: Requiere cuidado extremo, fácil crear dangling pointers',
                '**Smart pointers**: Gestión automática. Todavía puede colgar un puntero sacado con `get()`',
                '`std::unique_ptr`: Propiedad exclusiva, liberación automática',
                '`std::make_unique`: Creación segura sin new manual',
              ],
            },
          ],
        },
      ],
      exercises: [
        'Implementa detector de dangling pointers usando técnicas avanzadas',
        'Compara rendimiento entre raw pointers y smart pointers',
        'Diseña patrón RAII personalizado para tu dominio',
        'Implementa memory pool que evite dangling pointers',
        'Crea sistema de validación de punteros en tiempo de ejecución',
        'Desarrolla herramienta de análisis estático para dangling pointers',
        'Migra sistema legacy de raw pointers a smart pointers',
      ],
    },
  ],
};

export default content003;
