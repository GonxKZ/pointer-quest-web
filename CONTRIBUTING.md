# Cómo contribuir

Si vas a hacer un cambio grande, cuéntalo antes en una [incidencia](https://github.com/GonxKZ/pointer-quest-web/issues). Las vulnerabilidades no van ahí: [SECURITY.md](SECURITY.md) explica cómo avisar.

## Preparar el proyecto

Usa Node 24, la versión de [.nvmrc](.nvmrc). Rust no hace falta: la web se compila sin el motor de `pointer-quest-wasm`.

```bash
git clone https://github.com/GonxKZ/pointer-quest-web.git
cd pointer-quest-web
npm ci
npm start
```

## Comprobar un cambio

En cada pull request, GitHub pasa las comprobaciones de dos archivos:

- [ci.yml](.github/workflows/ci.yml) comprueba el código. Puedes repetir en tu equipo cada una de sus órdenes de `npm`, como `npm run type-check` para los tipos o `npm run build` para compilar.
- [security.yml](.github/workflows/security.yml) busca contraseñas y claves en todo el historial, fallos de seguridad en el código, y dependencias nuevas que tengan una vulnerabilidad publicada o una licencia que nadie ha revisado.

Si arreglas un fallo, añade una prueba que falle sin el arreglo.

## Formato

Prettier, que da formato al código, solo se usa en las carpetas nuevas. No lo pases por el código que ya había, ni siquiera al guardar un archivo: cambiaría casi todos los archivos, con más de 65.000 líneas entre añadidas y quitadas, y ningún arreglo se vería entre ellas.

## Ramas, commits y pull requests

- La rama sale de `master` y se llama con el tipo de cambio y un nombre corto, en inglés: `fix/deque-iterators`.
- Los commits siguen [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/), también en inglés: `fix(lessons): correct which deque iterators stay valid`. Los tipos son `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `security`, `style` y `chore`.
- Cada pull request trata un solo tema. Cuenta qué fallaba, qué has cambiado y qué has ejecutado para comprobarlo.
