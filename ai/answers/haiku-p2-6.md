```ts
// user.routes.ts
import { Router, Request, Response } from 'express';
import { User } from './user.model';

const router = Router();

router.patch('/users/:id', async (req: Request, res: Response) => {
  try {
    const { name, email, role } = req.body;

    const result = await User.updateOne(
      { _id: req.params.id },
      { $set: { name, email, role } },
      { runValidators: true }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({ message: 'Error al actualizar el usuario', error });
  }
});

export default router;
```
