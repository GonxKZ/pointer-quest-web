import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import { useFrame } from '@react-three/fiber';
import SceneCanvas from '../components/scene/SceneCanvas';
import { OrbitControls, Text } from '@react-three/drei';
import { THREE } from '../utils/three';
import {
  LessonLayout,
  TheoryPanel,
  VisualizationPanel,
  Section,
  SectionTitle,
  CodeBlock,
  InteractiveSection,
  StatusDisplay,
  ButtonGroup,
  Container,
  Title,
  Description,
  CanvasContainer,
  QuizContainer,
  ScoreDisplay,
  ComparisonTable,
  theme
} from '../design-system';



interface Lesson40Props {
  onComplete: (score: number) => void;
  isCompleted: boolean;
}













const QuestionButton = styled.button<{ selected: boolean; correct?: boolean; incorrect?: boolean }>`
  display: block;
  width: 100%;
  padding: 15px;
  margin: 10px 0;
  background: ${props => 
    props.correct ? '#4caf50' : 
    props.incorrect ? '#f44336' : 
    props.selected ? '#4a9eff' : 'rgba(255, 255, 255, 0.1)'};
  border: 2px solid ${props => 
    props.correct ? '#4caf50' : 
    props.incorrect ? '#f44336' : 
    props.selected ? '#4a9eff' : 'transparent'};
  border-radius: 8px;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: left;
  
  &:hover {
    background: ${props => !props.correct && !props.incorrect ? '#4a9eff' : (
      props.correct ? '#4caf50' : 
      props.incorrect ? '#f44336' : 
      props.selected ? '#4a9eff' : 'rgba(255, 255, 255, 0.1)'
    )};
    transform: translateX(5px);
  }
`;





interface DeleterVisualizationProps {
  deleterType: string;
  size: number;
  color: string;
  position: [number, number, number];
  hasState: boolean;
  stateless: boolean;
}

function DeleterVisualization({ deleterType, size, color, position, hasState, stateless }: DeleterVisualizationProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.5;
      if (hasState) {
        const scale = 1 + Math.sin(state.clock.getElapsedTime() * 2) * 0.1;
        meshRef.current.scale.setScalar(scale);
      }
    }
  });

  const sizeScale = size / 8; // Normalize size for visualization

  return (
    <group position={position}>
      {/* Main container */}
      <mesh ref={meshRef}>
        <boxGeometry args={[2, sizeScale, 0.5]} />
        <meshStandardMaterial 
          color={color} 
          emissive={hasState ? color : '#000000'}
          emissiveIntensity={hasState ? 0.2 : 0}
          transparent
          opacity={0.8}
        />
      </mesh>

      {/* Size indicator */}
      <Text
        position={[0, sizeScale/2 + 0.5, 0.3]}
        fontSize={0.3}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {deleterType}
      </Text>

      <Text
        position={[0, -sizeScale/2 - 0.5, 0.3]}
        fontSize={0.25}
        color="#ffeb3b"
        anchorX="center"
        anchorY="middle"
      >
        {size} bytes
      </Text>

      {/* State indicator */}
      {hasState && (
        <mesh position={[1.2, 0, 0.3]}>
          <sphereGeometry args={[0.2]} />
          <meshStandardMaterial color="#ff9800" emissive="#ff9800" emissiveIntensity={0.5} />
        </mesh>
      )}

      {/* Stateless optimization */}
      {stateless && (
        <Text
          position={[0, -sizeScale/2 - 1, 0.3]}
          fontSize={0.2}
          color="#4caf50"
          anchorX="center"
          anchorY="middle"
        >
          EBO Optimized
        </Text>
      )}
    </group>
  );
}

