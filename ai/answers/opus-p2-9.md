```ts
// user.controller.ts
import type { Request, Response, NextFunction } from 'express';
import { Error as MongooseError, isValidObjectId } from 'mongoose';
import { User } from './user.model';

// `role` se excluye a propósito: si se acepta desde el body, cualquier usuario
// podría hacerse admin. Añádelo solo si la ruta está restringida a admins.
const UPDATABLE_FIELDS = ['name', 'email'] as const;

export async function updateUser(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'ID de usuario no válido' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const updates: Record<string, unknown> = {};

    for (const field of UPDATABLE_FIELDS) {
      if (body[field] !== undefined) updates[field] = body[field];
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ message: 'No hay campos válidos para actualizar' });
      return;
    }

    // updateOne no ejecuta los validadores del schema por defecto
    const result = await User.updateOne(
      { _id: id },
      { $set: updates },
      { runValidators: true },
    );

    if (result.matchedCount === 0) {
      res.status(404).json({ message: 'Usuario no encontrado' });
      return;
    }

    res.status(204).send();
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

// user.routes.ts
import { Router } from 'express';
import { updateUser } from './user.controller';

export const userRouter = Router();

// Añade aquí tu middleware de autenticación/autorización
userRouter.patch('/users/:id', updateUser);
```
