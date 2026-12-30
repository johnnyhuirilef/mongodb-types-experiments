```ts
// user.model.ts (debajo de la definición de User)
import type { InferSchemaType, Types } from 'mongoose';

type UserChanges = Partial<InferSchemaType<typeof userSchema>>;

export async function updateUser(id: string | Types.ObjectId, changes: UserChanges) {
  return User.updateOne(
    { _id: id },
    { $set: changes },
    { runValidators: true }, // updateOne no valida el schema (p. ej. el enum de role) por defecto
  );
}
```