function DeleterComparison() {
  const deleterTypes = [
    { type: 'Default delete', size: 8, color: '#4caf50', pos: [-6, 0, 0] as [number, number, number], hasState: false, stateless: true },
    { type: 'Function pointer', size: 16, color: '#ff9800', pos: [-3, 0, 0] as [number, number, number], hasState: true, stateless: false },
    { type: 'Lambda (no capture)', size: 8, color: '#4caf50', pos: [0, 0, 0] as [number, number, number], hasState: false, stateless: true },
    { type: 'Lambda (capture)', size: 24, color: '#f44336', pos: [3, 0, 0] as [number, number, number], hasState: true, stateless: false },
    { type: 'Custom class', size: 32, color: '#9c27b0', pos: [6, 0, 0] as [number, number, number], hasState: true, stateless: false }
  ];

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={0.8} />
      <pointLight position={[-10, -10, -10]} intensity={0.4} color="#4a9eff" />
      
      {deleterTypes.map((deleter, index) => (
        <DeleterVisualization
          key={index}
          deleterType={deleter.type}
          size={deleter.size}
          color={deleter.color}
          position={deleter.pos as [number, number, number]}
          hasState={deleter.hasState}
          stateless={deleter.stateless}
        />
      ))}

      <Text
        position={[0, -3, 0]}
        fontSize={0.4}
        color="#4a9eff"
        anchorX="center"
        anchorY="middle"
        maxWidth={20}
        textAlign="center"
      >
        Comparación de Tamaños: unique_ptr con Diferentes Deleters
      </Text>

      <Text
        position={[0, -4, 0]}
        fontSize={0.3}
        color="#ffeb3b"
        anchorX="center"
        anchorY="middle"
        maxWidth={16}
        textAlign="center"
      >
        EBO (Empty Base Optimization) elimina el overhead cuando el deleter no tiene estado
      </Text>
      
      <OrbitControls enableZoom={true} enablePan={true} enableRotate={true} />
    </>
  );
}

