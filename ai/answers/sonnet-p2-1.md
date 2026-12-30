```ts
import { Request, Response, NextFunction } from 'express';
import { Error as MongooseError, isValidObjectId } from 'mongoose';
import { User } from './user.model';

export async function updateUser(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'ID inválido' });
      return;
    }

    // Lista blanca: `role` queda fuera para que nadie pueda hacerse admin.
    const { name, email } = req.body ?? {};
    const updates = {
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email }),
    };

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ message: 'No hay campos para actualizar' });
      return;
    }

    // updateOne no ejecuta los validadores del schema sin runValidators.
    const result = await User.updateOne(
      { _id: id },
      { $set: updates },
      { runValidators: true },
    );

    if (result.matchedCount === 0) {
      res.status(404).json({ message: 'Usuario no encontrado' });
      return;
    }

    res.sendStatus(204);
  } catch (error) {
    if (
      error instanceof MongooseError.ValidationError ||
      error instanceof MongooseError.CastError
    ) {
      res.status(400).json({ message: error.message });
      return;
    }
    next(error);
  }
}
```
