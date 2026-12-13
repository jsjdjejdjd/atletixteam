# Backups y recuperación

> Estado al 2026-12-13: **pendiente de confirmar** en el panel de Supabase.
> No ejecutar migraciones ni cambios destructivos hasta completar este checklist.

## Por qué

La base de ATLETIX guarda cuentas, perfiles, programas, entrenamientos,
registros y pedidos. Un `drop`, una migración mal aplicada o un borrado
accidental no se arreglan con código: se arreglan con un backup probado.

## Checklist antes de tocar la base

1. Confirmar en Supabase → **Settings → Database → Backups**:
   - ¿El plan tiene backups automáticos diarios? ¿Cuántos días retiene?
   - ¿Está habilitado **Point-in-Time Recovery (PITR)**?
2. Anotar la fecha/hora del último backup y el rango de PITR disponible.
3. Generar un dump manual antes de cualquier migración:

   ```bash
   # Connection string: Supabase → Connect → Session pooler / Direct
   pg_dump "postgresql://postgres.<ref>:<password>@<host>:5432/postgres" \
     --format=custom \
     --no-owner \
     --no-acl \
     --file "backup_$(date +%Y%m%d_%H%M).dump"
   ```

   En Windows (PowerShell):

   ```powershell
   pg_dump "postgresql://postgres.<ref>:<password>@<host>:5432/postgres" `
     --format=custom --no-owner --no-acl `
     --file "backup_$(Get-Date -Format yyyyMMdd_HHmm).dump"
   ```

4. Guardar el dump fuera del repo (disco cifrado o almacenamiento privado).
   **Nunca** commitear dumps ni contraseñas.
5. Probar la restauración en un proyecto/entorno descartable:

   ```bash
   pg_restore --clean --if-exists --no-owner --no-acl \
     --dbname "postgresql://postgres:<password>@<host>:5432/postgres" \
     "backup_YYYYMMDD_HHMM.dump"
   ```

6. Recién entonces aplicar la migración, de a una, y verificar.

## Reglas del proyecto

- Migraciones **aditivas y reversibles** (agregar columnas/tablas, no borrar).
- Una migración por PR, con su script de rollback documentado.
- Nada de `DROP`/`DELETE` masivos sin backup manual reciente y aprobación.
- La migración `supabase/migrations/0080_tienda.sql` sigue **pendiente de
  confirmación**: no se ejecuta hasta cerrar este checklist.

## Cuentas y secretos

- La contraseña de la base vive solo en el gestor de contraseñas.
- La `service_role` no se comparte ni se expone en el cliente.
- Antes de rotar claves, avisar y actualizar Vercel + `.env.local`.
