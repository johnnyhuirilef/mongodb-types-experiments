```ts
import type { Request, Response, NextFunction } from 'express';
import { ObjectId } from 'mongodb';
import type { User } from './user';

export async function patchUser(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) {
  const { id } = req.params;
  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid id' });
  }

  // Lista blanca: nunca pasar req.body directo a $set.
  // `role` queda fuera para evitar que un usuario se haga admin;
  // cámbialo en un endpoint protegido con autorización.
  const { name, email } = req.body ?? {};
  const update: Partial<Pick<User, 'name' | 'email'>> = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Invalid name' });
    }
    update.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Invalid email' });
    }
    update.email = email;
  }

  if (Object.keys(update).length === 0) {
    return res.status(400).json({ error: 'No valid fields to update' });
  }

  try {
    const result = await users.updateOne(
      { _id: new ObjectId(id) },
      { $set: update },
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.sendStatus(204);
  } catch (err) {
    return next(err);
  }
}

// Requiere express.json() y tu middleware de autenticación/autorización
// (solo el propio usuario o un admin deberían poder editar).
router.patch('/users/:id', patchUser);
```
