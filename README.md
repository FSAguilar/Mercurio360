# Mercurio360

MVP de un catálogo científico georreferenciado y colaborativo sobre mercurio. La interfaz funciona sin datos precargados para evitar presentar información científica inventada.

## Ejecutar

```bash
pnpm install
pnpm run dev
```

Abrir `http://localhost:3000`.

El proyecto usa Webpack en desarrollo y producción porque Turbopack no admite un `node_modules` enlazado fuera de la raíz del proyecto.

## Flujo de demostración

1. Abrir **Cargar estudio** y registrar una investigación con su fuente real.
2. Abrir **Institucional** y validar el registro.
3. Consultarlo en **Catálogo**, **Mapa** e **Inteligencia**.

Mientras no se configure Supabase, los registros se guardan en `localStorage` del navegador. Esto permite demostrar el flujo completo sin servidor. La migración inicial está en `supabase/migrations/0001_initial.sql`; incluye PostGIS, estados de revisión, índices y políticas de lectura pública.

## Estado de las funciones

- Funcional: inicio, carga manual, revisión, catálogo, ficha, filtros, mapa esquemático, cobertura, señales de coincidencia y portal comunitario básico.
- Prototipo identificado: autenticación institucional y extracción desde PDF mediante IA.
- Pendiente de contenido validado: estudios iniciales, traducciones, audios y materiales comunitarios descargables.

## Despliegue previsto

- Frontend: Vercel.
- Datos, autenticación y archivos: Supabase.
- Producción base estimada: US$45/mes antes de dominio y consumo adicional.
# Mercurio360
