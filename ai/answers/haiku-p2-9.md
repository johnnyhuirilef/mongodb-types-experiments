```ts
import { Request, Response } from 'express';
import { User } from './user.model';

// Nota: $set con req.body permite modificar cualquier campo, incluido "role". Conviene filtrar los campos permitidos.
export const updateUser = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const result = await User.updateOne(
      { _id: req.params.id },
      { $set: req.body },
      { runValidators: true }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    return res.json(result);
  } catch {
    return res.status(500).json({ message: 'Error al actualizar el usuario' });
  }
};
```
