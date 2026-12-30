/**
 * jsdom has no WebGL, so a <Canvas> never draws its content there. These tests mount each scene in three.js
 * with a renderer that paints nothing, and look at the objects it leaves.
 */
import React, { useEffect } from 'react';
import * as THREE from 'three';
import { act, render, screen } from '@testing-library/react';
import { createRoot, extend, ReconcilerRoot } from '@react-three/fiber';
import { AppProvider, useApp } from '../../context/AppContext';
import { ThemeProvider } from '../../context/ThemeContext';
import { ConstPointer3D } from '../ConstPointer3D';
import EducationalPointerScene from '../EducationalPointerScene';
import { FunctionPointer3D } from '../FunctionPointer3D';
import { RAIILifecycleDemo } from '../MemoryLifecycleVisualizer';
import { MemoryScene } from '../MemoryVisualizer3D';
import { PointerArithmetic3D } from '../PointerArithmetic3D';
import {
  MemoryLeakVisualization,
  OwnershipTransferDemo,
  SmartPointerComparisonScene,
} from '../SmartPointerVisualizations';
import { get3DTranslation, getEducationalContent, getTopicByDifficulty, LEARNING_PATH } from '../index';

// The real Text downloads a font, and Html and OrbitControls need a page on screen
vi.mock('@react-three/drei', () => {
  const Shape = ({ children }: { children?: React.ReactNode }) => <mesh>{children}</mesh>;
  return {
    Text: ({ children }: { children: React.ReactNode }) => <group name={[children].flat().join('')} />,
    Html: () => null,
    OrbitControls: () => null,
    Line: () => <group />,
    Box: Shape,
    Cylinder: Shape,
    Octahedron: Shape,
    RoundedBox: Shape,
    Sphere: Shape,
    Torus: Shape,
  };
});

extend(THREE);

const renderer = { render() {}, setSize() {}, setPixelRatio() {}, shadowMap: {}, xr: { addEventListener() {} } };
let root: ReconcilerRoot<HTMLCanvasElement> | undefined;

async function draw(content: React.ReactElement): Promise<THREE.Scene> {
  root = createRoot(document.createElement('canvas')).configure({
    gl: renderer as unknown as THREE.WebGLRenderer,
    frameloop: 'never',
    size: { width: 800, height: 600, top: 0, left: 0 },
  });
  const store = await act(async () =>
    root!.render(
      <ThemeProvider>
        <AppProvider>{content}</AppProvider>
      </ThemeProvider>,
    ),
  );
  return store.getState().scene;
}

afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
});

describe('scenes', () => {
  test('fiber builds them with the same three.js that this file imports', async () => {
    expect(await draw(<mesh />)).toBeInstanceOf(THREE.Scene);
  });

  test.each([
    ['memory', <MemoryScene />, ['STACK', 'int x = 42', 'HEAP', 'new int[5]', 'GLOBAL', 'static var']],
    ['ownership transfer', <OwnershipTransferDemo />, ['unique_ptr<T>', 'VÁLIDO', 'NULO']],
    ['pointer arithmetic', <PointerArithmetic3D arraySize={6} />, ['[0]', '[5]', 'Valid Array Bounds']],
    ['const', <ConstPointer3D />, ['data', 'ptr']],
    ['function pointer', <FunctionPointer3D />, ['add()', 'multiply()', 'greet()', 'operation']],
    ['RAII', <RAIILifecycleDemo />, ['RAII Object', 'CALL STACK', 'Resource']],
  ])('%s draws its labels', async (_name, content, labels) => {
    const scene = await draw(content);
    expect(labels.filter((label) => !scene.getObjectByName(label))).toEqual([]);
  });

  test('the memory leak draws its blocks', async () => {
    const scene = await draw(<MemoryLeakVisualization />);
    expect(scene.getObjectsByProperty('type', 'Mesh').length).toBeGreaterThan(1);
  });

  test('the comparison draws only the smart pointers it is asked for', async () => {
    const scene = await draw(<SmartPointerComparisonScene showUnique showShared={false} showWeak={false} />);
    expect(scene.getObjectByName('unique_ptr<T>')).toBeDefined();
    expect(scene.getObjectByName('shared_ptr<T>')).toBeUndefined();
    expect(scene.getObjectByName('weak_ptr<T>')).toBeUndefined();
  });

  test('every position of an array without elements is out of bounds', async () => {
    const scene = await draw(<PointerArithmetic3D arraySize={0} initialPointerIndex={-1} />);
    expect(scene.getObjectByName('[0]')).toBeDefined();
    expect(scene.getObjectByName('⚠ OUT OF BOUNDS')).toBeDefined();
    expect(scene.getObjectByName('10')).toBeUndefined();
  });
});

describe('scene of a lesson', () => {
  function Scene({ topic, language }: { topic: 'basic' | 'smart' | 'arithmetic' | 'const'; language: 'en' | 'es' }) {
    const { dispatch } = useApp();
    useEffect(() => dispatch({ type: 'CHANGE_LANGUAGE', payload: language }), [dispatch, language]);
    return <EducationalPointerScene topic={topic} />;
  }

  test.each([
    ['basic', 'Basic Pointers', 'Punteros Básicos'],
    ['smart', 'Smart Pointers', 'Punteros Inteligentes'],
    ['arithmetic', 'Pointer Arithmetic', 'Aritmética de Punteros'],
    ['const', 'Const Correctness', 'Const Correctness'],
  ] as const)('%s has its title in both languages', (topic, english, spanish) => {
    const { rerender } = render(<Scene topic={topic} language="en" />, { wrapper: AppProvider });
    expect(screen.getByRole('heading')).toHaveTextContent(english);
    rerender(<Scene topic={topic} language="es" />);
    expect(screen.getByRole('heading')).toHaveTextContent(spanish);
  });
});

describe('texts and topics', () => {
  test('a label is translated into Spanish', () => {
    expect(get3DTranslation('pointerStates.valid', 'VALID')).toBe('VÁLIDO');
  });

  test('a label without a translation keeps the text it was given', () => {
    expect(get3DTranslation('nonexistent.key', 'DEFAULT')).toBe('DEFAULT');
  });

  test('a topic has its title and its description in Spanish', () => {
    expect(getEducationalContent('basicPointers')).toMatchObject({
      title: 'Punteros Básicos',
      description: 'Fundamentos de punteros en C++',
    });
  });

  test.each(['beginner', 'intermediate', 'advanced', 'expert'] as const)('there are topics for %s', (difficulty) => {
    const topics = getTopicByDifficulty(difficulty);
    expect(topics.length).toBeGreaterThan(0);
    expect(topics.filter((topic) => topic.difficulty !== difficulty)).toEqual([]);
  });

  test('each level of the learning path includes the topics of the one before', () => {
    const { BEGINNER, INTERMEDIATE, ADVANCED, EXPERT } = LEARNING_PATH;
    expect(INTERMEDIATE).toEqual(expect.arrayContaining([...BEGINNER]));
    expect(ADVANCED).toEqual(expect.arrayContaining([...INTERMEDIATE]));
    expect(EXPERT).toEqual(expect.arrayContaining([...ADVANCED]));
  });
});
