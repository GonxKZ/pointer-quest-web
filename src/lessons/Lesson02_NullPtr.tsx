import React, { useState, useEffect } from 'react';
import SceneCanvas from '../components/scene/SceneCanvas';
import { OrbitControls, Text, Html } from '@react-three/drei';
import { useApp } from '../context/AppContext';
import { THREE } from '../utils/three';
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
  WarningBox,
  SuccessBox
} from '../design-system';

interface NullPtrState {
  x: number;
  p: number | null;
  isNullPtr: boolean;
  showArrow: boolean;
  arrowColor: string;
  blockingInput: boolean;
  status: 'safe' | 'null' | 'error' | 'assigned';
  message: string;
}

function MemoryBlock({ position, size, color, label, value, type, blinking = false }: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  label: string;
  value?: string;
  type: 'stack' | 'heap';
  blinking?: boolean;
}) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (blinking) {
      const interval = setInterval(() => setVisible(prev => !prev), 500);
      return () => clearInterval(interval);
    }
    setVisible(true);
    return undefined;
  }, [blinking]);

  return (
    <group position={position}>
      <mesh visible={visible}>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} transparent opacity={0.8} />
      </mesh>
      <Text position={[0, size[1] / 2 + 0.5, 0]} fontSize={0.3} color="white" anchorX="center" anchorY="middle">
        {label}
      </Text>
      {value && (
        <Text position={[0, 0, 0]} fontSize={0.4} color={color === "#ff6b6b" ? "#ff6b6b" : "#00d4ff"} anchorX="center" anchorY="middle">
          {value}
        </Text>
      )}
      <Text position={[0, -size[1] / 2 - 0.3, 0]} fontSize={0.2} color="#4ecdc4" anchorX="center" anchorY="middle">
        {type}
      </Text>
    </group>
  );
}

function NullPointerGraphic({ start, color = "#ff6b6b", blinking = false }: {
  start: [number, number, number];
  color?: string;
  blinking?: boolean;
}) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (blinking) {
      const interval = setInterval(() => setVisible(prev => !prev), 300);
      return () => clearInterval(interval);
    }
    setVisible(true);
    return undefined;
  }, [blinking]);

  return (
    <group position={start} visible={visible}>
      <Text position={[0, 0, 0]} fontSize={0.6} color={color} anchorX="center" anchorY="middle">
        ∅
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

function Lesson02Scene({ state }: { state: NullPtrState }) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <MemoryBlock position={[-2, 0, 0]} size={[1.5, 1, 0.5]} color="#00d4ff" label="int x" value={state.x.toString()} type="stack" />
      <MemoryBlock
        position={[2, 0, 0]}
        size={[1.5, 1, 0.5]}
        color={state.isNullPtr ? "#ff6b6b" : "#00d4ff"}
        label="int* p"
        value={state.isNullPtr ? "nullptr" : `0x${state.p?.toString(16)}`}
        type="stack"
        blinking={state.status === 'error'}
      />
      {state.showArrow && !state.isNullPtr && (
        <PointerArrow start={[2.8, 0, 0]} end={[-1.2, 0, 0]} color={state.arrowColor} />
      )}
      {state.isNullPtr && (
        <NullPointerGraphic start={[2.8, 0, 0]} color="#ff6b6b" blinking={state.status === 'error'} />
      )}
      <Html position={[0, -3, 0]} center>
        <div style={{ background: 'rgba(0, 0, 0, 0.8)', padding: '1rem', borderRadius: '8px', color: 'white', textAlign: 'center', minWidth: '400px', border: state.status === 'error' ? '2px solid #ff6b6b' : '1px solid #00d4ff' }}>
          <h4 style={{ color: state.status === 'error' ? '#ff6b6b' : '#00d4ff', margin: '0 0 0.5rem 0' }}>Memory State - nullptr Safety</h4>
          <p style={{ margin: '0', fontFamily: 'monospace' }}>x = {state.x} | p = {state.isNullPtr ? 'nullptr' : `0x${state.p?.toString(16)}`}</p>
          <p style={{ margin: '0.5rem 0 0 0', color: state.status === 'error' ? '#ff6b6b' : state.status === 'assigned' ? '#4caf50' : '#4ecdc4', fontWeight: 'bold' }}>
            {state.message}
          </p>
        </div>
      </Html>
    </>
  );
}

