```ts
import { Request, Response, NextFunction } from 'express';
import { Error as MongooseError, isValidObjectId } from 'mongoose';
import { User } from './user.model';

export async function updateUser(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    res.status(400).json({ error: 'Invalid user id' });
    return;
  }

  // Lista blanca: no pasar req.body directo. `role` queda fuera para evitar
  // que un usuario se asigne 'admin'; cámbialo en una ruta protegida aparte.
  const { name, email } = req.body ?? {};
  const update: { name?: string; email?: string } = {};
  if (name !== undefined) update.name = name;
  if (email !== undefined) update.email = email;

  if (Object.keys(update).length === 0) {
    res.status(400).json({ error: 'No valid fields to update' });
    return;
  }

  try {
    const result = await User.updateOne(
      { _id: id },
      { $set: update },
      { runValidators: true } // updateOne no valida el schema por defecto
    );

    if (result.matchedCount === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.sendStatus(204);
  } catch (err) {
    if (err instanceof MongooseError.ValidationError || err instanceof MongooseError.CastError) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
}

// router.patch('/users/:id', requireAuth, requireSelfOrAdmin, updateUser);
```
