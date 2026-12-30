```ts
import { Request, Response, NextFunction } from 'express';
import { isValidObjectId, Error as MongooseError } from 'mongoose';
import { User } from './user.model';

export async function updateUser(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    res.status(400).json({ error: 'Invalid user id' });
    return;
  }

  // Lista blanca: `role` queda fuera para que nadie pueda hacerse admin desde el body.
  // Los cambios de rol deberían ir en una ruta protegida aparte.
  const { name, email } = req.body ?? {};
  const update = {
    ...(name !== undefined && { name }),
    ...(email !== undefined && { email }),
  };

  if (Object.keys(update).length === 0) {
    res.status(400).json({ error: 'No valid fields to update' });
    return;
  }

  try {
    // updateOne no ejecuta los validadores del schema sin runValidators
    const result = await User.updateOne(
      { _id: id },
      { $set: update },
      { runValidators: true },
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
// requireAuth y requireSelfOrAdmin son middlewares que debes implementar.
```
