import type { LessonContent } from '../types';

const content000: LessonContent = {
  es: [
    {
      title: 'La memoria del ordenador',
      theory: [
        'La memoria es como un gran almacén donde se guardan todas las variables del programa. Imagina que la memoria de tu ordenador es como un edificio con muchas habitaciones, todas numeradas.',
      ],
    },
    {
      title: 'Variables en memoria',
      theory: [
        'Las variables son como cajas que contienen valores y tienen direcciones únicas. Cada variable tiene una dirección única en memoria, como la dirección de tu casa.',
      ],
    },
    {
      title: '¿Qué es un puntero?',
      theory: [
        'Un puntero es una variable especial que almacena la dirección de otra variable. Es como una flecha que apunta a otra variable en memoria.',
        'Los punteros son como direcciones postales que nos dicen DÓNDE está algo en la memoria de la computadora. En lugar de tener el regalo (el valor), tienes la dirección exacta donde está guardado.',
        '**Concepto Clave:**',
        [
          '**Variable normal**: Contiene el valor directamente',
          '**Puntero**: Contiene la dirección de memoria donde está el valor',
        ],
        '**Analogía cotidiana:**',
        'Imagina que tienes una carta importante:',
        [
          'Variable normal = Tienes la carta en tu bolsillo',
          'Puntero = Tienes la dirección de donde está la carta',
        ],
      ],
    },
    {
      title: 'El operador &',
      theory: [
        'Usamos `&` para obtener la dirección de memoria de una variable. El símbolo ampersand te da la dirección donde vive una variable.',
      ],
    },
    {
      title: 'Declarando punteros',
      theory: [
        'Para declarar un puntero usamos el tipo seguido de asterisco y el nombre: `int* ptr;`. Recién declarado no apunta a ningún sitio válido, así que dale cuanto antes una dirección, o `nullptr` si todavía no la tienes.',
      ],
    },
    {
      title: 'El operador *',
      theory: [
        'Usamos `*` para acceder al valor de la variable apuntada por el puntero. El asterisco te permite ver o cambiar el valor de la variable apuntada.',
      ],
    },
    {
      title: 'Tu primer programa con punteros',
      theory: ['Este programa junta los pasos anteriores.'],
      examples: [
        {
          code: String.raw`// Introducción a Punteros
// Este es tu primer programa con punteros
#include <iostream>

int main() {
    // Una variable normal
    int edad = 25;

    // Un puntero a un entero
    int* puntero_a_edad;

    // Hacemos que el puntero apunte a la variable
    puntero_a_edad = &edad;

    // Mostramos los valores
    std::cout << "Valor de edad: " << edad << std::endl;
    std::cout << "Dirección de edad: " << puntero_a_edad << std::endl;
    std::cout << "Valor al que apunta el puntero: " << *puntero_a_edad << std::endl;

    return 0;
}`,
          explanation: [
            '**Desglosemos el código:**',
            {
              steps: [
                '`int edad = 25;`: Creamos una variable normal',
                '`int* puntero_a_edad;`: Declaramos un puntero',
                '`puntero_a_edad = &edad;`: El puntero apunta a la variable (obtiene la dirección)',
                '`*puntero_a_edad`: Accedemos al valor al que apunta el puntero',
              ],
            },
          ],
        },
      ],
      exercises: [
        'Crea una variable entera con tu edad',
        'Declara un puntero que apunte a esa variable',
        'Usa el operador `*` para mostrar el valor al que apunta',
        'Usa el operador `&` para mostrar la dirección de memoria',
        'Modifica el valor usando el puntero y verifica el cambio',
      ],
    },
    {
      title: 'Punteros básicos, con más detalle',
      theory: [
        'La esencia de los punteros: direcciones de memoria y acceso indirecto.',
        '**Explicación técnica:**',
        'Un puntero es una variable que contiene la dirección de memoria de otra variable. No es un entero, aunque al imprimirlo se vea un número: tiene su propio tipo y sus propias operaciones. La dirección es un lugar en el espacio de direcciones virtuales del proceso (típicamente 64 bits en sistemas modernos), no un sitio concreto de la RAM: de eso se encarga el sistema operativo.',
        [
          '**Tamaño fijo**: En x64, los punteros ocupan 8 bytes',
          '**Tipos**: Cada tipo de puntero está asociado a un tipo de dato',
          '**Operadores**: `&` (dirección), `*` (desreferencia)',
        ],
        '**Aplicación práctica:**',
        'Los punteros permiten el acceso indirecto a datos. En lugar de trabajar directamente con el valor, trabajas con su ubicación en memoria. Esto es fundamental para muchas estructuras de datos y algoritmos eficientes.',
        [
          'Gestión dinámica de memoria',
          'Estructuras de datos eficientes',
          'Paso de parámetros por referencia',
          'Programación de bajo nivel',
        ],
        '**En la memoria:**',
        'Las variables locales suelen vivir en el stack, sin un orden con el que puedas contar. El puntero almacena la dirección de una y permite modificar el valor original desde cualquier scope que tenga acceso al puntero, mientras la variable exista.',
        [
          '**Stack**: Variables locales, parámetros y punteros locales',
          '**Heap**: Objetos dinámicos y arrays creados con `new`',
          '**Global**: Variables estáticas y constantes globales',
        ],
      ],
      examples: [
        {
          code: String.raw`// Puntero básico - almacena dirección de memoria
int x = 42;
int* ptr = &x;  // & obtiene la dirección

// Acceso al valor apuntado
std::cout << *ptr << std::endl;  // 42

// Modificación a través del puntero
*ptr = 100;
std::cout << x << std::endl;     // 100`,
          explanation: ['El puntero y la variable son dos formas de llegar al mismo valor.'],
        },
        {
          code: String.raw`#include <iostream>

int main() {
    int numero = 42;
    int* ptr = &numero;

    std::cout << "=== ANÁLISIS DE MEMORIA ===" << std::endl;
    std::cout << "Valor: " << numero << std::endl;
    std::cout << "Dirección: " << ptr << std::endl;
    std::cout << "Tamaño del puntero: " << sizeof(ptr) << " bytes" << std::endl;
    std::cout << "Tamaño del entero: " << sizeof(numero) << " bytes" << std::endl;
    std::cout << "Valor desreferenciado: " << *ptr << std::endl;

    // Modificación a través del puntero
    *ptr = 100;
    std::cout << "Nuevo valor: " << numero << std::endl;

    return 0;
}`,
          explanation: [
            'Este ejemplo muestra el análisis completo de memoria con punteros, incluyendo tamaños y modificación de valores.',
          ],
        },
      ],
      exercises: [
        'Experimenta con diferentes tipos de datos (float, char, bool)',
        'Usa sizeof() para comparar tamaños de variables vs punteros',
        'Implementa un swap de valores usando punteros',
        'Crea un programa que muestre direcciones de múltiples variables',
        'Practica verificaciones de seguridad con punteros',
      ],
    },
    {
      title: 'Aritmética de punteros',
      theory: [
        'Operaciones matemáticas con punteros y su relación con arrays.',
        '**Explicación técnica:**',
        'La aritmética de punteros funciona en unidades del tipo apuntado. Si `ptr` es `int*`, entonces `ptr + 1` apunta al siguiente `int`. La dirección aumenta en `sizeof(int)` bytes, pero de eso se encarga el compilador: tú sumas 1. Esta es la base de cómo funcionan los arrays en C++.',
        '**Aplicación práctica:**',
        'Permite iterar sobre arrays, calcular distancias entre elementos e implementar algoritmos de búsqueda y ordenamiento. No es más rápido que usar índices: con optimización, los compiladores actuales suelen generar el mismo código.',
        '**En la memoria:**',
        'Los arrays se almacenan contiguamente en memoria. `ptr++` avanza un elemento, manteniendo la alineación correcta. Solo puedes moverte dentro del array y hasta la posición que sigue al último elemento.',
      ],
      examples: [
        {
          code: String.raw`int arr[] = {10, 20, 30, 40, 50};
int* ptr = arr;  // Apunta al primer elemento

// Avanzar al siguiente elemento
ptr++;  // Ahora apunta a arr[1]
std::cout << *ptr << std::endl;  // 20

// Calcular diferencias
int* ptr2 = &arr[3];
std::cout << ptr2 - ptr << std::endl;  // 2`,
          explanation: [
            'La resta de dos punteros cuenta elementos: de `arr[1]` a `arr[3]` hay dos.',
          ],
        },
        {
          code: String.raw`#include <iostream>

int main() {
    // Análisis avanzado de memoria
    int variables[] = {10, 20, 30, 40, 50};
    int* ptr = variables;

    std::cout << "=== ANÁLISIS AVANZADO DE MEMORIA ===" << std::endl;

    for(int i = 0; i < 5; i++) {
        std::cout << "Elemento[" << i << "]: " << std::endl;
        std::cout << "  Valor: " << variables[i] << std::endl;
        std::cout << "  Dirección: " << &variables[i] << std::endl;
        std::cout << "  Puntero aritmético: " << (ptr + i) << std::endl;
        std::cout << "  Desreferenciado: " << *(ptr + i) << std::endl;
        std::cout << std::endl;
    }

    return 0;
}`,
          explanation: [
            'Ejemplo avanzado que demuestra aritmética de punteros y acceso a arrays mediante punteros. Las direcciones salen en hexadecimal, y entre una y la siguiente hay `sizeof(int)` bytes.',
          ],
        },
      ],
      exercises: [
        'Implementa aritmética de punteros con arrays multidimensionales',
        'Crea estructuras que manejen memoria de forma eficiente',
        'Implementa algoritmos de búsqueda usando solo punteros',
        'Analiza implicaciones de cache con acceso a través de punteros',
        'Compara rendimiento: acceso directo vs acceso mediante punteros',
      ],
    },
    {
      title: 'Punteros inteligentes',
      theory: [
        'Gestión automática de memoria con RAII y ownership semántico.',
        '**Explicación técnica:**',
        'Los smart pointers implementan RAII (Resource Acquisition Is Initialization).',
        [
          '`unique_ptr` usa move semantics para transferir ownership.',
          '`shared_ptr` usa reference counting para compartir ownership.',
          '`weak_ptr` rompe ciclos de referencias.',
        ],
        '**Aplicación práctica:**',
        'Eliminan la necesidad de delete manual, previenen memory leaks y hacen el código más seguro y expresivo. Queda una fuga posible: la de varios `shared_ptr` que forman un ciclo.',
        '**En la memoria:**',
        [
          '`unique_ptr` libera automáticamente su recurso al destruirse.',
          '`shared_ptr` mantiene un control block con el contador de referencias.',
          '`weak_ptr` no incrementa ese contador, sino otro que hay al lado, y por eso no mantiene vivo el objeto.',
        ],
      ],
      examples: [
        {
          code: String.raw`// unique_ptr - propiedad exclusiva
std::unique_ptr<int> uptr = std::make_unique<int>(42);
*uptr = 100;

// shared_ptr - propiedad compartida
std::shared_ptr<std::string> sptr = std::make_shared<std::string>("hola");
std::cout << sptr.use_count() << std::endl;  // 1

// weak_ptr - observador sin ownership
std::weak_ptr<std::string> wptr = sptr;
auto locked = wptr.lock();
if (locked) {
    // El objeto aún existe
}`,
          explanation: [
            'Los tres están en la cabecera `<memory>`. Las lecciones 10 a 19 los explican con calma.',
          ],
        },
      ],
    },
    {
      title: 'Dónde se usan, y qué cuidar',
      theory: [
        'Los punteros en C++ son la base de la gestión de memoria y el acceso directo a recursos del sistema. Comprender su funcionamiento es esencial para:',
        [
          '**Sistemas embebidos**: Control directo de hardware',
          '**Motores de videojuegos**: Gestión optimizada de recursos',
          '**Sistemas operativos**: Manejo de memoria a bajo nivel',
          '**Bibliotecas de alto rendimiento**: Optimización de estructuras de datos',
        ],
        '**Consideraciones técnicas:**',
        [
          '**Alineación de memoria**: Cada tipo pide que su dirección sea múltiplo de un número. Usar un dato mal alineado es comportamiento indefinido',
          '**Cache locality**: Los punteros pueden causar cache misses si los datos apuntados no están en caché. Los arrays suelen recorrerse más deprisa que las listas enlazadas',
          '**Vectorization**: Si dos punteros pueden mirar la misma memoria, al compilador le cuesta más usar instrucciones vectoriales',
          '**Memory leaks**: Riesgos de gestión manual',
          '**Thread safety**: Concurrencia y punteros',
        ],
        '**Buenas prácticas:**',
        [
          '**Siempre inicializar punteros**: Sin inicializar, contienen una dirección cualquiera',
          '**Usar nullptr**: Más seguro que NULL',
          '**Preferir referencias**: Cuando no necesites punteros',
          '**Smart pointers por defecto**: Para gestión automática',
          '**Evitar aritmética compleja**: Es fácil equivocarse',
          '**Documentar ownership**: Claridad sobre quién libera la memoria',
        ],
      ],
    },
  ],
  en: [
    {
      title: 'The memory of the computer',
      theory: [
        'Memory is like a large warehouse where all the variables of the program are kept. Imagine that the memory of your computer is a building with many rooms, all of them numbered.',
      ],
    },
    {
      title: 'Variables in memory',
      theory: [
        'Variables are like boxes that hold values and have unique addresses. Each variable has its own address in memory, like the address of your house.',
      ],
    },
    {
      title: 'What is a pointer?',
      theory: [
        'A pointer is a special variable that stores the address of another variable. It is like an arrow that points at another variable in memory.',
        'Pointers are like postal addresses that tell us WHERE something is in the memory of the computer. Instead of having the gift (the value), you have the exact address where it is kept.',
        '**Key concept:**',
        [
          '**Normal variable**: Holds the value directly',
          '**Pointer**: Holds the memory address where the value is',
        ],
        '**An everyday comparison:**',
        'Imagine that you have an important letter:',
        [
          'Normal variable = You have the letter in your pocket',
          'Pointer = You have the address of the place where the letter is',
        ],
      ],
    },
    {
      title: 'The & operator',
      theory: [
        'We use `&` to get the memory address of a variable. The ampersand gives you the address where a variable lives.',
      ],
    },
    {
      title: 'Declaring pointers',
      theory: [
        'To declare a pointer we write the type followed by an asterisk and the name: `int* ptr;`. A pointer that has just been declared does not point anywhere valid, so give it an address as soon as you can, or `nullptr` if you do not have one yet.',
      ],
    },
    {
      title: 'The * operator',
      theory: [
        'We use `*` to get to the value of the variable that the pointer points at. The asterisk lets you see or change the value of that variable.',
      ],
    },
    {
      title: 'Your first program with pointers',
      theory: ['This program puts the previous steps together.'],
      examples: [
        {
          code: String.raw`// Introduction to pointers
// This is your first program with pointers
#include <iostream>

int main() {
    // A normal variable
    int age = 25;

    // A pointer to an integer
    int* pointer_to_age;

    // We make the pointer point at the variable
    pointer_to_age = &age;

    // We print the values
    std::cout << "Value of age: " << age << std::endl;
    std::cout << "Address of age: " << pointer_to_age << std::endl;
    std::cout << "Value that the pointer points at: " << *pointer_to_age << std::endl;

    return 0;
}`,
          explanation: [
            '**Let us take the code apart:**',
            {
              steps: [
                '`int age = 25;`: We create a normal variable',
                '`int* pointer_to_age;`: We declare a pointer',
                '`pointer_to_age = &age;`: The pointer points at the variable (it gets the address)',
                '`*pointer_to_age`: We get to the value that the pointer points at',
              ],
            },
          ],
        },
      ],
      exercises: [
        'Create an integer variable with your age',
        'Declare a pointer that points at that variable',
        'Use the `*` operator to print the value it points at',
        'Use the `&` operator to print the memory address',
        'Change the value through the pointer and check the change',
      ],
    },
    {
      title: 'Basic pointers, in more detail',
      theory: [
        'The essence of pointers: memory addresses and indirect access.',
        '**The technical explanation:**',
        'A pointer is a variable that holds the memory address of another variable. It is not an integer, even though you see a number when you print it: it has its own type and its own operations. The address is a place in the virtual address space of the process (typically 64 bits on modern systems), not a fixed spot in the RAM: the operating system takes care of that.',
        [
          '**Fixed size**: On x64, pointers take 8 bytes',
          '**Types**: Each pointer type goes with a data type',
          '**Operators**: `&` (address), `*` (dereference)',
        ],
        '**What it is for:**',
        'Pointers give you indirect access to data. Instead of working with the value directly, you work with its place in memory. Many data structures and efficient algorithms are built on this.',
        [
          'Dynamic memory management',
          'Efficient data structures',
          'Passing parameters by reference',
          'Low-level programming',
        ],
        '**In memory:**',
        'Local variables usually live on the stack, in no order that you can count on. The pointer stores the address of one of them, and lets you change the original value from any scope that can reach the pointer, for as long as the variable exists.',
        [
          '**Stack**: Local variables, parameters and local pointers',
          '**Heap**: Dynamic objects and arrays created with `new`',
          '**Global**: Static variables and global constants',
        ],
      ],
      examples: [
        {
          code: String.raw`// Basic pointer - stores a memory address
int x = 42;
int* ptr = &x;  // & gets the address

// Reading the value it points at
std::cout << *ptr << std::endl;  // 42

// Changing it through the pointer
*ptr = 100;
std::cout << x << std::endl;     // 100`,
          explanation: ['The pointer and the variable are two ways to reach the same value.'],
        },
        {
          code: String.raw`#include <iostream>

int main() {
    int number = 42;
    int* ptr = &number;

    std::cout << "=== MEMORY ANALYSIS ===" << std::endl;
    std::cout << "Value: " << number << std::endl;
    std::cout << "Address: " << ptr << std::endl;
    std::cout << "Size of the pointer: " << sizeof(ptr) << " bytes" << std::endl;
    std::cout << "Size of the integer: " << sizeof(number) << " bytes" << std::endl;
    std::cout << "Dereferenced value: " << *ptr << std::endl;

    // Changing it through the pointer
    *ptr = 100;
    std::cout << "New value: " << number << std::endl;

    return 0;
}`,
          explanation: [
            'This example shows a complete analysis of memory with pointers, including sizes and changing values.',
          ],
        },
      ],
      exercises: [
        'Try different data types (float, char, bool)',
        'Use sizeof() to compare the sizes of variables and pointers',
        'Write a swap of two values using pointers',
        'Write a program that prints the addresses of several variables',
        'Practice safety checks with pointers',
      ],
    },
    {
      title: 'Pointer arithmetic',
      theory: [
        'Arithmetic with pointers and how it relates to arrays.',
        '**The technical explanation:**',
        'Pointer arithmetic works in units of the type pointed at. If `ptr` is an `int*`, then `ptr + 1` points at the next `int`. The address grows by `sizeof(int)` bytes, but the compiler takes care of that: you add 1. This is the basis of how arrays work in C++.',
        '**What it is for:**',
        'It lets you iterate over arrays, compute distances between elements, and write search and sorting algorithms. It is not faster than using indices: with optimization, current compilers usually generate the same code.',
        '**In memory:**',
        'Arrays are stored contiguously in memory. `ptr++` moves one element forward and keeps the right alignment. You may only move inside the array, and up to the position that follows the last element.',
      ],
      examples: [
        {
          code: String.raw`int arr[] = {10, 20, 30, 40, 50};
int* ptr = arr;  // Points at the first element

// Move to the next element
ptr++;  // Now it points at arr[1]
std::cout << *ptr << std::endl;  // 20

// Compute differences
int* ptr2 = &arr[3];
std::cout << ptr2 - ptr << std::endl;  // 2`,
          explanation: [
            'Subtracting two pointers counts elements: from `arr[1]` to `arr[3]` there are two.',
          ],
        },
        {
          code: String.raw`#include <iostream>

int main() {
    // Advanced memory analysis
    int variables[] = {10, 20, 30, 40, 50};
    int* ptr = variables;

    std::cout << "=== ADVANCED MEMORY ANALYSIS ===" << std::endl;

    for(int i = 0; i < 5; i++) {
        std::cout << "Element[" << i << "]: " << std::endl;
        std::cout << "  Value: " << variables[i] << std::endl;
        std::cout << "  Address: " << &variables[i] << std::endl;
        std::cout << "  Pointer plus index: " << (ptr + i) << std::endl;
        std::cout << "  Dereferenced: " << *(ptr + i) << std::endl;
        std::cout << std::endl;
    }

    return 0;
}`,
          explanation: [
            'An advanced example that shows pointer arithmetic and access to arrays through pointers. The addresses are printed in hexadecimal, and each one is `sizeof(int)` bytes after the previous one.',
          ],
        },
      ],
      exercises: [
        'Use pointer arithmetic with multidimensional arrays',
        'Create structures that handle memory efficiently',
        'Write search algorithms using only pointers',
        'Analyze what access through pointers means for the cache',
        'Compare performance: direct access vs access through pointers',
      ],
    },
    {
      title: 'Smart pointers',
      theory: [
        'Automatic memory management with RAII and ownership semantics.',
        '**The technical explanation:**',
        'Smart pointers implement RAII (Resource Acquisition Is Initialization).',
        [
          '`unique_ptr` uses move semantics to transfer ownership.',
          '`shared_ptr` uses reference counting to share ownership.',
          '`weak_ptr` breaks reference cycles.',
        ],
        '**What they are for:**',
        'They remove the need for manual delete, prevent memory leaks, and make the code safer and more expressive. One leak remains possible: that of several `shared_ptr` that form a cycle.',
        '**In memory:**',
        [
          '`unique_ptr` frees its resource automatically when it is destroyed.',
          '`shared_ptr` keeps a control block with the reference count.',
          '`weak_ptr` does not increase that count but another one next to it, and so it does not keep the object alive.',
        ],
      ],
      examples: [
        {
          code: String.raw`// unique_ptr - exclusive ownership
std::unique_ptr<int> uptr = std::make_unique<int>(42);
*uptr = 100;

// shared_ptr - shared ownership
std::shared_ptr<std::string> sptr = std::make_shared<std::string>("hello");
std::cout << sptr.use_count() << std::endl;  // 1

// weak_ptr - an observer without ownership
std::weak_ptr<std::string> wptr = sptr;
auto locked = wptr.lock();
if (locked) {
    // The object still exists
}`,
          explanation: [
            'All three are in the `<memory>` header. Lessons 10 to 19 explain them step by step.',
          ],
        },
      ],
    },
    {
      title: 'Where they are used, and what to watch',
      theory: [
        'Pointers in C++ are the basis of memory management and of direct access to system resources. Understanding how they work is essential for:',
        [
          '**Embedded systems**: Direct control of the hardware',
          '**Game engines**: Optimized management of resources',
          '**Operating systems**: Handling memory at a low level',
          '**High-performance libraries**: Optimized data structures',
        ],
        '**Technical considerations:**',
        [
          '**Memory alignment**: Each type needs an address that is a multiple of some number. Using misaligned data is undefined behavior',
          '**Cache locality**: Pointers can cause cache misses if the data they point at is not in the cache. Arrays are usually faster to walk than linked lists',
          '**Vectorization**: If two pointers may look at the same memory, it is harder for the compiler to use vector instructions',
          '**Memory leaks**: The risk of managing memory by hand',
          '**Thread safety**: Concurrency and pointers',
        ],
        '**Good practices:**',
        [
          '**Always initialize pointers**: Without a first value they hold any address at all',
          '**Use nullptr**: Safer than NULL',
          '**Prefer references**: When you do not need pointers',
          '**Smart pointers by default**: For automatic management',
          '**Avoid complex arithmetic**: It is easy to get wrong',
          '**Document ownership**: Be clear about who frees the memory',
        ],
      ],
    },
  ],
};

export default content000;
