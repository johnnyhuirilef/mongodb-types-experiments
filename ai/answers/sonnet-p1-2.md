```ts
// user.service.ts
import { type InferSchemaType, isValidObjectId } from 'mongoose';
import { User } from './user.model';

type UserChanges = Partial<InferSchemaType<typeof User.schema>>;

export async function updateUser(id: string, changes: UserChanges) {
  if (!isValidObjectId(id)) {
    throw new Error(`Id de usuario inválido: ${id}`);
  }

  const result = await User.updateOne(
    { _id: id },
    { $set: changes },
    { runValidators: true }, // updateOne no valida el schema por defecto
  );

  if (result.matchedCount === 0) {
    throw new Error(`Usuario no encontrado: ${id}`);
  }

  return result;
}
```
