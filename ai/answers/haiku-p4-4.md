```ts
import type { Request, Response } from 'express';
import { ObjectId } from 'mongodb';
import type { User } from './user';

const ALLOWED_FIELDS = ['name', 'email', 'role'] as const;

export async function patchUser(req: Request<{ id: string }>, res: Response) {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const update: Partial<Pick<User, 'name' | 'email' | 'role'>> = {};
  for (const field of ALLOWED_FIELDS) {
    if (req.body?.[field] !== undefined) {
      update[field] = req.body[field];
    }
  }

  if (Object.keys(update).length === 0) {
    return res.status(400).json({ error: 'No hay campos válidos para actualizar' });
  }

  const result = await users.updateOne(
    { _id: new ObjectId(id) },
    { $set: update }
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
