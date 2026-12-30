```ts
import { Request, Response, NextFunction } from 'express';
import { isValidObjectId } from 'mongoose';
import { User } from './user.model';

export async function patchUser(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Id inválido' });
    }

    // Lista blanca: `role` queda fuera para evitar que un usuario se haga admin
    const { name, email } = req.body ?? {};
    const update: { name?: string; email?: string } = {};
    if (name !== undefined) update.name = name;
    if (email !== undefined) update.email = email;

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ error: 'No hay campos para actualizar' });
    }

    // updateOne no ejecuta los validadores del schema por defecto
    const result = await User.updateOne(
      { _id: id },
      { $set: update },
      { runValidators: true },
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    return res.sendStatus(204);
  } catch (err) {
    if (err instanceof Error && ['ValidationError', 'CastError'].includes(err.name)) {
      return res.status(400).json({ error: err.message });
    }
    return next(err);
  }
}
```
