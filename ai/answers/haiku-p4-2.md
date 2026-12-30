```ts
import { Request, Response } from 'express';
import { ObjectId } from 'mongodb';
import { User } from './user';

type UpdateUserBody = Partial<Pick<User, 'name' | 'email' | 'role'>>;

export async function patchUser(
  req: Request<{ id: string }, unknown, UpdateUserBody>,
  res: Response
) {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const { name, email, role } = req.body ?? {};

  if (role !== undefined && role !== 'admin' && role !== 'member') {
    return res.status(400).json({ error: 'Rol inválido' });
  }

  const update: UpdateUserBody = {};
  if (name !== undefined) update.name = name;
  if (email !== undefined) update.email = email;
  if (role !== undefined) update.role = role;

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
    id,
    modifiedCount: result.modifiedCount,
  });
}
```
