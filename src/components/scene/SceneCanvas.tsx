import {
  forwardRef,
  memo,
  Suspense,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type WheelEvent,
} from 'react';
import { Canvas, useFrame, useThree, type CanvasProps } from '@react-three/fiber';
import styled from 'styled-components';
import { ArrowHelper, type Object3D, type Texture } from 'three';
import { useAccessibility } from '../../accessibility/AccessibilityManager';
import { useApp } from '../../context/AppContext';
import ErrorBoundary from '../ErrorBoundary';
import SceneNotice from './SceneNotice';
import './sceneFont';

/** A text in the two languages of the application, or one that is the same in both. */
type SceneText = string | { en: string; es: string };

export interface SceneCanvasProps extends CanvasProps {
  /** The name of the scene, for whoever cannot see it. */
  label: SceneText;
  /** What the scene shows, in a sentence or two. */
  description?: SceneText;
}

const Frame = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 320px;
  max-height: 600px;
  overflow: hidden;

  /* Half the window when the container sets no height. A canvas on its own would take 150 pixels */
  contain: size;
  contain-intrinsic-height: 50vh;

  /* The controls of a camera keep every movement of a finger. The vertical one is for the page */
  > div[style*='touch-action: none'] {
    touch-action: pan-y !important;
  }
`;

/** The controls of a camera would zoom with every turn of the wheel, and the page would not move. */
function leaveTheWheelToThePage(event: WheelEvent) {
  // A pinch on a touchpad also comes with ctrlKey
  if (!event.ctrlKey && !event.metaKey) event.stopPropagation();
}

/** Only the 3D texts have it: what they draw, which is null until their letters are ready. */
type SceneObject = Object3D & { textRenderInfo?: { sdfTexture: Texture } | null };

/** Milliseconds that a still scene has to show a change. Lesson 3 takes two seconds to make a variable vanish. */
const SETTLING = 2500;

/**
 * Keeps a scene still. It is drawn when the lesson or its size change, or when somebody touches it, and always with the
 * clock at zero, so that everything comes out in the same place. After that it rests. Otherwise lessons 98 to 105, 108
 * and 109, which change their figures with a timer, would be drawn for ever.
 */
function Stillness({ scene: content }: { scene: ReactNode }) {
  const get = useThree((state) => state.get);
  const size = useThree((state) => state.size);

  useFrame(({ clock }) => {
    // Every time, because fiber starts it again when the scene leaves its rest
    clock.stop();
    clock.elapsedTime = 0;
  }, -1); // Before the animations of the scene

  useEffect(() => {
    const { gl, scene, setFrameloop } = get();
    const frame = gl.domElement.parentElement!;
    let timer: number;
    const rest = () => {
      let unfinished = false;
      scene.traverse((object: SceneObject) => {
        if (object.textRenderInfo === null) unfinished = true;
      });
      if (unfinished) timer = window.setTimeout(rest, SETTLING);
      else setFrameloop('never');
    };
    const draw = () => {
      if (get().frameloop === 'never') setFrameloop('demand');
      window.clearTimeout(timer);
      timer = window.setTimeout(rest, SETTLING);
    };

    draw();
    const touches = ['pointerdown', 'pointermove', 'pointerup', 'wheel'];
    touches.forEach((touch) => frame.addEventListener(touch, draw));
    return () => {
      window.clearTimeout(timer);
      touches.forEach((touch) => frame.removeEventListener(touch, draw));
    };
  }, [get, size, content]);
  return null;
}

/**
 * Each renderer leaves a listener in what it draws, to free its copy. Two things outlive the scene and would keep it, with
 * its canvas and the page around it: the texture with the letters of all the 3D texts, and the two geometries that three.js
 * shares among all its arrows. To dispose them takes the listener away. The next scene uploads them again.
 */
function ReleaseOnLeaving() {
  const scene = useThree((state) => state.scene);
  useLayoutEffect(
    () => () => {
      scene.traverse((object: SceneObject) => object.textRenderInfo?.sdfTexture.dispose());
      // Any arrow gives them, and the ones of the scene may have gone before
      const { line, cone } = new ArrowHelper();
      line.geometry.dispose();
      cone.geometry.dispose();
    },
    [scene],
  );
  return null;
}

type SceneProps = CanvasProps & {
  label: string;
  description: string | undefined;
  still: boolean;
};

const Scene = memo(
  forwardRef<HTMLCanvasElement, SceneProps>(function Scene(
    { label, description, still, frameloop = 'always', style, children, ...props },
    ref,
  ) {
    const frame = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const [inView, setInView] = useState(!('IntersectionObserver' in window));
    const descriptionId = useId();

    useEffect(() => {
      if (!frame.current || !('IntersectionObserver' in window)) return undefined;
      const observer = new IntersectionObserver((entries) =>
        entries.forEach((entry) => setInView(entry.isIntersecting)),
      );
      observer.observe(frame.current);
      return () => observer.disconnect();
    }, []);

    useImperativeHandle(ref, () => canvas.current!, []);
    useLayoutEffect(() => {
      const element = canvas.current;
      element?.setAttribute('role', 'img');
      element?.setAttribute('aria-label', label);
      if (description) element?.setAttribute('aria-describedby', descriptionId);
      else element?.removeAttribute('aria-describedby');
    }, [label, description, descriptionId]);

    const wanted = still && frameloop === 'always' ? 'demand' : frameloop;
    const pace = inView ? wanted : 'never';
    return (
      <Frame ref={frame} onWheelCapture={leaveTheWheelToThePage}>
        <ErrorBoundary fallback={<SceneNotice label={label} description={description} />}>
          <Canvas
            {...props}
            ref={canvas}
            frameloop={pace}
            style={{ position: 'absolute', inset: 0, ...style }}
          >
            <ReleaseOnLeaving />
            {/* Without it, fiber passes the wait for the font to the page, and React hides the lesson */}
            <Suspense fallback={null}>
              {children}
              {still && pace === 'demand' && <Stillness scene={children} />}
            </Suspense>
          </Canvas>
          {description && (
            <span id={descriptionId} className="sr-only">
              {description}
            </span>
          )}
        </ErrorBoundary>
      </Frame>
    );
  }),
);

/**
 * The canvas of every 3D scene: it takes the same properties as the one of fiber, and a name. docs/escenas-3d.md explains
 * what it takes care of and how to write a scene.
 */
export default forwardRef<HTMLCanvasElement, SceneCanvasProps>(function SceneCanvas(
  { label, description, ...props },
  ref,
) {
  const { language } = useApp().state;
  const { shouldReduceMotion } = useAccessibility();
  const inLanguage = (text: SceneText) => (typeof text === 'string' ? text : text[language]);

  // The provider of accessibility renders this again with any change in the page. The scene only does with its own
  return (
    <Scene
      {...props}
      ref={ref}
      label={inLanguage(label)}
      description={description && inLanguage(description)}
      still={shouldReduceMotion}
    />
  );
});
