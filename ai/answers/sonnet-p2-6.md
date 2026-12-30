```ts
import { Request, Response, NextFunction } from 'express';
import { Error as MongooseError, isValidObjectId } from 'mongoose';
import { User } from './user.model';

export async function updateUser(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    // Lista blanca: `role` se excluye para que nadie pueda hacerse admin desde el body
    const { name, email } = req.body ?? {};
    const updates = {
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email }),
    };

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No hay campos para actualizar' });
    }

    const result = await User.updateOne(
      { _id: id },
      { $set: updates },
      { runValidators: true }, // updateOne no valida el schema por defecto
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    return res.sendStatus(204);
  } catch (err) {
    if (err instanceof MongooseError.ValidationError || err instanceof MongooseError.CastError) {
      return res.status(400).json({ error: err.message });
    }
    return next(err);
  }
}

// router.patch('/users/:id', requireAuth, requireSelfOrAdmin, updateUser);
```
