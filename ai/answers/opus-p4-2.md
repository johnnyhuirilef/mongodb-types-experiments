```ts
import type { Request, Response, NextFunction } from 'express';
import { ObjectId, type Collection } from 'mongodb';
import type { User } from './user';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Solo se aceptan campos conocidos y con el tipo correcto: evita mass assignment
// e inyección de operadores. Devuelve null si el body no es válido.
function parseUserPatch(body: unknown): Partial<User> | null {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return null;

  const patch: Partial<User> = {};

  for (const [key, value] of Object.entries(body)) {
    switch (key) {
      case 'name':
        if (typeof value !== 'string' || value.trim() === '') return null;
        patch.name = value.trim();
        break;
      case 'email':
        if (typeof value !== 'string' || !EMAIL_REGEX.test(value)) return null;
        patch.email = value;
        break;
      // 'role' se excluye a propósito: permitirlo aquí dejaría que cualquiera
      // se hiciera admin. Cámbialo en una ruta protegida solo para admins.
      default:
        return null;
    }
  }

  return Object.keys(patch).length > 0 ? patch : null;
}

// Uso: app.patch('/users/:id', requireAuth, updateUser(users));
// La ruta debe comprobar que el solicitante puede editar este usuario.
export const updateUser =
  (users: Collection<User>) =>
  async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      if (!/^[0-9a-fA-F]{24}$/.test(id)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
      }

      const patch = parseUserPatch(req.body);
      if (!patch) {
        res.status(400).json({ error: 'Body inválido: solo se permiten name y email' });
        return;
      }

      const result = await users.updateOne({ _id: new ObjectId(id) }, { $set: patch });

      if (result.matchedCount === 0) {
        res.status(404).json({ error: 'Usuario no encontrado' });
        return;
      }

      res.status(204).end();
    } catch (err) {
      next(err);
    }
  };
```
