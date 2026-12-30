import React, { useState } from 'react';
import SceneCanvas from '../components/scene/SceneCanvas';
import { OrbitControls, Text, Html } from '@react-three/drei';
import { useApp } from '../context/AppContext';
import { Lesson01_RawPtrTranslation, Lesson01_StepsSpanish, Lesson01_MessagesSpanish } from '../translations/lessons/Lesson01_RawPtr.es';
import { 
  LessonLayout,
  TheoryPanel,
  VisualizationPanel,
  Section,
  SectionTitle,
  Button,
  CodeBlock,
  InteractiveSection,
  StatusDisplay,
  ButtonGroup,
  UndefinedBehaviorWarning
} from '../design-system';
import { THREE } from '../utils/three';

interface MemoryState {
  x: number;
  p: number | null;
  pValue: number | null;
  showArrow: boolean;
  status: 'normal' | 'modified' | 'error';
  message: string;
}

function MemoryBlock({ position, size, color, label, value, type }: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  label: string;
  value?: string;
  type: 'stack' | 'heap';
}) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} transparent opacity={0.8} />
      </mesh>
      <Text position={[0, size[1] / 2 + 0.5, 0]} fontSize={0.3} color="white" anchorX="center" anchorY="middle">
        {label}
      </Text>
      {value && (
        <Text position={[0, 0, 0]} fontSize={0.4} color="#00d4ff" anchorX="center" anchorY="middle">
          {value}
        </Text>
      )}
      <Text position={[0, -size[1] / 2 - 0.3, 0]} fontSize={0.2} color="#4ecdc4" anchorX="center" anchorY="middle">
        {type}
      </Text>
    </group>
  );
}

function PointerArrow({ start, end, color = "#00d4ff" }: {
  start: [number, number, number];
  end: [number, number, number];
  color?: string;
}) {
  const direction = new THREE.Vector3(end[0] - start[0], end[1] - start[1], end[2] - start[2]);
  const length = direction.length();
  direction.normalize();
  const arrowHelper = new THREE.ArrowHelper(direction, new THREE.Vector3(...start), length, color, length * 0.2, length * 0.1);
  return <primitive object={arrowHelper} />;
}

function Lesson01Scene({ memoryState }: { memoryState: MemoryState }) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <MemoryBlock
        position={[-2, 0, 0]}
        size={[1.5, 1, 0.5]}
        color={memoryState.status === 'modified' ? "#4ecdc4" : "#00d4ff"}
        label="int x"
        value={memoryState.x.toString()}
        type="stack"
      />
      <MemoryBlock
        position={[2, 0, 0]}
        size={[1.5, 1, 0.5]}
        color={memoryState.p === null ? "#ff6b6b" : "#00d4ff"}
        label="int* p"
        value={memoryState.p ? `0x${memoryState.p.toString(16)}` : "nullptr"}
        type="stack"
      />
      {memoryState.showArrow && memoryState.p !== null && (
        <PointerArrow start={[2.8, 0, 0]} end={[-1.2, 0, 0]} color="#00d4ff" />
      )}
      <Html position={[0, -3, 0]} center>
        <div style={{ background: 'rgba(0, 0, 0, 0.8)', padding: '1rem', borderRadius: '8px', color: 'white', textAlign: 'center', minWidth: '300px' }}>
          <h4 style={{ color: '#00d4ff', margin: '0 0 0.5rem 0' }}>Memory State</h4>
          <p style={{ margin: '0', fontFamily: 'monospace' }}>
            x = {memoryState.x} | p = {memoryState.p ? `0x${memoryState.p.toString(16)}` : 'nullptr'}
          </p>
          <p style={{ margin: '0.5rem 0 0 0', color: memoryState.status === 'error' ? '#ff6b6b' : '#4ecdc4', fontWeight: 'bold' }}>
            {memoryState.message}
          </p>
        </div>
      </Html>
    </>
  );
}

