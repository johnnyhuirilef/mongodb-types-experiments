```ts
import { Request, Response } from 'express';
import { ObjectId } from 'mongodb';
import { User } from './user';

export const patchUser = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const body = req.body as Partial<User>;
  const update: Partial<User> = {};

  if (typeof body.name === 'string') update.name = body.name;
  if (typeof body.email === 'string') update.email = body.email;
  if (body.role === 'admin' || body.role === 'member') update.role = body.role;

  if (Object.keys(update).length === 0) {
    return res.status(400).json({ error: 'No hay campos válidos para actualizar' });
  }

  try {
    const result = await users.updateOne(
      { _id: new ObjectId(id) },
      { $set: update }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    return res.json({ modified: result.modifiedCount === 1 });
  } catch (err) {
    return res.status(500).json({ error: 'Error al actualizar el usuario' });
  }
};
```
