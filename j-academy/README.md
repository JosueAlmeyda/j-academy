# J Academy: maqueta básica

Aula virtual para secundaria (1.º a 5.º) y preuniversitario.

## Probar la maqueta
Abre `index.html` en el navegador. No necesita instalar nada.

## Incluye
- Pantalla de carga, acceso y registro
- Perfiles de alumno (avatar y estrellas) y de maestro
- Cursos, bimestres o universidad, y temas
- Video de YouTube, PDF y actividades en LaTeX básico (ejercicios, mini tareas y juegos)

## Límites
Es una demostración: el acceso es simulado y los datos se borran al recargar.
No escribas contraseñas ni datos reales.

## Servidor (pendiente de conectar)
`server/auth.js` tiene el registro y acceso con consultas parametrizadas. La maqueta todavía no lo usa
y no se ha probado con una base de datos. Requiere PostgreSQL, `DATABASE_URL` y `SESSION_SECRET`;
la tabla está descrita al inicio del archivo.
