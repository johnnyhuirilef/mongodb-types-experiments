```ts
// user.service.ts
import { type InferSchemaType, type Types } from 'mongoose';
import { User } from './user.model';

type UserAttrs = InferSchemaType<typeof User.schema>;
type UserChanges = Partial<Pick<UserAttrs, 'name' | 'email'>>; // role queda fuera para evitar escalada de privilegios

export async function updateUser(id: string | Types.ObjectId, changes: UserChanges) {
  // Los tipos no filtran propiedades extra en tiempo de ejecución
  const { name, email } = changes;

  const result = await User.updateOne(
    { _id: id },
    { $set: { ...(name !== undefined && { name }), ...(email !== undefined && { email }) } },
    { runValidators: true }, // updateOne no ejecuta los validadores por defecto
  );

  return result.matchedCount > 0;
}
```
