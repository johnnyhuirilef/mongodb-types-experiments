```ts
import type { Request, Response, NextFunction } from 'express';
import { MongoServerError, ObjectId, type Collection } from 'mongodb';
import type { User } from './user';

const ROLES: readonly User['role'][] = ['admin', 'member'];
const ALLOWED_FIELDS = ['name', 'email', 'role'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseUserUpdate(body: unknown): Partial<User> | null {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return null;

  const input = body as Record<string, unknown>;
  const keys = Object.keys(input);
  if (keys.length === 0 || keys.some((key) => !ALLOWED_FIELDS.includes(key))) return null;

  const update: Partial<User> = {};

  if ('name' in input) {
    if (typeof input.name !== 'string' || input.name.trim() === '') return null;
    update.name = input.name.trim();
  }

  if ('email' in input) {
    if (typeof input.email !== 'string' || !EMAIL_REGEX.test(input.email.trim())) return null;
    update.email = input.email.trim();
  }

  if ('role' in input) {
    const role = ROLES.find((r) => r === input.role);
    if (!role) return null;
    update.role = role;
  }

  return update;
}

export const updateUser =
  (users: Collection<User>) =>
  async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      if (!/^[0-9a-f]{24}$/i.test(id)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
      }

      const update = parseUserUpdate(req.body);
      if (!update) {
        res.status(400).json({ error: 'Datos de actualización inválidos' });
        return;
      }

      // TODO: restringir el cambio de `role` a administradores según tu sistema de autenticación
      const result = await users.updateOne({ _id: new ObjectId(id) }, { $set: update });

      if (result.matchedCount === 0) {
        res.status(404).json({ error: 'Usuario no encontrado' });
        return;
      }

      res.status(204).end();
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
        res.status(409).json({ error: 'El email ya está en uso' });
        return;
      }
      next(error);
    }
  };

// Requiere app.use(express.json())
// app.patch('/users/:id', updateUser(users));
```
