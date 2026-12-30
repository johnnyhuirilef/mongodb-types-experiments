```ts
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
      return res.status(400).json({ message: 'ID inválido' });
    }

    // Solo campos permitidos: pasar req.body directo permitiría que cualquiera se asigne role: 'admin'.
    // Si un admin debe cambiar roles, hazlo tras verificar su autorización.
    const { name, email } = req.body ?? {};
    const update: { name?: string; email?: string } = {};
    if (typeof name === 'string') update.name = name;
    if (typeof email === 'string') update.email = email;

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: 'No hay campos válidos para actualizar' });
    }

    // updateOne no ejecuta los validadores del schema sin runValidators
    const result = await User.updateOne(
      { _id: id },
      { $set: update },
      { runValidators: true },
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    return res.sendStatus(204);
  } catch (error) {
    next(error);
  }
}

// En el router: router.patch('/users/:id', updateUser); (con tu middleware de autenticación y autorización delante)
```
