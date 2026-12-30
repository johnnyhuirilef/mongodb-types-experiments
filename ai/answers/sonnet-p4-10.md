```ts
import type { RequestHandler } from 'express';
import { ObjectId, type Collection } from 'mongodb';
import type { User } from './user';

declare const users: Collection<User>;

export const patchUser: RequestHandler<{ id: string }> = async (req, res, next) => {
  const { id } = req.params;
  if (!ObjectId.isValid(id)) {
    res.status(400).json({ error: 'Id inválido' });
    return;
  }

  // Solo name y email: role queda fuera para evitar que un usuario se asigne 'admin'.
  const { name, email } = req.body ?? {};
  const update: Partial<Pick<User, 'name' | 'email'>> = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      res.status(400).json({ error: 'name inválido' });
      return;
    }
    update.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'email inválido' });
      return;
    }
    update.email = email;
  }

  if (Object.keys(update).length === 0) {
    res.status(400).json({ error: 'No hay campos para actualizar' });
    return;
  }

  try {
    const result = await users.updateOne({ _id: new ObjectId(id) }, { $set: update });

    if (result.matchedCount === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
};
```
