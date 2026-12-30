```ts
import type { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { User } from './user.model';

type UserUpdate = Partial<{
  name: string;
  email: string;
  role: 'admin' | 'member';
}>;

export const updateUser = async (
  req: Request<{ id: string }, unknown, UserUpdate>,
  res: Response
) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ message: 'ID inválido' });
  }

  const { name, email, role } = req.body;
  const update = Object.fromEntries(
    Object.entries({ name, email, role }).filter(([, value]) => value !== undefined)
  );

  if (Object.keys(update).length === 0) {
    return res.status(400).json({ message: 'No hay campos para actualizar' });
  }

  try {
    const result = await User.updateOne(
      { _id: id },
      { $set: update },
      { runValidators: true }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    return res.json({ message: 'Usuario actualizado' });
  } catch {
    return res.status(400).json({ message: 'Error al actualizar el usuario' });
  }
};
```
