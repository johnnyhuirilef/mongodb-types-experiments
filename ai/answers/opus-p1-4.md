```ts
// user.service.ts
import { Types, type InferSchemaType, type UpdateResult } from 'mongoose';
import { User } from './user.model';

type UserData = InferSchemaType<typeof User.schema>;
export type UserChanges = Partial<Pick<UserData, 'name' | 'email' | 'role'>>;

export async function updateUser(
  id: string | Types.ObjectId,
  changes: UserChanges,
): Promise<UpdateResult> {
  const result = await User.updateOne(
    { _id: id },
    { $set: changes },
    { runValidators: true },
  );

  if (result.matchedCount === 0) {
    throw new Error(`Usuario no encontrado: ${id}`);
  }

  return result;
}
```