export default function Lesson02_NullPtr() {
  const { state: appState } = useApp();
  const [state, setState] = useState<NullPtrState>({
    x: 42,
    p: null,
    isNullPtr: true,
    showArrow: false,
    arrowColor: "#00d4ff",
    blockingInput: false,
    status: 'null',
    message: appState.language === 'en' ? 'p is initialized to nullptr. It points to nothing.' : 'p está inicializado a nullptr. No apunta a nada.'
  });

  const [attemptedDereference, setAttemptedDereference] = useState(false);

  const attemptDereference = () => {
    if (state.isNullPtr) {
      setState(prev => ({ ...prev, status: 'error', message: appState.language === 'en' ? '🚨 UNDEFINED BEHAVIOR: Dereferencing nullptr! CRASH!' : '🚨 COMPORTAMIENTO INDEFINIDO: ¡Desreferenciando nullptr! ¡CRASH!', blockingInput: true }));
      setAttemptedDereference(true);
      setTimeout(() => {
        setState(prev => ({ ...prev, blockingInput: false, message: appState.language === 'en' ? 'Input unlocked. NEVER dereference nullptr!' : 'Input desbloqueado. ¡NUNCA desreferencies nullptr!' }));
      }, 2000);
    } else {
      setState(prev => ({ ...prev, status: 'safe', message: appState.language === 'en' ? `✅ *p = ${prev.x} - SAFE dereference because p points to x` : `✅ *p = ${prev.x} - Desreferencia SEGURA porque p apunta a x` }));
    }
  };

  const assignToX = () => {
    setState(prev => ({ ...prev, p: 0x7fff5fbff71c, isNullPtr: false, showArrow: true, status: 'assigned', message: appState.language === 'en' ? '✅ p = &x - p now validly points to x' : '✅ p = &x - Ahora p apunta a x de forma válida', arrowColor: "#4caf50" }));
    setTimeout(() => {
      setState(prev => ({ ...prev, status: 'safe', arrowColor: "#00d4ff", message: appState.language === 'en' ? 'p correctly points to x - dereferencing is safe' : 'p apunta correctamente a x - desreferenciar es seguro' }));
    }, 2000);
  };

  const resetToNull = () => {
    setState({ x: 42, p: null, isNullPtr: true, showArrow: false, arrowColor: "#00d4ff", blockingInput: false, status: 'null', message: appState.language === 'en' ? 'p is initialized to nullptr. It points to nothing.' : 'p está inicializado a nullptr. No apunta a nada.' });
    setAttemptedDereference(false);
  };

  const nullProblemCode = `// Functions overloaded for int and char*
void process(int value) { /* ... */ }
void process(char* ptr) { /* ... */ }

int main() {
  // The macro NULL is often just 0.
  // This calls process(int), not process(char*)!
  process(NULL); // Ambiguous or calls the wrong overload

  // nullptr has a specific pointer type (std::nullptr_t)
  // This correctly and unambiguously calls process(char*).
  process(nullptr); // Calls the pointer overload
}`;

  const safePatternCode = `#include <iostream>

int main() {
    int x = 42;
    int* p = nullptr; // Always initialize pointers. Use nullptr.

    // CRITICAL CHECK before dereferencing
    if (p != nullptr) {
        std::cout << "Value: " << *p << std::endl; // SAFE
    } else {
        std::cout << "p is a null pointer! Cannot dereference." << std::endl;
    }

    p = &x; // Assign a valid address

    // This check is still good practice
    if (p != nullptr) {
        std::cout << "Value via p: " << *p << std::endl; // SAFE
    }
    
    return 0;
}`;

  return (
    <LessonLayout
      title={appState.language === 'en' ? 'nullptr: The Type-Safe Null Pointer' : 'nullptr: El Puntero Nulo Tipo-Seguro'}
      subtitle={appState.language === 'en' ? 'Why `nullptr` is essential for safety and correctness' : 'Por qué `nullptr` es esencial para la seguridad y la corrección'}
      lessonNumber={2}
      difficulty="Beginner"
      estimatedTime={15}
    >
      <TheoryPanel>
        <Section>
          <SectionTitle>{appState.language === 'en' ? 'The Problem with `NULL`' : 'El Problema con `NULL`'}</SectionTitle>
          <p>
            {appState.language === 'en' ? 'Before C++11, `NULL` was used for null pointers. However, `NULL` is just a preprocessor macro, usually defined as `0`. This created a dangerous ambiguity because the compiler couldn\'t tell if you meant the integer `0` or a null pointer.' : 'Antes de C++11, se usaba `NULL` para punteros nulos. Sin embargo, `NULL` es solo una macro de preprocesador, usualmente definida como `0`. Esto creaba una ambigüedad peligrosa porque el compilador no podía distinguir si te referías al entero `0` o a un puntero nulo.'}
          </p>
          <CodeBlock language="cpp" title={appState.language === 'en' ? 'Overload Ambiguity with NULL' : 'Ambigüedad de Sobrecarga con NULL'}>
            {nullProblemCode}
          </CodeBlock>
        </Section>

        <Section>
          <SectionTitle>{appState.language === 'en' ? 'The `nullptr` Solution' : 'La Solución: `nullptr`'}</SectionTitle>
          <p>
            {appState.language === 'en' ? 'C++11 introduced `nullptr` to solve this. `nullptr` is a keyword with its own unique type, `std::nullptr_t`. This type is convertible to any pointer type, but NOT to integer types. This resolves the ambiguity and makes your code safer and more explicit.' : 'C++11 introdujo `nullptr` para resolver esto. `nullptr` es una palabra clave con su propio tipo único, `std::nullptr_t`. Este tipo es convertible a cualquier tipo de puntero, pero NO a tipos enteros. Esto resuelve la ambigüedad y hace tu código más seguro y explícito.'}
          </p>
          <WarningBox title={appState.language === 'en' ? 'The Golden Rule' : 'La Regla de Oro'}>
            {appState.language === 'en' ? 'In modern C++, always use `nullptr` instead of `NULL` or `0` to represent a null pointer.' : 'En C++ moderno, usa siempre `nullptr` en lugar de `NULL` o `0` para representar un puntero nulo.'}
          </WarningBox>
        </Section>

        <Section>
          <SectionTitle>{appState.language === 'en' ? 'Safe Usage Pattern' : 'Patrón de Uso Seguro'}</SectionTitle>
          <p>
            {appState.language === 'en' ? 'The most critical rule is to ALWAYS check if a pointer is `nullptr` before you try to dereference it with `*`.' : 'La regla más crítica es SIEMPRE comprobar si un puntero es `nullptr` antes de intentar desreferenciarlo con `*`.'}
          </p>
          <CodeBlock language="cpp" title={appState.language === 'en' ? 'Safe Dereference Check' : 'Comprobación Segura de Desreferencia'} copyable={true} showLineNumbers={true}>
            {safePatternCode}
          </CodeBlock>
        </Section>

        <Section>
          <SectionTitle>🎮 {appState.language === 'en' ? 'Interactive Experiment' : 'Experimento Interactivo'}</SectionTitle>
          <p>{appState.language === 'en' ? 'Test the concepts yourself. What happens when you try to use a null pointer?' : 'Prueba los conceptos tú mismo. ¿Qué pasa cuando intentas usar un puntero nulo?'}</p>
          <InteractiveSection>
            <ButtonGroup orientation="horizontal" spacing={3}>
              <Button onClick={attemptDereference} variant="danger" disabled={state.blockingInput}>
                {state.isNullPtr ? (appState.language === 'en' ? '💀 Try *p' : '💀 Intentar *p') : (appState.language === 'en' ? '✅ Dereference *p' : '✅ Desreferenciar *p')}
              </Button>
              <Button onClick={assignToX} variant="success" disabled={!state.isNullPtr}>
                p = &x
              </Button>
              <Button onClick={resetToNull}>{appState.language === 'en' ? 'Reset' : 'Reiniciar'}</Button>
            </ButtonGroup>
          </InteractiveSection>
          {attemptedDereference && state.isNullPtr && (
            <WarningBox title={appState.language === 'en' ? 'Simulated Crash!' : '¡Crash Simulado!'}>
              {appState.language === 'en' ? 'Dereferencing a nullptr results in Undefined Behavior. In a real program, this would likely cause a crash (e.g., Segmentation Fault).' : 'Desreferenciar un nullptr resulta en Comportamiento Indefinido. En un programa real, esto probablemente causaría un crash (p. ej., Segmentation Fault).'}
            </WarningBox>
          )}
          {state.status === 'assigned' && (
            <SuccessBox>
              {appState.language === 'en' ? 'SAFE TRANSITION: The pointer now holds a valid address. Dereferencing is safe.' : 'TRANSICIÓN SEGURA: El puntero ahora contiene una dirección válida. La desreferencia es segura.'}
            </SuccessBox>
          )}
        </Section>
      </TheoryPanel>
      
      <VisualizationPanel>
        <StatusDisplay>
          <div>🎯 {appState.language === 'en' ? 'Task 2: nullptr Safety' : 'Tarea 2: Seguridad con nullptr'}</div>
          <div>🔗 {appState.language === 'en' ? `Status: ${state.status}` : `Estado: ${state.status}`}</div>
          <div>🛡️ {appState.language === 'en' ? `Input Blocked: ${state.blockingInput ? 'YES' : 'NO'}` : `Input Bloqueado: ${state.blockingInput ? 'SÍ' : 'NO'}`}</div>
        </StatusDisplay>
        <SceneCanvas
          label={{ en: 'A pointer that may be null', es: 'Un puntero que puede ser nulo' }}
          description={{
            en: 'The variable x and the pointer p. When p holds an address, an arrow goes from it to x; when it holds nullptr, an empty set sign takes the place of the arrow.',
            es: 'La variable x y el puntero p. Si p guarda una dirección, una flecha va de p a x; si vale nullptr, el signo de conjunto vacío ocupa el lugar de la flecha.',
          }}
          camera={{ position: [0, 5, 8], fov: 45 }}
        >
          <Lesson02Scene state={state} />
          <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} minDistance={3} maxDistance={15} />
        </SceneCanvas>
      </VisualizationPanel>
    </LessonLayout>
  );
}
