```ts
import type { RequestHandler } from 'express';
import { ObjectId } from 'mongodb';
import type { User } from './user';

export const patchUser: RequestHandler<{ id: string }> = async (req, res, next) => {
  const { id } = req.params;
  if (!ObjectId.isValid(id)) {
    res.status(400).json({ error: 'Invalid id' });
    return;
  }

  // Solo se copian campos permitidos y con tipo válido: nunca pasar req.body directo a $set
  const { name, email, role } = req.body ?? {};
  const update: Partial<User> = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      res.status(400).json({ error: 'Invalid name' });
      return;
    }
    update.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Invalid email' });
      return;
    }
    update.email = email;
  }

  if (role !== undefined) {
    // Protege esta ruta: solo un admin autenticado debería poder cambiar el rol
    if (role !== 'admin' && role !== 'member') {
      res.status(400).json({ error: 'Invalid role' });
      return;
    }
    update.role = role;
  }

  if (Object.keys(update).length === 0) {
    res.status(400).json({ error: 'No valid fields to update' });
    return;
  }

  try {
    const result = await users.updateOne({ _id: new ObjectId(id) }, { $set: update });
    if (result.matchedCount === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
};
```
