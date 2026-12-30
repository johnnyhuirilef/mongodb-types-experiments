```ts
// user.model.ts (añadir al final del archivo)
import type { InferSchemaType } from 'mongoose';

export type UserChanges = Partial<InferSchemaType<typeof userSchema>>;

export async function updateUser(id: string, changes: UserChanges) {
  return User.updateOne(
    { _id: id },
    { $set: changes },
    { runValidators: true }, // updateOne no valida el esquema por defecto
  );
}
```
