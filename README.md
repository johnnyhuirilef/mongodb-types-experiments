# MongoDB types experiments

Code and raw data behind the article "El costo oculto de confiar en tus tipos de TypeScript" (in
Spanish). It has two small experiments. Run them and check the numbers yourself.

The author also writes [`@code-lovers/mongo`](https://github.com/johnnyhuirilef/toolkit), one of the
libraries measured here.

## Does an AI model remember `runValidators`?

Mongoose does not validate an `updateOne` unless you pass `runValidators: true`. Three Claude models
(Haiku 5.5, Sonnet 5.6 and Opus 5.6) got four prompts, 10 times each, in December 2026. No prompt
mentions validation.

| Prompt | Result |
| --- | --- |
| [New function](ai/prompts/p1-function.txt) with Mongoose | Option added in 30 of 30 |
| [New Express handler](ai/prompts/p2-express-handler.txt) with Mongoose | Option added in 30 of 30 |
| [New function in a service](ai/prompts/p3-existing-service.txt) that already leaves the option out | **Option missing in 21 of 30** |
| [Express handler with the MongoDB driver](ai/prompts/p4-driver-handler.txt), no Mongoose | `role` stored without a check in 2 of 30 |

The 120 answers are in [`ai/answers`](ai/answers).

```bash
node ai/count.mjs                 # count the saved answers (Node.js 22 or later)
bash ai/ask.sh 10                 # ask again; needs Claude Code and uses your account
node ai/count.mjs new-answers
```

**Limits.** The models are from one company and the prompts are in Spanish. The third prompt asks to
follow the style of the file, which pushes the model to copy it. `count.mjs` reads the code with
regular expressions, so read the answers if a case matters to you.

## How long does autocomplete take?

One file with 20 models. The script asks the TypeScript 5.9.3 server for suggestions after each edit.
Median of 7 edits, on an Apple M5:

| Library | After an edit |
| --- | --- |
| Mongoose 6.13 | about 70 ms |
| Mongoose 8.24 | about 90 ms |
| Mongoose 9.14 | about 380 ms |
| `@code-lovers/mongo` 0.11 | about 11 ms |

```bash
bash editor/run.sh
```

**Limits.** The models are synthetic and small, so your project will give other numbers. The slow
editor that people reported in 2021 did not appear with the Mongoose 5 versions tried.
