```ts
import { Request, Response } from 'express';
import { ObjectId } from 'mongodb';
import { User } from './user';

const ROLES: readonly User['role'][] = ['admin', 'member'];

export const patchUser = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const body = req.body ?? {};
  const update: Partial<Pick<User, 'name' | 'email' | 'role'>> = {};

  if (body.name !== undefined) {
    if (typeof body.name !== 'string' || body.name.trim() === '') {
      return res.status(400).json({ error: 'name inválido' });
    }
    update.name = body.name.trim();
  }

  if (body.email !== undefined) {
    if (typeof body.email !== 'string' || !body.email.includes('@')) {
      return res.status(400).json({ error: 'email inválido' });
    }
    update.email = body.email.trim().toLowerCase();
  }

  if (body.role !== undefined) {
    if (!ROLES.includes(body.role)) {
      return res.status(400).json({ error: 'role inválido' });
    }
    update.role = body.role;
  }

  if (Object.keys(update).length === 0) {
    return res.status(400).json({ error: 'No hay campos para actualizar' });
  }

  const result = await users.updateOne(
    { _id: new ObjectId(id) },
    { $set: update }
  );

  if (result.matchedCount === 0) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }

  return res.status(200).json({
    matchedCount: result.matchedCount,
    modifiedCount: result.modifiedCount,
  });
};
```
