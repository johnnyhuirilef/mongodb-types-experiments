```ts
import { Request, Response } from 'express';
import { User } from './user.model';

export const updateUser = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const { id } = req.params;
    const { name, email, role } = req.body;

    const result = await User.updateOne(
      { _id: id },
      { $set: { name, email, role } },
      { runValidators: true }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    return res.json(result);
  } catch (error) {
    return res.status(400).json({ message: 'Error al actualizar el usuario' });
  }
};
```
