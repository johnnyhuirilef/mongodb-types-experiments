```ts
// user.controller.ts
import type { Request, Response, NextFunction } from 'express';
import { Error as MongooseError, isValidObjectId } from 'mongoose';
import { User } from './user.model';

// `role` se excluye a propósito: permitirlo aquí dejaría que un usuario se hiciera admin.
// Añádelo solo si la ruta está protegida para administradores.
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

    const body = (req.body ?? {}) as Record<string, unknown>;
    const updates = Object.fromEntries(
      UPDATABLE_FIELDS.filter((field) => body[field] !== undefined).map(
        (field) => [field, body[field]],
      ),
    );

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ message: 'No hay campos válidos para actualizar' });
      return;
    }

    // updateOne no ejecuta los validadores del esquema por defecto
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

const router = Router();

// Añade aquí tu middleware de autenticación/autorización
router.patch('/users/:id', updateUser);

export default router;
```
