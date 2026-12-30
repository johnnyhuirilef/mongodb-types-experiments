```ts
// user.model.ts (debajo de la definición de User)
import type { InferSchemaType } from 'mongoose';

type UserChanges = Partial<InferSchemaType<typeof userSchema>>;

export async function updateUser(id: string, changes: UserChanges) {
  // updateOne no ejecuta los validadores (required, enum) si no se activa runValidators
  return User.updateOne({ _id: id }, { $set: changes }, { runValidators: true });
}
```
