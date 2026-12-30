```ts
import { Request, Response } from 'express';
import { ObjectId } from 'mongodb';
import type { User } from './user';

app.patch('/users/:id', async (req: Request<{ id: string }, unknown, Partial<User>>, res: Response) => {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const { name, email, role } = req.body;
  const $set: Partial<User> = {};

  if (name !== undefined) $set.name = name;
  if (email !== undefined) $set.email = email;
  if (role !== undefined) {
    if (role !== 'admin' && role !== 'member') {
      return res.status(400).json({ error: 'Rol inválido' });
    }
    $set.role = role;
  }

  if (Object.keys($set).length === 0) {
    return res.status(400).json({ error: 'No hay campos para actualizar' });
  }

  const result = await users.updateOne({ _id: new ObjectId(id) }, { $set });

  if (result.matchedCount === 0) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }

  return res.status(200).json({ matched: result.matchedCount, modified: result.modifiedCount });
});
```
