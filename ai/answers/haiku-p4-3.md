```ts
import { Request, Response } from 'express';
import { ObjectId } from 'mongodb';
import { User } from './user';

export async function patchUser(req: Request<{ id: string }>, res: Response) {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const { name, email, role } = req.body ?? {};
  const update: Partial<Pick<User, 'name' | 'email' | 'role'>> = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'name inválido' });
    }
    update.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'email inválido' });
    }
    update.email = email.trim().toLowerCase();
  }

  if (role !== undefined) {
    if (role !== 'admin' && role !== 'member') {
      return res.status(400).json({ error: 'role inválido' });
    }
    update.role = role;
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

  return res.json({ matchedCount: result.matchedCount, modifiedCount: result.modifiedCount });
}
```
