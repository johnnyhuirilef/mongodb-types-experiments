```ts
import { Request, Response } from 'express';
import { ObjectId } from 'mongodb';

export async function updateUser(req: Request<{ id: string }>, res: Response) {
  const { id } = req.params;
  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid id' });
  }

  // Solo se copian campos permitidos y con tipo validado: nunca pasar req.body directo a $set.
  // `role` queda fuera a propósito para evitar escalada de privilegios;
  // su cambio debe ir en una ruta restringida a administradores.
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
    const result = await users.updateOne({ _id: new ObjectId(id) }, { $set: update });

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.sendStatus(204);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// Protege la ruta con tu autenticación y verifica que sea el propio usuario o un admin:
// router.patch('/users/:id', requireSelfOrAdmin, updateUser);
```