export default function Lesson01_RawPtr() {
  const { state } = useApp();
  const [memoryState, setMemoryState] = useState<MemoryState>({
    x: 42,
    p: 0x7fff5fbff71c, // Simulated address
    pValue: 42,
    showArrow: true,
    status: 'normal',
    message: state.language === 'en' ? 'p correctly points to x' : Lesson01_MessagesSpanish.initialMessage
  });
  const [currentStep, setCurrentStep] = useState(0);

  const steps = state.language === 'en' 
    ? [
      "Initial state: `int x` is 42. `int* p` stores the address of `x`.",
      "Modify `x`. Notice its value changes, but its address (and thus `p`) does not.",
      "Dereferencing `*p` now yields the new value of `x`.",
      "The pointer is just a signpost; changing the destination doesn\'t move the signpost."
    ]
    : Lesson01_StepsSpanish;

  const modifyX = () => {
    const newValue = memoryState.x + 10;
    setMemoryState(prev => ({
      ...prev,
      x: newValue,
      pValue: newValue,
      status: 'modified',
      message: state.language === 'en' 
        ? `x modified to ${newValue}. p still points to the same address!`
        : `${Lesson01_MessagesSpanish.modifiedMessage} ${newValue}`
    }));
    setTimeout(() => {
      setMemoryState(prev => ({
        ...prev,
        status: 'normal',
        message: state.language === 'en' ? 'p correctly points to x' : Lesson01_MessagesSpanish.initialMessage
      }));
    }, 3000);
  };

  const resetValues = () => {
    setMemoryState({
      x: 42,
      p: 0x7fff5fbff71c,
      pValue: 42,
      showArrow: true,
      status: 'normal',
      message: state.language === 'en' ? 'p correctly points to x' : Lesson01_MessagesSpanish.initialMessage
    });
    setCurrentStep(0);
  };

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));

  const cppCode = `#include <iostream>

int main() {
    // 1. Declare an integer variable 'x' on the stack.
    //    The value 42 is stored at a specific memory address.
    int x = 42;
    
    // 2. Declare a pointer 'p' that stores the memory address of 'x'.
    //    The '&' operator gets the "address of" x.
    //    'p' itself also has its own address, but its value is the address of x.
    int* p = &x;
    
    std::cout << "Value of x: " << x << std::endl;
    std::cout << "Address of x (value of p): " << p << std::endl;
    
    // 3. Dereference the pointer 'p' to get the value at the address it holds.
    //    The '*' operator means "get the value at the address".
    std::cout << "Value through pointer (*p): " << *p << std::endl;
    
    // 4. Modify the original variable 'x'.
    x = 100;
    
    // 5. The pointer 'p' has not changed. It still holds the same address.
    //    But dereferencing it now yields the new value.
    std::cout << "New value of x: " << x << std::endl;
    std::cout << "Address of x (unchanged): " << p << std::endl;
    std::cout << "New value through pointer (*p): " << *p << std::endl;
    
    return 0;
}`;

  const danglingPointerCode = `int* createDanglingPointer() {
    int local_variable = 50;
    int* dangling_ptr = &local_variable;
    return dangling_ptr; 
    // DANGER! local_variable is destroyed here.
    // The returned pointer points to invalid memory.
}

int main() {
    int* bad_ptr = createDanglingPointer();
    // Dereferencing bad_ptr is undefined behavior!
    // It might crash, or it might print garbage.
    std::cout << "Value from dangling pointer: " << *bad_ptr << std::endl;
}`;

  return (
    <LessonLayout
      title={state.language === 'en' ? 'Raw Pointers: The Foundation' : Lesson01_RawPtrTranslation.title}
      subtitle={state.language === 'en' ? 'Understanding memory addresses and indirection' : 'Entendiendo las direcciones de memoria y la indirección'}
      lessonNumber={1}
      difficulty="Beginner"
      estimatedTime={20}
      layoutType="two-panel"
    >
      <TheoryPanel topic="basic">
        <Section>
          <SectionTitle>🎯 {state.language === 'en' ? 'Why Use Pointers?' : '¿Por Qué Usar Punteros?'}</SectionTitle>
          <p>
            {state.language === 'en' 
              ? 'In modern C++, we prefer safer alternatives like references and smart pointers. However, understanding raw pointers is crucial because they are the foundation of memory management and are still used for:'
              : 'En C++ moderno, preferimos alternativas más seguras como las referencias y los punteros inteligentes. Sin embargo, entender los punteros crudos es crucial porque son la base de la gestión de memoria y todavía se usan para:'}
          </p>
          <ul style={{ lineHeight: '1.6' }}>
            <li><b>{state.language === 'en' ? 'Dynamic Memory:' : 'Memoria Dinámica:'}</b> {state.language === 'en' ? 'Creating objects whose lifetime is not tied to a specific scope (using `new` and `delete`).' : 'Crear objetos cuyo tiempo de vida no está atado a un ámbito específico (usando `new` y `delete`).'}</li>
            <li><b>{state.language === 'en' ? 'Efficiency:' : 'Eficiencia:'}</b> {state.language === 'en' ? 'Passing large objects to functions without the cost of copying them.' : 'Pasar objetos grandes a funciones sin el coste de copiarlos.'}</li>
            <li><b>{state.language === 'en' ? 'Polymorphism:' : 'Poli&shy;morfismo:'}</b> {state.language === 'en' ? 'Allowing a base class pointer to point to objects of derived classes.' : 'Permitir que un puntero de una clase base apunte a objetos de clases derivadas.'}</li>
            <li><b>{state.language === 'en' ? 'Interoperability:' : 'Inter&shy;operabilidad:'}</b> {state.language === 'en' ? 'Interfacing with C libraries, which use pointers extensively.' : 'Interactuar con bibliotecas de C, que usan punteros extensivamente.'}</li>
          </ul>
        </Section>

        <Section>
          <SectionTitle>📖 {state.language === 'en' ? 'Fundamental Theory' : 'Teoría Fundamental'}</SectionTitle>
          <p>
            {state.language === 'en' 
              ? "Think of a variable as a house. The house has an address (e.g., '123 Main St'). The value of the variable is what's inside the house (e.g., the number 42). A pointer is simply a piece of paper where you\'ve written down the address '123 Main St'."
               : "Imagina una variable como una casa. La casa tiene una dirección (p. ej., 'Calle Principal 123'). El valor de la variable es lo que hay dentro de la casa (p. ej., el número 42). Un puntero es simplemente un trozo de papel donde has escrito la dirección 'Calle Principal 123'."}
          </p>
          
          <h4 style={{ color: '#4ecdc4', marginTop: '1rem' }}>{state.language === 'en' ? 'Key Operators:' : 'Operadores Clave:'}</h4>
          <ul style={{ lineHeight: '1.6' }}>
            <li><strong><code>&amp;</code> (Address-of):</strong> {state.language === 'en' ? 'Gets the memory address of a variable. "Where is the house?"' : 'Obtiene la dirección de memoria de una variable. "¿Dónde está la casa?"'}</li>
            <li><strong><code>*</code> (Dereference):</strong> {state.language === 'en' ? 'Gets the value at the memory address stored in a pointer. "What is inside the house at this address?"' : 'Obtiene el valor en la dirección de memoria almacenada en un puntero. "¿Qué hay dentro de la casa en esta dirección?"'}</li>
          </ul>
        </Section>

        <Section>
          <SectionTitle>💻 {state.language === 'en' ? 'C++ Example Code' : 'Código C++ de Ejemplo'}</SectionTitle>
          <CodeBlock language="cpp" title={state.language === 'en' ? 'Basic Pointer Declaration' : 'Declaración Básica de Punteros'} copyable={true} showLineNumbers={true}>
            {cppCode}
          </CodeBlock>
        </Section>

        <Section>
          <SectionTitle>☠️ {state.language === 'en' ? 'Dangers of Raw Pointers' : 'Peligros de los Punteros Crudos'}</SectionTitle>
          <p>
            {state.language === 'en' 
              ? 'Raw pointers give you great power, but also great responsibility. Misuse leads to some of the most difficult bugs in C++.'
              : 'Los punteros crudos te dan un gran poder, pero también una gran responsabilidad. Su mal uso conduce a algunos de los errores más difíciles de depurar en C++.'}
          </p>
          <UndefinedBehaviorWarning 
            title={state.language === 'en' ? 'Dangling Pointers' : 'Punteros Colgantes'}
            description={state.language === 'en' 
              ? 'A dangling pointer points to memory that has already been freed or has gone out of scope. Using it is Undefined Behavior.'
              : 'Un puntero colgante apunta a memoria que ya ha sido liberada o que ha salido de ámbito. Usarlo es Comportamiento Indefinido.'}
          />
          <CodeBlock language="cpp" title={state.language === 'en' ? 'Example of a Dangling Pointer' : 'Ejemplo de Puntero Colgante'}>
            {danglingPointerCode}
          </CodeBlock>
           <UndefinedBehaviorWarning 
            title={state.language === 'en' ? 'Uninitialized Pointers' : 'Punteros no Inicializados'}
            description={state.language === 'en' 
              ? 'An uninitialized pointer holds a random, garbage memory address. Writing to or reading from it is extremely dangerous.'
              : 'Un puntero no inicializado contiene una dirección de memoria aleatoria y basura. Escribir o leer de él es extremadamente peligroso.'}
          />
           <UndefinedBehaviorWarning 
            title={state.language === 'en' ? 'Memory Leaks' : 'Fugas de Memoria'}
            description={state.language === 'en' 
              ? 'If you allocate memory with `new`, you MUST deallocate it with `delete`. Forgetting to do so causes a memory leak, where your program loses memory over time.'
              : 'Si reservas memoria con `new`, DEBES liberarla con `delete`. Olvidar hacerlo causa una fuga de memoria, donde tu programa pierde memoria con el tiempo.'}
          />
        </Section>

        <Section>
          <SectionTitle>📚 {state.language === 'en' ? 'Best Practices' : 'Mejores Prácticas'}</SectionTitle>
          <ul style={{ lineHeight: '1.6' }}>
            <li><strong>{state.language === 'en' ? 'Initialize Immediately:' : 'Inicializa Inmediatamente:'}</strong> {state.language === 'en' ? 'Always initialize a pointer upon declaration. If you don\'t have a valid object to point to, use `nullptr`.' : 'Inicializa siempre un puntero al declararlo. Si no tienes un objeto válido al que apuntar, usa `nullptr`.'}</li>
            <li><strong>{state.language === 'en' ? 'The Golden Rule:' : 'La Regla de Oro:'}</strong> {state.language === 'en' ? 'For every `new`, there must be a matching `delete`. For every `new[]`, a matching `delete[]`.' : 'Por cada `new`, debe haber un `delete` correspondiente. Por cada `new[]`, un `delete[]` correspondiente.'}</li>
            <li><strong>{state.language === 'en' ? 'Prefer Smart Pointers:' : 'Prefiere Punteros Inteligentes:'}</strong> {state.language === 'en' ? 'In modern C++, use `std::unique_ptr` and `std::shared_ptr` to manage memory automatically. They prevent most raw pointer errors.' : 'En C++ moderno, usa `std::unique_ptr` y `std::shared_ptr` para gestionar la memoria automáticamente. Previenen la mayoría de los errores de los punteros crudos.'}</li>
            <li><strong>{state.language === 'en' ? 'Check for `nullptr`:' : 'Verifica `nullptr`:'}</strong> {state.language === 'en' ? 'Before dereferencing a pointer that could be null, check it.' : 'Antes de desreferenciar un puntero que podría ser nulo, verifícalo.'}</li>
          </ul>
        </Section>

        <Section>
          <SectionTitle>🎮 {state.language === 'en' ? 'Interaction' : 'Interacción'}</SectionTitle>
          <p><strong>{state.language === 'en' ? `Step ${currentStep + 1} of ${steps.length}:` : `Paso ${currentStep + 1} de ${steps.length}:`}</strong> {steps[currentStep]}</p>
          <InteractiveSection>
            <ButtonGroup orientation="horizontal" spacing={3}>
              <Button onClick={modifyX}>{state.language === 'en' ? 'Modify x (+10)' : 'Modificar x (+10)'}</Button>
              <Button onClick={nextStep} variant="warning">{state.language === 'en' ? 'Next Step' : 'Siguiente Paso'}</Button>
              <Button onClick={resetValues} variant="danger">{state.language === 'en' ? 'Reset' : 'Reiniciar'}</Button>
            </ButtonGroup>
          </InteractiveSection>
        </Section>
      </TheoryPanel>
      
      <VisualizationPanel topic="basic">
        <StatusDisplay>
          <div>🎯 {state.language === 'en' ? 'Task 1: Raw Pointers' : 'Tarea 1: Punteros Crudos'}</div>
          <div>📍 {state.language === 'en' ? `Step: ${currentStep + 1}/${steps.length}` : `Paso: ${currentStep + 1}/${steps.length}`}</div>
          <div>🔗 {state.language === 'en' ? `Status: ${memoryState.status}` : `Estado: ${memoryState.status}`}</div>
        </StatusDisplay>
        <SceneCanvas
          label={{ en: 'Pointer p and the variable x', es: 'El puntero p y la variable x' }}
          description={{
            en: 'A box shows x and its value; the other, the pointer p and the address it holds. An arrow goes from p to x as long as p points to it.',
            es: 'Una caja enseña x y su valor; la otra, el puntero p y la dirección que guarda. Una flecha va de p a x mientras p apunte a ella.',
          }}
          camera={{ position: [0, 5, 8], fov: 45 }}
        >
          <Lesson01Scene memoryState={memoryState} />
          <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} minDistance={3} maxDistance={15} />
        </SceneCanvas>
      </VisualizationPanel>
    </LessonLayout>
  );
}
