# Seguridad

## Cómo avisar de una vulnerabilidad

Usa el [aviso privado](https://github.com/GonxKZ/pointer-quest-web/security/advisories/new) de GitHub, que solo lee quien mantiene el proyecto. No abras una incidencia: es pública desde el primer momento.

Cuenta en qué commit y en qué navegador ocurre, cómo se reproduce y qué puede conseguir quien lo aproveche. Los arreglos van a la rama `master`.

## Qué cuenta como vulnerabilidad

Pointer Quest funciona entera en el navegador: no tiene servidor propio ni cuentas, y guarda ahí el progreso. Interesa sobre todo que un enlace o un archivo de progreso preparado consiga:

- ejecutar código en la página;
- leer, cambiar o sacar del navegador lo que hay guardado.

## Qué no lo es

- **Los fallos de los ejemplos de C++.** Muchas lecciones los enseñan a propósito, y la web no ejecuta ese código. Si un ejemplo está mal explicado, abre una [incidencia](https://github.com/GonxKZ/pointer-quest-web/issues).
- **Que el progreso se guarde sin cifrar.** Quien usa tu mismo perfil del navegador puede leerlo y cambiarlo.
- **Los avisos ya publicados de las dependencias**, que salen con `npm audit`. Escribe solo si alguno se puede aprovechar en esta web.
