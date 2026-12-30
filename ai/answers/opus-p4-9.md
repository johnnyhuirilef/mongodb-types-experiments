```ts
import type { Request, Response, NextFunction } from 'express';
import { ObjectId, type Collection } from 'mongodb';
import type { User } from './user';

declare const users: Collection<User>;

const ROLES: readonly User['role'][] = ['admin', 'member'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseUserUpdate(body: unknown): Partial<User> | null {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return null;
  }

  const { name, email, role } = body as Record<string, unknown>;
  const update: Partial<User> = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '') return null;
    update.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) return null;
    update.email = email.trim();
  }

  if (role !== undefined) {
    if (!ROLES.includes(role as User['role'])) return null;
    // TODO: permitir cambiar `role` solo a administradores autenticados
    update.role = role as User['role'];
  }

  return Object.keys(update).length > 0 ? update : null;
}

// app.patch('/users/:id', updateUser);
export async function updateUser(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    const update = parseUserUpdate(req.body);

    if (!update) {
      res.status(400).json({ error: 'Datos de actualización inválidos o vacíos' });
      return;
    }

    const result = await users.updateOne(
      { _id: new ObjectId(id) },
      { $set: update },
    );

    if (result.matchedCount === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    res.status(204).end();
  } catch (error) {
    next(error);
  }
}
```
