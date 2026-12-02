# Level-Up Gamer: frontend

## Pruebas actuales

La suite `src/tests/app.spec.jsx` contiene **10 pruebas**, ejecutadas con Jasmine,
React Testing Library, Webpack y ChromeHeadless. Las respuestas HTTP se simulan
con `fetch`: no es necesario levantar Spring Boot ni modificar MySQL para esta suite.

Casos: permisos del navbar; carga de productos; carrito; registro inválido;
registro válido y limpieza; login correcto; login incorrecto; recuperación y logout;
vencimiento de sesión; limpieza del formulario de contacto.

Desde PowerShell, en esta carpeta:

```powershell
$env:CHROME_BIN = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
npm test
```

Para guardar la salida de una ejecución:

```powershell
New-Item -ItemType Directory -Path test-results -Force | Out-Null
npm test 2>&1 | Tee-Object -FilePath test-results/frontend.txt
```

Resultado verificado en `test-results/frontend.txt`: **10 pruebas ejecutadas,
10 aprobadas (`TOTAL: 10 SUCCESS`)**, en Chrome Headless 140 sobre Windows 10.
Ejecución realizada desde PowerShell el 01/12/2026 a las 21:14, hora de Chile.
También se verificaron ESLint sobre el archivo de pruebas y la compilación Webpack.
Este resultado corresponde a la suite de frontend con API simulada; las pruebas
contra Spring Boot y MySQL se documentan por separado en la siguiente tabla.

## Registro de integración real

Las pruebas anteriores comprueban la interfaz con una API simulada. Para evidenciar
la integración React–Spring Boot–MySQL, registrar también estos casos con los dos
servidores y MySQL funcionando. Completar resultado obtenido y adjuntar capturas.

| Caso | Acción | Resultado esperado | Resultado obtenido / captura |
|---|---|---|---|
| Catálogo | Abrir Productos y comparar con MySQL | GET 200 y productos coincidentes | Por documentar |
| Registro | Registrar una cuenta nueva de prueba | POST 201; usuario guardado con hash | Por documentar |
| Autenticación | Probar contraseña correcta e incorrecta | Login 200 y 401 respectivamente | Por documentar |
| CRUD y permisos | En Swagger, crear, editar y borrar un producto temporal como ADMIN; intentar crear como CLIENTE | 201/200/204; CLIENTE recibe 403; cambios correctos en MySQL | Por documentar |
| Persistencia y salida | Login desde React, F5, cerrar sesión y F5 otra vez | Conserva sesión al recargar; después del logout continúa cerrada | Por documentar |
| Vencimiento | Dejar vencer una sesión y volver a consultar GET /api/v1/auth/sesion | Interfaz solicita login y API responde 401 | Por documentar |

Contacto actualmente confirma y limpia el formulario de forma local; no envía
mensajes a una API. Las compras siguen siendo una simulación visual.

## Referencia de la plantilla React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
