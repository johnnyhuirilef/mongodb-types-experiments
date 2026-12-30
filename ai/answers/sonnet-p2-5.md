```ts
import type { RequestHandler } from 'express';
import { Error as MongooseError, isValidObjectId } from 'mongoose';
import { User } from './user.model';

// `role` queda fuera a propósito: aceptar req.body completo permitiría que cualquiera se haga admin
const ALLOWED_FIELDS = ['name', 'email'] as const;

export const updateUser: RequestHandler<{ id: string }> = async (req, res, next) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    res.status(400).json({ message: 'ID inválido' });
    return;
  }

  const update = Object.fromEntries(
    ALLOWED_FIELDS
      .filter((field) => req.body?.[field] !== undefined)
      .map((field) => [field, req.body[field]]),
  );

  if (Object.keys(update).length === 0) {
    res.status(400).json({ message: 'No hay campos válidos para actualizar' });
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
      res.status(404).json({ message: 'Usuario no encontrado' });
      return;
    }

    res.sendStatus(204);
  } catch (error) {
    if (error instanceof MongooseError.ValidationError || error instanceof MongooseError.CastError) {
      res.status(400).json({ message: error.message });
      return;
    }
    next(error);
  }
};
```
