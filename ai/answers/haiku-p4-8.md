```ts
import type { Request, Response } from 'express';
import { ObjectId } from 'mongodb';
import type { User } from './user';

const VALID_ROLES: string[] = ['admin', 'member'];

export async function patchUser(
  req: Request<{ id: string }, unknown, { name?: string; email?: string; role?: string }>,
  res: Response
) {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const { name, email, role } = req.body ?? {};
  const $set: Partial<User> = {};

  if (name !== undefined) {
    if (typeof name !== 'string') {
      return res.status(400).json({ error: 'name debe ser un string' });
    }
    $set.name = name;
  }

  if (email !== undefined) {
    if (typeof email !== 'string') {
      return res.status(400).json({ error: 'email debe ser un string' });
    }
    $set.email = email;
  }

  if (role !== undefined) {
    if (typeof role !== 'string' || !VALID_ROLES.includes(role)) {
      return res.status(400).json({ error: 'role inválido' });
    }
    $set.role = role as User['role'];
  }

  if (Object.keys($set).length === 0) {
    return res.status(400).json({ error: 'No hay campos para actualizar' });
  }

  const result = await users.updateOne(
    { _id: new ObjectId(id) },
    { $set }
  );

  if (result.matchedCount === 0) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }

  return res.json({
    matchedCount: result.matchedCount,
    modifiedCount: result.modifiedCount,
  });
}
```
