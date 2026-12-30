```ts
// user.controller.ts
import type { NextFunction, Request, Response } from 'express';
import { Error as MongooseError, isValidObjectId } from 'mongoose';
import { User } from './user.model';

// `role` se excluye a propósito: si se acepta desde el body, cualquiera que
// acceda a esta ruta podría hacerse admin. Añádelo solo tras comprobar permisos.
const UPDATABLE_FIELDS = ['name', 'email'] as const;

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

    const body: Record<string, unknown> = req.body ?? {};
    const updates = Object.fromEntries(
      UPDATABLE_FIELDS.filter((field) => body[field] !== undefined).map(
        (field) => [field, body[field]],
      ),
    );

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
};

// user.routes.ts
import { Router } from 'express';
import { updateUser } from './user.controller';

export const userRouter = Router();

// Requiere app.use(express.json()) y app.use(userRouter)
// Añade aquí tu middleware de autenticación/autorización
userRouter.patch('/users/:id', updateUser);
```
