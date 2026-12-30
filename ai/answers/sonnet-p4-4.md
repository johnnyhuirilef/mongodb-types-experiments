```ts
import { Request, Response, NextFunction } from 'express';
import { ObjectId } from 'mongodb';

export async function patchUser(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) {
  const { id } = req.params;
  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Id inválido' });
  }

  // Solo campos permitidos y con tipo validado: nunca pasar req.body directo a $set.
  // `role` queda fuera para evitar que un usuario se haga admin;
  // cámbialo en un endpoint protegido con autorización de administrador.
  const { name, email } = req.body ?? {};
  const update: Partial<Pick<User, 'name' | 'email'>> = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'name inválido' });
    }
    update.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ error: 'email inválido' });
    }
    update.email = email.trim();
  }

  if (Object.keys(update).length === 0) {
    return res.status(400).json({ error: 'No hay campos para actualizar' });
  }

  try {
    const result = await users.updateOne(
      { _id: new ObjectId(id) },
      { $set: update }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    return res.sendStatus(204);
  } catch (err) {
    return next(err);
  }
}

// import { User } from './user';
// router.patch('/users/:id', patchUser);  // requiere express.json() y autenticación/autorización
```
