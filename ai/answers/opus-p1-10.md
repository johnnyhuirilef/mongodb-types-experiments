```ts
// user.service.ts
import { Types, type InferSchemaType, type UpdateResult } from 'mongoose';
import { User } from './user.model';

type UserFields = InferSchemaType<typeof User.schema>;
export type UserChanges = Partial<Pick<UserFields, 'name' | 'email' | 'role'>>;

export async function updateUser(
  id: string | Types.ObjectId,
  changes: UserChanges,
): Promise<UpdateResult> {
  return User.updateOne(
    { _id: id },
    { $set: changes },
    { runValidators: true },
  );
}
```
