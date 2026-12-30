"""Turn each protection of SceneCanvas into a switch: window.mutant names the one that a run leaves out."""
from pathlib import Path


def swap(file, pairs):
    path = Path(file)
    text = path.read_text(encoding="utf8")
    for old, new in pairs:
        assert text.count(old) == 1, (file, text.count(old), old)
        text = text.replace(old, new)
    path.write_text(text, encoding="utf8")


swap("src/components/scene/SceneCanvas.tsx", [
    ("/** A text in the two languages", "const off = (name: string) => (window as unknown as { mutant?: string }).mutant === name;\n\n/** A text in the two languages"),
    ("  if (!event.ctrlKey && !event.metaKey) event.stopPropagation();", "  if (!off('wheel') && !event.ctrlKey && !event.metaKey) event.stopPropagation();"),
    ("  > div[style*='touch-action: none'] {\n    touch-action: pan-y !important;\n  }", "  ${() => (off('finger') ? '' : \"> div[style*='touch-action: none'] { touch-action: pan-y !important; }\")}"),
    ("  min-height: 320px;\n", "  min-height: ${() => (off('height') ? '0' : '320px')};\n"),
    ("  contain-intrinsic-height: 50vh;", "  contain-intrinsic-height: ${() => (off('height') ? '150px' : '50vh')};"),
    ("    clock.stop();\n    clock.elapsedTime = 0;", "    if (off('clock') || off('fix-clock')) return;\n    clock.stop();\n    clock.elapsedTime = 0;"),
    ("  useEffect(() => {\n    const { gl, scene, setFrameloop } = get();", """  useLayoutEffect(() => {
    if (!off('fix-clock')) return undefined;
    // Fiber asks the clock before each frame
    const { clock } = get();
    clock.getDelta = () => 0;
    clock.elapsedTime = 0;
    return () => {
      delete (clock as { getDelta?: () => number }).getDelta;
    };
  }, [get]);

  useEffect(() => {
    const { gl, scene, setFrameloop } = get();"""),
    ("    touches.forEach((touch) => frame.addEventListener(touch, draw));", """    touches.forEach((touch) => frame.addEventListener(touch, draw));
    const drag = ({ buttons }: PointerEvent) => {
      if (buttons && off('fix-drag')) draw();
    };
    document.addEventListener('pointermove', drag);"""),
    ("      touches.forEach((touch) => frame.removeEventListener(touch, draw));", "      touches.forEach((touch) => frame.removeEventListener(touch, draw));\n      document.removeEventListener('pointermove', drag);"),
    ("      if (unfinished) timer", "      if (unfinished && !off('unfinished')) timer"),
    ("    const touches = ['pointerdown', 'pointermove', 'pointerup', 'wheel'];", "    const touches = off('wake-touch') ? [] : ['pointerdown', 'pointermove', 'pointerup', 'wheel'];"),
    ("  }, [get, size, content]);", "    // eslint-disable-next-line react-hooks/exhaustive-deps\n  }, [get, off('wake-change') ? null : size, off('wake-change') ? null : content]);"),
    ("      scene.traverse((object: SceneObject) => object.textRenderInfo?.sdfTexture.dispose());", "      if (!off('letters')) scene.traverse((object: SceneObject) => object.textRenderInfo?.sdfTexture.dispose());"),
    ("      line.geometry.dispose();\n      cone.geometry.dispose();", "      if (off('arrows')) return;\n      line.geometry.dispose();\n      cone.geometry.dispose();"),
    ("    const pace = inView ? wanted : 'never';", "    const pace = inView || off('view') ? wanted : 'never';\n    const Wait = (off('suspense') ? 'group' : Suspense) as typeof Suspense;"),
    ("            <Suspense fallback={null}>", "            <Wait fallback={null}>"),
    ("            </Suspense>", "            </Wait>"),
    ("      still={shouldReduceMotion}", "      still={shouldReduceMotion && !off('still')}"),
])
swap("src/components/scene/sceneFont.ts", [
    ("export const drawable = (typed: string) => typed.replace(/[^ -~\\u00a0-\\u0148]/gu, '□');",
     "export const drawable = (typed: string) =>\n  (window as unknown as { mutant?: string }).mutant === 'drawable' ? typed : typed.replace(/[^ -~\\u00a0-\\u0148]/gu, '□');"),
])
for lesson in ("Lesson100_AdvancedPointerPatterns", "Lesson110_EnterpriseSystemDesign"):
    path = next(Path("src/lessons").glob(f"{lesson[:9]}_*.tsx"))
    line = "import LessonStyles from '../components/scene/LessonStyles';\n"
    text = path.read_text(encoding="utf8")
    imports = text.rindex("\nimport ")
    end = text.index(";\n", imports) + 2
    text = text[:end] + ("const StyledBox = ((window as unknown as { mutant?: string }).mutant === 'no-styles' ? 'div' : LessonStyles) as typeof LessonStyles;\n") + text[end:]
    assert text.count("<LessonStyles ") == text.count("</LessonStyles>") == 1 and line in text
    path.write_text(text.replace("<LessonStyles ", "<StyledBox ").replace("</LessonStyles>", "</StyledBox>"), encoding="utf8")