export default function Lesson40_DeleterState({ onComplete, isCompleted }: Lesson40Props) {
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  const questions = [
    {
      question: "¿Qué es Empty Base Optimization (EBO) en unique_ptr?",
      options: [
        "Una optimización que elimina el puntero cuando es nullptr",
        "Una técnica para reducir el tamaño cuando el deleter no tiene estado",
        "Un mecanismo para mejorar el rendimiento de destrucción",
        "Una forma de combinar múltiples unique_ptr en uno"
      ],
      correct: 1
    },
    {
      question: "¿Cuánto ocupa unique_ptr<int> con default delete?",
      options: [
        "4 bytes (solo el puntero)",
        "8 bytes (puntero + deleter)",
        "8 bytes (EBO elimina el deleter)",
        "16 bytes (puntero + reference count)"
      ],
      correct: 2
    },
    {
      question: "¿Qué deleter causa mayor overhead de memoria?",
      options: [
        "std::default_delete<T>",
        "Lambda sin capturas",
        "Lambda con capturas de variables locales",
        "Function pointer simple"
      ],
      correct: 2
    },
    {
      question: "¿Por qué function pointer impacta el tamaño?",
      options: [
        "Porque siempre requiere heap allocation",
        "Porque necesita almacenar la dirección de la función",
        "Porque no puede usar EBO al tener estado",
        "Las opciones B y C son correctas"
      ],
      correct: 3
    },
    {
      question: "¿Cuál es la mejor práctica para deleters?",
      options: [
        "Siempre usar std::default_delete",
        "Preferir lambdas sin capturas cuando sea posible",
        "Usar function pointers para mejor rendimiento",
        "Crear clases custom para todos los casos"
      ],
      correct: 1
    }
  ];

  const handleAnswerSelect = (questionIndex: number, answerIndex: number) => {
    if (showResults) return;
    
    const newAnswers = [...selectedAnswers];
    newAnswers[questionIndex] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const calculateScore = () => {
    const correctAnswers = selectedAnswers.filter((answer, index) => 
      answer === questions?.[index]?.correct
    ).length;
    return (correctAnswers / questions.length) * 100;
  };

  const handleShowResults = () => {
    const finalScore = calculateScore();
    setScore(finalScore);
    setShowResults(true);
    if (!isCompleted) {
      onComplete(finalScore);
    }
  };

  return (
    <Container>
      <Title>📏 Lección 40: Impacto del Deleter en unique_ptr</Title>
      
      <Description>
        <SectionTitle>🎯 Objetivo</SectionTitle>
<p>
          El tipo de deleter que uses en unique_ptr puede impactar significativamente su tamaño 
          en memoria. Esta lección explora cómo Empty Base Optimization (EBO) y el estado del 
          deleter afectan el footprint de memory de unique_ptr.
        </p>

        <SectionTitle>📐 El Tamaño Importa: unique_ptr No Siempre Ocupa 8 Bytes</SectionTitle>
        <CodeBlock>
          {`// Comparación de tamaños de unique_ptr
#include <memory>
#include <iostream>
#include <functional>

struct MyClass { int data; };

void analyze_sizes() {
    // 1. Default deleter - EBO aplicado
    std::unique_ptr<MyClass> ptr1;
    std::cout << "Default: " << sizeof(ptr1) << " bytes\\n"; // 8 bytes ✅

    // 2. Lambda sin capturas - EBO aplicado
    auto lambda_deleter = [](MyClass* p) { delete p; };
    std::unique_ptr<MyClass, decltype(lambda_deleter)> ptr2;
    std::cout << "Lambda (no capture): " << sizeof(ptr2) << " bytes\\n"; // 8 bytes ✅

    // 3. Function pointer - NO EBO
    void (*func_deleter)(MyClass*) = [](MyClass* p) { delete p; };
    std::unique_ptr<MyClass, void(*)(MyClass*)> ptr3;
    std::cout << "Function pointer: " << sizeof(ptr3) << " bytes\\n"; // 16 bytes ⚠️

    // 4. Lambda CON capturas - NO EBO
    int counter = 0;
    auto capturing_lambda = [&counter](MyClass* p) { 
        ++counter; delete p; 
    };
    std::unique_ptr<MyClass, decltype(capturing_lambda)> ptr4;
    std::cout << "Lambda (capture): " << sizeof(ptr4) << " bytes\\n"; // 16+ bytes ⚠️
}`}
        </CodeBlock>

        <SectionTitle>🧠 Empty Base Optimization (EBO) Explicado</SectionTitle>
        <p>
          EBO permite que unique_ptr "fusione" el deleter con el puntero cuando el deleter 
          no tiene estado (stateless), eliminando el overhead de memoria adicional.
        </p>

        <CodeBlock>
          {`// Implementación simplificada de unique_ptr con EBO
template<typename T, typename Deleter>
class unique_ptr : private Deleter {  // ← Herencia para EBO
    T* ptr_;

public:
    void reset(T* p = nullptr) {
        if (ptr_) {
            // Accede al deleter via herencia (sin overhead de memoria)
            static_cast<Deleter&>(*this)(ptr_);
        }
        ptr_ = p;
    }
};

// Cuando Deleter es stateless (empty class):
// sizeof(unique_ptr) = sizeof(T*) = 8 bytes
// ¡El deleter no agrega overhead!`}
        </CodeBlock>
      </Description>

      <CanvasContainer>
        <SceneCanvas
          label={{ en: 'The size of a unique_ptr with each deleter', es: 'El tamaño de un unique_ptr con cada deleter' }}
          description={{
            en: 'One block for each kind of deleter, taller the more bytes the unique_ptr takes up. A deleter with no state adds nothing.',
            es: 'Un bloque por cada tipo de deleter, más alto cuantos más bytes ocupa el unique_ptr. Un deleter sin estado no añade nada.',
          }}
          camera={{ position: [0, 0, 12], fov: 60 }}
        >
          <DeleterComparison />
        </SceneCanvas>
      </CanvasContainer>

      <Description>
        <SectionTitle>📊 Comparación Detallada de Deleters</SectionTitle>
        <ComparisonTable>
          <thead>
            <tr>
              <th>Tipo de Deleter</th>
              <th>Tamaño</th>
              <th>EBO</th>
              <th>Performance</th>
              <th>Casos de Uso</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>std::default_delete&lt;T&gt;</td>
              <td>8 bytes</td>
              <td>✅ Sí</td>
              <td>⚡ Óptimo</td>
              <td>Destrucción estándar con delete</td>
            </tr>
            <tr>
              <td>Lambda sin capturas</td>
              <td>8 bytes</td>
              <td>✅ Sí</td>
              <td>⚡ Óptimo</td>
              <td>Lógica custom sin estado</td>
            </tr>
            <tr>
              <td>Function pointer</td>
              <td>16 bytes</td>
              <td>❌ No</td>
              <td>🟡 Bueno</td>
              <td>Funciones globales/estáticas</td>
            </tr>
            <tr>
              <td>Lambda con capturas</td>
              <td>16+ bytes</td>
              <td>❌ No</td>
              <td>🟡 Variable</td>
              <td>Cuando necesitas estado externo</td>
            </tr>
            <tr>
              <td>std::function&lt;void(T*)&gt;</td>
              <td>32+ bytes</td>
              <td>❌ No</td>
              <td>🔴 Lento</td>
              <td>Type erasure, evitar en unique_ptr</td>
            </tr>
          </tbody>
        </ComparisonTable>

        <SectionTitle>🎯 Mejores Prácticas</SectionTitle>
        
        <h5>✅ Optimal: Stateless Deleters</h5>
        <CodeBlock>
          {`// ✅ RECOMENDADO: Lambda sin capturas
auto file_deleter = [](FILE* f) { 
    if (f) fclose(f); 
};
using FilePtr = std::unique_ptr<FILE, decltype(file_deleter)>;

// ✅ RECOMENDADO: Clase custom stateless
struct FileDeleter {
    void operator()(FILE* f) const { 
        if (f) fclose(f); 
    }
};
using FilePtr2 = std::unique_ptr<FILE, FileDeleter>; // EBO aplicado`}
        </CodeBlock>

        <h5>⚠️ Cuidado: Deleters con Estado</h5>
        <CodeBlock>
          {`// ⚠️ CUIDADO: Lambda con capturas agrega overhead
std::string log_prefix = "[CLEANUP]";
auto logging_deleter = [log_prefix](MyClass* p) {
    std::cout << log_prefix << " Deleting object\\n";
    delete p;
};
// sizeof(unique_ptr) ≈ 8 + sizeof(std::string) = 32+ bytes

// ✅ MEJOR: Pasar info como parámetro de template
template<const char* LogPrefix>
struct LoggingDeleter {
    void operator()(MyClass* p) const {
        std::cout << LogPrefix << " Deleting object\\n";
        delete p;
    }
};
// sizeof(unique_ptr) = 8 bytes (EBO funciona)`}
        </CodeBlock>

        <SectionTitle>🔬 Medición en Tiempo de Compilación</SectionTitle>
        <CodeBlock>
          {`// Utilidad para verificar tamaños en compile-time
template<typename T, size_t Expected>
constexpr bool check_size() {
    static_assert(sizeof(T) == Expected, 
        "Unexpected size - deleter overhead detected!");
    return true;
}

// Verificación automática
static_assert(check_size<std::unique_ptr<int>, 8>());
static_assert(check_size<FilePtr, 8>());  // Debe pasar con EBO`}
        </CodeBlock>
      </Description>

      <QuizContainer>
        <SectionTitle>🧠 Evaluación de Conocimientos</SectionTitle>
        {questions.map((q, qIndex) => (
          <div key={qIndex} style={{ marginBottom: '20px' }}>
            <SectionTitle>{q.question}</SectionTitle>
            {q.options.map((option, oIndex) => (
              <QuestionButton
                key={oIndex}
                selected={selectedAnswers[qIndex] === oIndex}
                correct={showResults && oIndex === q.correct}
                incorrect={showResults && selectedAnswers[qIndex] === oIndex && oIndex !== q.correct}
                onClick={() => handleAnswerSelect(qIndex, oIndex)}
              >
                {option}
              </QuestionButton>
            ))}
          </div>
        ))}
        
        {selectedAnswers.length === questions.length && !showResults && (
          <button 
            onClick={handleShowResults}
            style={{
              padding: '15px 30px',
              background: '#4caf50',
              border: 'none',
              borderRadius: '5px',
              color: 'white',
              cursor: 'pointer',
              fontSize: '1rem',
              marginTop: '20px'
            }}
          >
            Ver Resultados
          </button>
        )}
        
        {showResults && (
          <ScoreDisplay>
            <SectionTitle>📊 Resultado Final</SectionTitle>
            <p>Has obtenido {score.toFixed(1)}% de aciertos</p>
            <p>
              {score >= 80 ? '🎉 ¡Excelente! Dominas EBO y optimización de unique_ptr' :
               score >= 60 ? '👍 Bien, pero revisa los conceptos de EBO y tamaños' :
               '📚 Necesitas repasar las optimizaciones de memoria en unique_ptr'}
            </p>
          </ScoreDisplay>
        )}
      </QuizContainer>
    </Container>
  );
}