```ts
import { Request, Response } from 'express';
import { ObjectId } from 'mongodb';
import { Collection } from 'mongodb';
import { User } from './user';

const ALLOWED_ROLES: User['role'][] = ['admin', 'member'];

export const patchUser = (users: Collection<User>) =>
  async (req: Request<{ id: string }, unknown, Partial<User>>, res: Response) => {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const { name, email, role } = req.body;
    const $set: Partial<User> = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ error: 'name inválido' });
      }
      $set.name = name;
    }

    if (email !== undefined) {
      if (typeof email !== 'string' || email.trim() === '') {
        return res.status(400).json({ error: 'email inválido' });
      }
      $set.email = email;
    }

    if (role !== undefined) {
      if (!ALLOWED_ROLES.includes(role)) {
        return res.status(400).json({ error: 'role inválido' });
      }
      $set.role = role;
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

    return res.status(200).json({
      id,
      modifiedCount: result.modifiedCount,
    });
  };
```
