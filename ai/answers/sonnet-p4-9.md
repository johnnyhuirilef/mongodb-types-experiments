```ts
import type { Request, Response } from 'express';
import { ObjectId, type Collection } from 'mongodb';
import type { User } from './user';

declare const users: Collection<User>;

export async function patchUser(req: Request<{ id: string }>, res: Response) {
  const { id } = req.params;
  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid id' });
  }

  // Solo campos permitidos. `role` queda fuera para evitar escalada de privilegios:
  // cámbialo en una ruta aparte, protegida para admins.
  const { name, email } = req.body ?? {};
  const update: Partial<Pick<User, 'name' | 'email'>> = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Invalid name' });
    }
    update.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ error: 'Invalid email' });
    }
    update.email = email.trim();
  }

  if (Object.keys(update).length === 0) {
    return res.status(400).json({ error: 'No valid fields to update' });
  }

  const { matchedCount } = await users.updateOne(
    { _id: new ObjectId(id) },
    { $set: update },
  );

  if (matchedCount === 0) {
    return res.status(404).json({ error: 'User not found' });
  }

  return res.sendStatus(204);
}

// router.patch('/users/:id', patchUser);  // añade tu middleware de autenticación y autorización
```
