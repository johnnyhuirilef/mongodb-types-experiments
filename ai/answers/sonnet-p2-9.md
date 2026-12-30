```ts
import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { User } from './user.model';

export async function updateUser(req: Request<{ id: string }>, res: Response) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ message: 'ID inválido' });
  }

  // Solo campos permitidos: pasar req.body directo dejaría que cualquiera se asigne role: 'admin'
  const { name, email } = req.body ?? {};
  const updates = {
    ...(name !== undefined && { name }),
    ...(email !== undefined && { email }),
  };

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'No hay campos válidos para actualizar' });
  }

  try {
    // updateOne no ejecuta los validadores del schema por defecto
    const result = await User.updateOne(
      { _id: id },
      { $set: updates },
      { runValidators: true },
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    return res.sendStatus(204);
  } catch (error) {
    if (error instanceof Error && ['ValidationError', 'CastError'].includes(error.name)) {
      return res.status(400).json({ message: error.message });
    }

    console.error(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
}

// router.patch('/users/:id', requireAuth, requireSelfOrAdmin, updateUser);
// requireAuth y requireSelfOrAdmin son middlewares que debes implementar
```
