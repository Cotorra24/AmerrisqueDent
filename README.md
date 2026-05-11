# 🦷 Amerrisque Dental — App Web

Sistema de gestión integral para la clínica Amerrisque Dental.  
Construido con **Vite + React + Supabase**.

---

## 🚀 Pasos para correr el proyecto

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar Supabase

1. Crea un proyecto en [https://supabase.com](https://supabase.com)
2. En el SQL Editor de Supabase, ejecuta **todo el contenido** del archivo `supabase-schema.sql`
3. Copia el archivo `.env.example` como `.env`:
   ```bash
   cp .env.example .env
   ```
4. Abre `.env` y reemplaza con tus credenciales de Supabase:
   ```
   VITE_SUPABASE_URL=https://TU_PROYECTO.supabase.co
   VITE_SUPABASE_ANON_KEY=TU_ANON_KEY
   ```
   > Las encuentras en Supabase → Settings → API

### 3. Crear usuarios de prueba

En **Supabase → Authentication → Users → Add user**, crea uno por cada rol. Luego en SQL Editor:

```sql
-- Admin
INSERT INTO profiles (id, full_name, role)
VALUES ('UUID_DEL_USUARIO', 'Dr. Admin Amerrisque', 'admin')
ON CONFLICT (id) DO UPDATE SET role = 'admin', full_name = 'Dr. Admin Amerrisque';

-- Recepcionista
INSERT INTO profiles (id, full_name, role)
VALUES ('UUID_DEL_USUARIO', 'María López', 'receptionist')
ON CONFLICT (id) DO UPDATE SET role = 'receptionist', full_name = 'María López';

-- Odontólogo
INSERT INTO profiles (id, full_name, role)
VALUES ('UUID_DEL_USUARIO', 'Dr. Juan Pérez', 'dentist')
ON CONFLICT (id) DO UPDATE SET role = 'dentist', full_name = 'Dr. Juan Pérez';

-- (Para dentist también insertar en tabla dentists)
INSERT INTO dentists (profile_id, specialty, license_number)
VALUES ('UUID_DEL_USUARIO', 'Odontología General', 'MINSA-001');

-- Paciente
INSERT INTO profiles (id, full_name, role)
VALUES ('UUID_DEL_USUARIO', 'Carlos García', 'patient')
ON CONFLICT (id) DO UPDATE SET role = 'patient', full_name = 'Carlos García';
```

### 4. Correr el proyecto
```bash
npm run dev
```
Abre [http://localhost:5173](http://localhost:5173)

---

## 👥 Roles y accesos

| Rol | Ruta | Funciones |
|-----|------|-----------|
| **Admin** | `/admin` | Dashboard KPIs, gestión de pacientes/odontólogos/tratamientos, finanzas, reportes |
| **Recepcionista** | `/receptionist` | Citas, calendario, registro de pacientes, pagos |
| **Odontólogo** | `/dentist` | Agenda propia, lista de pacientes, historial clínico |
| **Paciente** | `/patient` | Ver citas, historial clínico, estado de pagos |

---

## 🛠 Tecnologías

- **Vite** — entorno de desarrollo rápido
- **React 18** — UI con hooks
- **React Router v6** — navegación
- **Supabase** — base de datos PostgreSQL + Auth + RLS
- **Recharts** — gráficos y KPIs
- **date-fns** — manejo de fechas
- **CSS Modules** — estilos por componente

---

## 📁 Estructura del proyecto

```
amerrisque-dental/
├── src/
│   ├── components/
│   │   ├── layout/         # Sidebars y layouts por rol
│   │   └── ui/             # Componentes reutilizables
│   ├── context/            # AuthContext
│   ├── lib/                # Cliente Supabase
│   └── pages/
│       ├── admin/
│       ├── receptionist/
│       ├── dentist/
│       └── patient/
├── supabase-schema.sql     # ← Ejecutar en Supabase primero
├── .env.example            # ← Copiar a .env con tus keys
└── package.json
```
