```ts
import { Request, Response, NextFunction } from 'express';
import { ObjectId } from 'mongodb';
import { User } from './user';

export const patchUser = async (
  req: Request<{ id: string }, unknown, Partial<User>>,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const { name, email, role } = req.body;
    const $set: Partial<User> = {};
    if (name !== undefined) $set.name = name;
    if (email !== undefined) $set.email = email;
    if (role !== undefined) $set.role = role;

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

    return res.status(200).json({ updated: result.modifiedCount === 1 });
  } catch (err) {
    next(err);
  }
};

// app.patch('/users/:id', patchUser);
```
