```ts
import { Router, json } from 'express';
import { ObjectId, type Collection } from 'mongodb';
import type { User } from './user';

declare const users: Collection<User>;

export const router = Router();

router.patch('/users/:id', json(), async (req, res, next) => {
  const { id } = req.params;
  if (typeof id !== 'string' || !ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Id inválido' });
  }

  // Solo campos permitidos: nunca pasar req.body directo a $set.
  // `role` se excluye para evitar que un usuario se haga admin;
  // cámbialo desde una ruta protegida con autorización de administrador.
  const { name, email } = req.body ?? {};
  const update: Partial<Pick<User, 'name' | 'email'>> = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'name inválido' });
    }
    update.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'email inválido' });
    }
    update.email = email;
  }

  if (Object.keys(update).length === 0) {
    return res.status(400).json({ error: 'No hay campos para actualizar' });
  }

  try {
    const result = await users.updateOne({ _id: new ObjectId(id) }, { $set: update });

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    return res.sendStatus(204);
  } catch (error) {
    return next(error);
  }
});
```
