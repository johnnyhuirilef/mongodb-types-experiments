```ts
// user.controller.ts
import type { NextFunction, Request, Response } from 'express';
import { Error as MongooseError, isValidObjectId } from 'mongoose';
import { User } from './user.model';

// `role` se excluye a propósito: permitirlo aquí dejaría que cualquiera se hiciera admin.
// Añádelo solo si la ruta está restringida a administradores.
const UPDATABLE_FIELDS = ['name', 'email'] as const;

type UserUpdate = Partial<Record<(typeof UPDATABLE_FIELDS)[number], string>>;

export const updateUser = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'ID de usuario no válido' });
      return;
    }

    const update: UserUpdate = {};
    for (const field of UPDATABLE_FIELDS) {
      const value = req.body?.[field];
      if (value !== undefined) update[field] = value;
    }

    if (Object.keys(update).length === 0) {
      res.status(400).json({ message: 'No hay campos válidos para actualizar' });
      return;
    }

    // updateOne no ejecuta los validadores del esquema por defecto
    const result = await User.updateOne(
      { _id: id },
      { $set: update },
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
};

// user.routes.ts
import { Router } from 'express';
import { updateUser } from './user.controller';

export const userRouter = Router();

// Requiere express.json() y, antes del handler, tu middleware de autenticación/autorización
userRouter.patch('/users/:id', updateUser);
```
