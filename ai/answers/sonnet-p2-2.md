```ts
// user.controller.ts
import { Request, Response, NextFunction } from 'express';
import { isValidObjectId } from 'mongoose';
import { User } from './user.model';

export async function updateUser(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid user id' });
    }

    // Lista blanca: `role` queda fuera para que nadie pueda hacerse admin desde el body
    const { name, email } = req.body ?? {};
    const update: { name?: string; email?: string } = {};

    if (typeof name === 'string') update.name = name;
    if (typeof email === 'string') update.email = email;

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: 'No valid fields to update' });
    }

    const result = await User.updateOne(
      { _id: id },
      { $set: update },
      { runValidators: true }, // updateOne no valida el schema por defecto
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.sendStatus(204);
  } catch (error) {
    if (error instanceof Error && error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  }
}

// En el router (añade tu middleware de autenticación y autorización):
// router.patch('/users/:id', updateUser);
```
