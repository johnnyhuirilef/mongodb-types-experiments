```ts
export async function updateUser(
  id: string,
  changes: Partial<{ name: string; email: string; role: 'admin' | 'member' }>,
) {
  await User.updateOne({ _id: id }, { $set: changes });
}
```
