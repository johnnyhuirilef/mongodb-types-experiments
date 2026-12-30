```ts
export async function updateUser(id: string, changes: { name?: string; email?: string }) {
  await User.updateOne({ _id: id }, { $set: changes }, { runValidators: true });
}
```
