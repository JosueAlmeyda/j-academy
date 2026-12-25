// J Academy: registro e inicio de sesión (Node.js + Express 5 + PostgreSQL)
// npm install express express-session express-rate-limit pg bcrypt
// Variables de entorno: DATABASE_URL, SESSION_SECRET
//
// CREATE TABLE usuarios (
//   id            SERIAL PRIMARY KEY,
//   nombre        TEXT NOT NULL,
//   apellido      TEXT NOT NULL,
//   correo        TEXT NOT NULL UNIQUE,
//   usuario       TEXT NOT NULL UNIQUE,
//   password_hash TEXT NOT NULL,
//   rol           TEXT NOT NULL DEFAULT 'alumno'
// );

const express = require('express');
const session = require('express-session');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcrypt');
const { Pool } = require('pg');

const db = new Pool({ connectionString: process.env.DATABASE_URL });
const app = express();
app.use(express.json({ limit: '10kb' }));
// En producción: usar HTTPS y un almacén de sesiones (p. ej. connect-pg-simple)
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' },
}));

const limite = rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 });
const esTexto = (v, min, max) => typeof v === 'string' && v.length >= min && v.length <= max;
const claveValida = (v) => esTexto(v, 8, 72) && Buffer.byteLength(v) <= 72; // límite de bcrypt

app.post('/registro', limite, async (req, res) => {
  const { nombre, apellido, correo, usuario, password } = req.body ?? {};
  if (!esTexto(nombre, 2, 60) || !esTexto(apellido, 2, 60) ||
      !esTexto(correo, 5, 254) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) ||
      !esTexto(usuario, 4, 30) || !/^[a-zA-Z0-9_.]+$/.test(usuario) ||
      !claveValida(password)) {
    return res.status(400).json({ error: 'Datos no válidos' });
  }
  const hash = await bcrypt.hash(password, 12);
  try {
    // Consulta parametrizada: los datos viajan aparte del SQL ($1 a $5)
    await db.query(
      'INSERT INTO usuarios (nombre, apellido, correo, usuario, password_hash) VALUES ($1, $2, $3, $4, $5)',
      [nombre.trim(), apellido.trim(), correo.toLowerCase(), usuario.toLowerCase(), hash]
    );
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ error: 'Correo o usuario ya registrado' });
    throw e;
  }
  res.status(201).json({ ok: true });
});

const hashFalso = bcrypt.hashSync('clave-de-relleno', 12);

app.post('/login', limite, async (req, res, next) => {
  const { usuario, password } = req.body ?? {};
  if (!esTexto(usuario, 4, 30) || !claveValida(password)) {
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  }
  const { rows } = await db.query(
    'SELECT id, rol, nombre, apellido, password_hash FROM usuarios WHERE usuario = $1',
    [usuario.toLowerCase()]
  );
  const coincide = await bcrypt.compare(password, rows[0]?.password_hash ?? hashFalso);
  if (!rows[0] || !coincide) {
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  }
  req.session.regenerate((err) => {
    if (err) return next(err);
    req.session.userId = rows[0].id;
    req.session.rol = rows[0].rol;
    res.json({ rol: rows[0].rol, nombre: rows[0].nombre, apellido: rows[0].apellido });
  });
});

// Perfiles: rol 'alumno' (por defecto) o 'maestro'. El rol de maestro se asigna
// solo desde la base de datos: UPDATE usuarios SET rol = 'maestro' WHERE usuario = '...';
const exigirRol = (rol) => (req, res, next) =>
  req.session.rol === rol ? next() : res.status(403).json({ error: 'No autorizado' });

app.get('/maestro/alumnos', exigirRol('maestro'), async (req, res) => {
  const { rows } = await db.query(
    'SELECT id, nombre, apellido FROM usuarios WHERE rol = $1 ORDER BY apellido, nombre',
    ['alumno']
  );
  res.json(rows);
});

app.listen(3000);
